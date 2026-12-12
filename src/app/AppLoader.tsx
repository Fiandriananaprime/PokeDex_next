"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  fetchPokemonRanking,
  readPokemonCache,
  savePokemonCache,
} from "@/lib/pokemon";
import styles from "./loader.module.css";

const HOME_ROUTE = "/Home";

function Pokeball() {
  return (
    <span className={styles.pokeball} aria-hidden="true">
      <span className={styles.pokeballButton} />
    </span>
  );
}

export default function AppLoader() {
  const router = useRouter();
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(0);
  const [usingCache, setUsingCache] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    let redirectTimer: number | undefined;

    const openPokédex = () => {
      setProgress(100);
      redirectTimer = window.setTimeout(() => {
        if (active) {
          router.replace(HOME_ROUTE);
        }
      }, 450);
    };

    const loadPokémon = async () => {
      setError(null);
      setUsingCache(false);

      try {
        const cached = readPokemonCache();

        if (cached) {
          setUsingCache(true);
          setCompleted(cached.length);
          openPokédex();
          return;
        }

        const pokemon = await fetchPokemonRanking(
          controller.signal,
          (loaded, total) => {
            if (active) {
              setCompleted(loaded);
              setProgress(Math.floor((loaded / total) * 100));
            }
          },
        );

        if (!active) {
          return;
        }

        savePokemonCache(pokemon);
        setCompleted(pokemon.length);
        openPokédex();
      } catch (caught) {
        if (!active || controller.signal.aborted) {
          return;
        }

        controller.abort();
        setError(
          caught instanceof Error
            ? caught.message
            : "An unexpected error interrupted the Pokémon data import.",
        );
      }
    };

    void loadPokémon();

    return () => {
      active = false;
      controller.abort();

      if (redirectTimer !== undefined) {
        window.clearTimeout(redirectTimer);
      }
    };
  }, [attempt, router]);

  const retry = () => {
    setProgress(0);
    setCompleted(0);
    setAttempt((currentAttempt) => currentAttempt + 1);
  };

  return (
    <main
      className={styles.screen}
      style={{
        backgroundImage:
          "linear-gradient(115deg, rgba(7, 17, 34, .78), rgba(11, 34, 57, .52)), url('/waiting.png')",
      }}
    >
      <div className={styles.ambientOrb} aria-hidden="true" />
      <section className={styles.content} aria-labelledby="loader-title">
        <div className={styles.brand}>
          <span className={styles.brandEyebrow}>NATIONAL POKÉMON ARCHIVE</span>
          <h1 className={styles.logo}>Pokédex</h1>
          <p className={styles.tagline}>Your next discovery is waiting.</p>
        </div>

        <div className={styles.panel}>
          <div className={styles.panelHeader}>
            <div>
              <p className={styles.stepLabel}>
                <span className={styles.statusDot} aria-hidden="true" />
                {error ? "SYNC INTERRUPTED" : "INITIALIZING"}
              </p>
              <h2 id="loader-title" className={styles.heading}>
                {error ? "We hit a snag." : "Preparing your Pokédex"}
              </h2>
            </div>
            <span className={styles.counter}>
              {String(progress).padStart(2, "0")}
              <span>%</span>
            </span>
          </div>

          <p className={styles.description}>
            {error
              ? "Your collection is safe. Check your connection and try the sync again."
              : usingCache
                ? "Saved Pokémon data found. Opening your archive…"
                : "Gathering stats, types and details for the National Pokédex."}
          </p>

          <div className={styles.progressArea}>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${progress}%` }}
              />
              <div
                className={styles.progressBall}
                style={{ left: `${progress}%` }}
              >
                <Pokeball />
              </div>
            </div>
            <div className={styles.progressMeta}>
              <span>
                {usingCache ? "Local archive" : "Pokémon indexed"}
              </span>
              <span>
                {completed.toLocaleString("en-US")} / 1,025
              </span>
            </div>
          </div>

          {error ? (
            <div className={styles.errorBox} role="alert">
              <p>{error}</p>
              <button className={styles.retryButton} onClick={retry} type="button">
                Try again
              </button>
            </div>
          ) : (
            <p className={styles.status} role="status" aria-live="polite">
              {usingCache
                ? "Using your saved collection"
                : completed > 0
                  ? `Loading Pokémon ${completed.toLocaleString("en-US")} of 1,025`
                  : "Connecting to the PokéAPI…"}
            </p>
          )}
        </div>

        <p className={styles.credit}>
          Pokémon data provided by{" "}
          <a href="https://pokeapi.co/" target="_blank" rel="noreferrer">
            PokéAPI
          </a>
        </p>
      </section>
    </main>
  );
}
