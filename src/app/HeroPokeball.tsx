"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { CSSProperties } from "react";
import {
  AmbientLight,
  AnimationAction,
  AnimationMixer,
  Box3,
  DirectionalLight,
  LoopOnce,
  Mesh,
  Object3D,
  PerspectiveCamera,
  Quaternion,
  Scene,
  Texture,
  Vector3,
  WebGLRenderer,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import styles from "./hero-pokeball.module.css";

type Phase =
  | "loading"
  | "closed"
  | "opening"
  | "open"
  | "closing"
  | "done"
  | "reduced"
  | "error";

const POKEMON = [
  { id: 25, name: "Pikachu", dx: "132px", dy: "0px", size: 72, delay: 0 },
  { id: 150, name: "Mewtwo", dx: "118px", dy: "58px", size: 76, delay: 45 },
  { id: 1, name: "Bulbasaur", dx: "81px", dy: "104px", size: 72, delay: 90 },
  { id: 39, name: "Jigglypuff", dx: "30px", dy: "128px", size: 68, delay: 135 },
  { id: 4, name: "Charmander", dx: "-30px", dy: "128px", size: 70, delay: 180 },
  { id: 133, name: "Eevee", dx: "-81px", dy: "104px", size: 72, delay: 225 },
  { id: 7, name: "Squirtle", dx: "-118px", dy: "58px", size: 72, delay: 270 },
  { id: 151, name: "Mew", dx: "-132px", dy: "0px", size: 72, delay: 315 },
  { id: 52, name: "Meowth", dx: "-118px", dy: "-58px", size: 68, delay: 360 },
  { id: 248, name: "Tyranitar", dx: "-81px", dy: "-104px", size: 72, delay: 405 },
  { id: 6, name: "Charizard", dx: "-30px", dy: "-128px", size: 76, delay: 450 },
  { id: 26, name: "Raichu", dx: "30px", dy: "-128px", size: 72, delay: 495 },
  { id: 94, name: "Gengar", dx: "81px", dy: "-104px", size: 72, delay: 540 },
  { id: 130, name: "Gyarados", dx: "118px", dy: "-58px", size: 76, delay: 585 },
] as const;

const PARTICLES = [
  { dx: "-104px", dy: "-92px", delay: "0ms" },
  { dx: "-54px", dy: "-126px", delay: "35ms" },
  { dx: "0px", dy: "-139px", delay: "70ms" },
  { dx: "62px", dy: "-119px", delay: "105ms" },
  { dx: "112px", dy: "-80px", delay: "140ms" },
  { dx: "132px", dy: "-15px", delay: "175ms" },
  { dx: "113px", dy: "74px", delay: "210ms" },
  { dx: "50px", dy: "128px", delay: "245ms" },
  { dx: "-22px", dy: "135px", delay: "280ms" },
  { dx: "-91px", dy: "100px", delay: "315ms" },
  { dx: "-131px", dy: "26px", delay: "350ms" },
  { dx: "-128px", dy: "-40px", delay: "385ms" },
  { dx: "-78px", dy: "-60px", delay: "420ms" },
  { dx: "78px", dy: "-60px", delay: "455ms" },
  { dx: "-72px", dy: "60px", delay: "490ms" },
  { dx: "72px", dy: "60px", delay: "525ms" },
  { dx: "-25px", dy: "-75px", delay: "560ms" },
  { dx: "25px", dy: "75px", delay: "595ms" },
] as const;

type MotionStyle = CSSProperties & {
  "--dx": string;
  "--dy": string;
  "--delay": string;
};

function disposeScene(root: Object3D | null) {
  if (!root) {
    return;
  }

  root.traverse((object) => {
    if (!(object instanceof Mesh)) {
      return;
    }

    object.geometry.dispose();
    const materials = Array.isArray(object.material)
      ? object.material
      : [object.material];

    for (const material of materials) {
      for (const value of Object.values(material)) {
        if (value instanceof Texture) {
          value.dispose();
        }
      }

      material.dispose();
    }
  });
}

export default function HeroPokeball() {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const replayRef = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<Phase>("loading");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const stage = stageRef.current;
    const canvas = canvasRef.current;

    if (!stage || !canvas) {
      return;
    }

    let disposed = false;
    let renderer: WebGLRenderer;
    let scene: Scene | null = null;
    let mixer: AnimationMixer | null = null;
    let action: AnimationAction | null = null;
    let resizeObserver: ResizeObserver | null = null;
    let startPlayback: (() => void) | null = null;
    let openHoldTimeout: ReturnType<typeof setTimeout> | null = null;

    try {
      renderer = new WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: "low-power",
      });
    } catch (error) {
      console.error("WebGL is unavailable for the Poké Ball showcase.", error);
      void Promise.resolve().then(() => {
        if (!disposed) {
          setErrorMessage(
            "The 3D animation is not available in this browser.",
          );
          setPhase("error");
        }
      });

      return () => {
        disposed = true;
      };
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.outputColorSpace = "srgb";
    renderer.setClearColor(0x000000, 0);

    const camera = new PerspectiveCamera(35, 1, 0.1, 100);
    camera.position.set(3.6, 2.4, 6.4);
    camera.lookAt(0, 1.5, 0);

    const resize = () => {
      const bounds = stage.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();

      if (scene) {
        renderer.render(scene, camera);
      }
    };

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(stage);
    resize();

    function reportError(error: unknown) {
      if (disposed) {
        return;
      }

      console.error("Could not load the Poké Ball animation.", error);
      setErrorMessage("The 3D model could not be loaded. Check your connection.");
      setPhase("error");
    }

    async function loadModel() {
      try {
        const gltf = await new GLTFLoader().loadAsync("/pokeball.glb");

        if (disposed) {
          disposeScene(gltf.scene);
          return;
        }

        const model = gltf.scene;
        model.updateMatrixWorld(true);
        const bounds = new Box3().setFromObject(model);
        const size = bounds.getSize(new Vector3());
        const center = bounds.getCenter(new Vector3());
        const largestDimension = Math.max(size.x, size.y, size.z);

        if (largestDimension === 0) {
          throw new Error("The Poké Ball model has no measurable geometry.");
        }

        model.position.sub(center);
        model.scale.setScalar(2.65 / largestDimension);

        scene = new Scene();
        scene.add(model);
        scene.add(new AmbientLight(0xffffff, 2.15));

        const keyLight = new DirectionalLight(0xffffff, 3.2);
        keyLight.position.set(4, 5, 6);
        scene.add(keyLight);

        const fillLight = new DirectionalLight(0x8bc9ff, 1.4);
        fillLight.position.set(-5, 0, 3);
        scene.add(fillLight);

        renderer.render(scene, camera);
        mixer = new AnimationMixer(model);

        const clip = gltf.animations[0];
        const rotationTracks = clip?.tracks.filter(
          (track) =>
            track.name.endsWith(".quaternion") && track.getValueSize() === 4,
        );
        const lidCandidates = rotationTracks?.map((track) => {
          const initialRotation = new Quaternion().fromArray(track.values, 0);
          let maximumOpenAngle = 0;

          for (let index = 0; index < track.times.length; index += 1) {
            const keyframeRotation = new Quaternion().fromArray(
              track.values,
              index * 4,
            );
            maximumOpenAngle = Math.max(
              maximumOpenAngle,
              initialRotation.angleTo(keyframeRotation),
            );
          }

          const objectName = track.name.slice(0, -".quaternion".length);

          return {
            track,
            object: model.getObjectByName(objectName),
            initialRotation,
            maximumOpenAngle,
          };
        });
        const lidCandidate = lidCandidates
          ?.filter((candidate) => candidate.object !== undefined)
          .sort((left, right) => right.maximumOpenAngle - left.maximumOpenAngle)[0];
        const lid = lidCandidate?.object;

        if (!clip || !lidCandidate || !lid) {
          throw new Error("The Poké Ball opening animation could not be found.");
        }

        if (lidCandidate.maximumOpenAngle < 0.1) {
          throw new Error("The Poké Ball lid has no opening motion.");
        }

        const { initialRotation, maximumOpenAngle } = lidCandidate;
        action = mixer.clipAction(clip);
        action.setLoop(LoopOnce, 1);
        action.clampWhenFinished = true;

        let openingStarted = false;
        let reachedOpenPosition = false;
        let closingStarted = false;
        let previousAngle = 0;
        let lastFrameTime: number | null = null;

        const handleFinished = () => {
          if (openHoldTimeout !== null) {
            clearTimeout(openHoldTimeout);
            openHoldTimeout = null;
          }

          renderer.setAnimationLoop(null);
          setPhase("done");
          renderer.render(scene!, camera);
        };

        mixer.addEventListener("finished", handleFinished);

        startPlayback = () => {
          if (!mixer || !action || !scene) {
            return;
          }

          openingStarted = false;
          reachedOpenPosition = false;
          closingStarted = false;
          previousAngle = 0;
          lastFrameTime = null;
          if (openHoldTimeout !== null) {
            clearTimeout(openHoldTimeout);
            openHoldTimeout = null;
          }

          setErrorMessage(null);
          setPhase("closed");
          action.reset();
          action.setLoop(LoopOnce, 1);
          action.clampWhenFinished = true;
          action.paused = false;
          action.play();

          renderer.setAnimationLoop((time) => {
            const delta =
              lastFrameTime === null
                ? 0
                : Math.min((time - lastFrameTime) / 1000, 0.05);
            lastFrameTime = time;
            mixer?.update(delta);

            const angle = initialRotation.angleTo(lid.quaternion);

            if (!openingStarted && angle >= maximumOpenAngle * 0.2) {
              openingStarted = true;
              setPhase("opening");
            }

            if (!reachedOpenPosition && angle >= maximumOpenAngle * 0.65) {
              reachedOpenPosition = true;
              setPhase("open");
              if (action) {
                action.paused = true;
              }

              openHoldTimeout = setTimeout(() => {
                openHoldTimeout = null;
                if (!disposed && action) {
                  action.paused = false;
                }
              }, 1100);
            }

            if (
              reachedOpenPosition &&
              !closingStarted &&
              angle < previousAngle - 0.12
            ) {
              closingStarted = true;
              setPhase("closing");
            }

            previousAngle = angle;
            renderer.render(scene!, camera);
          });
        };

        replayRef.current = () => startPlayback?.();

        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setPhase("reduced");
          return;
        }

        startPlayback();
      } catch (error) {
        reportError(error);
      }
    }

    void loadModel();

    return () => {
      disposed = true;
      renderer.setAnimationLoop(null);
      resizeObserver?.disconnect();
      if (openHoldTimeout !== null) {
        clearTimeout(openHoldTimeout);
      }

      mixer?.stopAllAction();
      replayRef.current = null;
      disposeScene(scene);
      renderer.dispose();
    };
  }, []);

  const statusText =
    phase === "opening"
      ? "The Poké Ball opens and releases fourteen Pokémon."
      : phase === "closing"
        ? "The Poké Ball closes and recalls the Pokémon."
        : phase === "reduced"
          ? "Animation paused because of your reduced-motion preference."
          : errorMessage ?? "";

  return (
    <div
      className={styles.showcase}
      ref={stageRef}
      data-phase={phase}
      role="group"
      aria-label="Poké Ball animation with fourteen Pokémon"
    >
      <canvas className={styles.canvas} ref={canvasRef} aria-hidden="true" />
      <div className={styles.energyRing} aria-hidden="true" />
      <div className={styles.particles} aria-hidden="true">
        {PARTICLES.map((particle, index) => {
          const style = {
            "--dx": particle.dx,
            "--dy": particle.dy,
            "--delay": particle.delay,
          } as MotionStyle;

          return <span key={index} style={style} />;
        })}
      </div>
      <div className={styles.pokemonLayer} aria-hidden="true">
        {POKEMON.map((pokemon) => {
          const style = {
            "--dx": pokemon.dx,
            "--dy": pokemon.dy,
            "--delay": `${pokemon.delay}ms`,
          } as MotionStyle;

          return (
            <Image
              className={styles.pokemonSprite}
              key={pokemon.id}
              src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/versions/generation-v/black-white/animated/${pokemon.id}.gif`}
              alt=""
              width={pokemon.size}
              height={pokemon.size}
              unoptimized
              draggable={false}
              style={style}
            />
          );
        })}
      </div>
      {phase === "loading" && (
        <span className={styles.loadingLabel}>Loading the 3D model…</span>
      )}
      {phase === "error" && (
        <span className={styles.errorLabel}>{errorMessage}</span>
      )}
      {phase !== "loading" && phase !== "error" && (
        <button
          className={styles.playSurface}
          type="button"
          aria-label="Play or replay the Poké Ball animation"
          onClick={() => replayRef.current?.()}
        >
          <span className={styles.srOnly}>
            Click the Poké Ball to play or replay the animation.
          </span>
        </button>
      )}

      <span className={styles.srOnly} aria-live="polite" role="status">
        {statusText}
      </span>
    </div>
  );
}
