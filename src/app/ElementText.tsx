"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";
import styles from "./element-text.module.css";

export type ElementEffectType =
  | "fire"
  | "electric"
  | "water"
  | "grass"
  | "psychic";

type ElementTextProps = {
  type?: ElementEffectType;
  text?: string;
  children?: ReactNode;
  as?: "span" | "h1";
  className?: string;
  textClassName?: string;
  intensity?: number;
  fontSize?: CSSProperties["fontSize"];
  fontFamily?: CSSProperties["fontFamily"];
  style?: CSSProperties;
};

type Point = [number, number];

type TextLine = {
  x0: number;
  x1: number;
  y: number;
};

type TextMask = {
  mask: HTMLCanvasElement;
  top: Point[];
  bottom: Point[];
  edge: Point[];
  fill: Point[];
  lines: TextLine[];
};

type Box = {
  x: number;
  y: number;
  w: number;
  h: number;
};

type Scene = {
  S: number;
  W: number;
  H: number;
  text: TextMask;
  box: Box;
};

type EffectFrame = Scene & {
  back: CanvasRenderingContext2D;
  front: CanvasRenderingContext2D;
  dt: number;
  time: number;
  power: number;
};

type EffectDrawer = (scene: EffectFrame) => void;

type ElementRefs = [
  { current: HTMLSpanElement | null },
  { current: HTMLSpanElement | null },
  { current: HTMLCanvasElement | null },
  { current: HTMLCanvasElement | null },
];

type FireParticle = {
  type: "flame" | "ember" | "smoke";
  x: number;
  y: number;
  t: number;
  life: number;
  vx: number;
  vy: number;
  size: number;
  phase: number;
  over: boolean;
};

type ElectricLine = {
  points: Point[];
  time: number;
  life: number;
  width?: number;
};

type WaterDrop = {
  x: number;
  y: number;
  velocity: number;
  growth: number;
};

type WaterBubble = {
  x: number;
  y: number;
  radius: number;
  time: number;
  phase: number;
};

type GrassTip = {
  x: number;
  y: number;
  length: number;
  phase: number;
};

type GrassPlant = {
  kind: "blade" | "leaf" | "flower";
  x: number;
  y: number;
  size: number;
  angle: number;
  delay: number;
  color: string;
};

type PsychicStone = {
  x: number;
  y: number;
  size: number;
  phase: number;
};

const TAU = Math.PI * 2;

function randomBetween(min = 0, max = 1): number {
  return min + Math.random() * (max - min);
}

function pick<T>(items: readonly T[]): T {
  const item = items[Math.floor(Math.random() * items.length)];
  if (item === undefined) {
    throw new Error("ElementText cannot create an effect without text points.");
  }
  return item;
}

function getCanvasContext(
  canvas: HTMLCanvasElement,
  description: string,
): CanvasRenderingContext2D {
  const context = canvas.getContext("2d");
  if (!context) {
    throw new Error(`ElementText could not create the ${description} canvas context.`);
  }
  return context;
}

function createSprite(rgb: string): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 64;
  const context = getCanvasContext(canvas, "sprite");
  const gradient = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  gradient.addColorStop(0, `rgba(${rgb},1)`);
  gradient.addColorStop(0.45, `rgba(${rgb},.55)`);
  gradient.addColorStop(1, `rgba(${rgb},0)`);
  context.fillStyle = gradient;
  context.fillRect(0, 0, 64, 64);
  return canvas;
}

function drawBlob(
  context: CanvasRenderingContext2D,
  image: HTMLCanvasElement,
  x: number,
  y: number,
  width: number,
  height = width,
  alpha = 1,
) {
  context.globalAlpha = Math.max(0, Math.min(1, alpha));
  context.drawImage(image, x - width / 2, y - height / 2, width, height);
  context.globalAlpha = 1;
}

function drawLine(
  context: CanvasRenderingContext2D,
  points: readonly Point[],
  width: number,
  color: string,
) {
  if (points.length === 0) {
    return;
  }

  context.beginPath();
  points.forEach(([x, y], index) => {
    if (index === 0) {
      context.moveTo(x, y);
    } else {
      context.lineTo(x, y);
    }
  });
  context.lineWidth = width;
  context.strokeStyle = color;
  context.lineJoin = "round";
  context.lineCap = "round";
  context.stroke();
}

function createRim(
  mask: HTMLCanvasElement,
  width: number,
  height: number,
  color: string,
  spread: number,
): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = width * 2;
  canvas.height = height * 2;
  const context = getCanvasContext(canvas, "rim");
  context.scale(2, 2);

  for (let index = 0; index < 8; index += 1) {
    context.drawImage(
      mask,
      Math.cos((index / 8) * TAU) * spread,
      Math.sin((index / 8) * TAU) * spread,
      width,
      height,
    );
  }
  context.globalCompositeOperation = "source-in";
  context.fillStyle = color;
  context.fillRect(0, 0, width, height);
  context.globalCompositeOperation = "destination-out";
  context.drawImage(mask, 0, 0, width, height);
  context.globalCompositeOperation = "source-over";
  return canvas;
}

function scanText(
  textElement: HTMLSpanElement,
  core: HTMLSpanElement,
  width: number,
  height: number,
  paddingX: number,
  paddingTop: number,
): TextMask {
  const mask = document.createElement("canvas");
  mask.width = width;
  mask.height = height;
  const context = mask.getContext("2d", { willReadFrequently: true });
  if (!context) {
    throw new Error("ElementText could not scan the text canvas.");
  }

  const base = core.getBoundingClientRect();
  const scale = base.width / core.offsetWidth || 1;
  const walker = document.createTreeWalker(textElement, NodeFilter.SHOW_TEXT);
  const range = document.createRange();
  const lines: TextLine[] = [];

  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!(node instanceof Text) || !node.parentElement) {
      continue;
    }

    const textStyle = getComputedStyle(node.parentElement);
    context.font = `${textStyle.fontStyle} ${textStyle.fontWeight} ${textStyle.fontSize} ${textStyle.fontFamily}`;
    context.fillStyle = "#fff";
    let offset = 0;
    let previous = " ";

    for (const character of node.textContent ?? "") {
      range.setStart(node, offset);
      offset += character.length;
      range.setEnd(node, offset);

      const uppercase =
        textStyle.textTransform === "uppercase" ||
        (textStyle.textTransform === "capitalize" && /\s/.test(previous));
      const renderedCharacter = uppercase
        ? character.toUpperCase()
        : textStyle.textTransform === "lowercase"
          ? character.toLowerCase()
          : character;
      previous = character;

      const rect = range.getClientRects()[0];
      if (!rect || !renderedCharacter.trim()) {
        continue;
      }

      const metrics = context.measureText(renderedCharacter);
      const ascent =
        metrics.fontBoundingBoxAscent ?? parseFloat(textStyle.fontSize) * 0.8;
      const descent =
        metrics.fontBoundingBoxDescent ?? parseFloat(textStyle.fontSize) * 0.2;
      const y =
        (rect.top - base.top) / scale +
        paddingTop +
        (rect.height / scale - ascent - descent) / 2 +
        ascent;
      const x = (rect.left - base.left) / scale + paddingX;
      context.fillText(renderedCharacter, x, y);

      let line = lines.find(
        (candidate) =>
          Math.abs(candidate.y - y) < parseFloat(textStyle.fontSize) * 0.5,
      );
      if (!line) {
        line = { x0: x, x1: x, y };
        lines.push(line);
      }
      line.x0 = Math.min(line.x0, x);
      line.x1 = Math.max(line.x1, x + rect.width / scale);
    }
  }

  const data = context.getImageData(0, 0, width, height).data;
  const isTextPixel = (x: number, y: number) =>
    x >= 0 &&
    y >= 0 &&
    x < width &&
    y < height &&
    data[(y * width + x) * 4 + 3] > 120;
  const top: Point[] = [];
  const bottom: Point[] = [];
  const edge: Point[] = [];
  const fill: Point[] = [];

  for (let y = 0; y < height; y += 2) {
    for (let x = 0; x < width; x += 2) {
      if (!isTextPixel(x, y)) {
        continue;
      }

      fill.push([x, y]);
      const isTop = !isTextPixel(x, y - 2);
      const isBottom = !isTextPixel(x, y + 2);
      if (isTop) top.push([x, y]);
      if (isBottom) bottom.push([x, y]);
      if (isTop || isBottom || !isTextPixel(x - 2, y) || !isTextPixel(x + 2, y)) {
        edge.push([x, y]);
      }
    }
  }

  return { mask, top, bottom, edge, fill, lines };
}

function createFireEffect(): EffectDrawer {
  const flames = [
    "255,244,170",
    "255,160,0",
    "255,70,0",
    "160,20,0",
  ].map(createSprite);
  const smoke = createSprite("70,60,60");
  const layer = document.createElement("canvas");
  const layerContext = getCanvasContext(layer, "fire effect");
  let rim: HTMLCanvasElement | undefined;
  let source: TextMask | undefined;
  let parts: FireParticle[] = [];
  let inner: Array<{
    x: number;
    y: number;
    time: number;
    life: number;
    velocity: number;
    phase: number;
    image: number;
  }> = [];
  let debt = 0;
  let minY = 0;
  let maxY = 0;

  const createInnerFlame = (fill: Point[], S: number) => {
    const [x, y] = pick(fill);
    return {
      x,
      y,
      time: 0,
      life: randomBetween(0.3, 0.8),
      velocity: randomBetween(0.3, 0.9) * S,
      phase: randomBetween(0, TAU),
      image: pick([0, 0, 1, 3, 3]),
    };
  };

  const drawBody = (scene: EffectFrame) => {
    const { front, dt, time, S, W, H, text, power } = scene;
    if (source !== text) {
      source = text;
      layer.width = W * 2;
      layer.height = H * 2;
      layerContext.setTransform(2, 0, 0, 2, 0, 0);
      rim = createRim(text.mask, W, H, "#ffe48a", 1.2);
      minY = text.fill.reduce((minimum, point) => Math.min(minimum, point[1]), H);
      maxY = text.fill.reduce((maximum, point) => Math.max(maximum, point[1]), 0);
      inner = Array.from(
        { length: Math.min(280, Math.round(text.fill.length / 16)) },
        () => createInnerFlame(text.fill, S),
      );
    }

    layerContext.globalCompositeOperation = "source-over";
    layerContext.clearRect(0, 0, W, H);
    const gradient = layerContext.createLinearGradient(0, minY, 0, maxY);
    gradient.addColorStop(0, "#c41800");
    gradient.addColorStop(0.4, "#ff5a00");
    gradient.addColorStop(0.75, "#ffae00");
    gradient.addColorStop(1, "#ffe566");
    layerContext.fillStyle = gradient;
    layerContext.fillRect(0, 0, W, H);

    inner.forEach((particle, index) => {
      if ((particle.time += dt) > particle.life) {
        particle = createInnerFlame(text.fill, S);
        inner[index] = particle;
      }
      particle.y -= particle.velocity * dt;
      const x = particle.x + Math.sin(particle.phase + time * 7) * S * 0.04;
      const image = flames[particle.image];
      if (image) {
        drawBlob(
          layerContext,
          image,
          x,
          particle.y,
          S * 0.15,
          S * 0.3,
          Math.sin((Math.PI * particle.time) / particle.life) * 0.9,
        );
      }
    });

    layerContext.globalCompositeOperation = "destination-in";
    layerContext.drawImage(text.mask, 0, 0, W, H);
    layerContext.globalCompositeOperation = "source-over";
    if (rim) {
      layerContext.drawImage(rim, 0, 0, W, H);
    }

    for (let y = 0; y < H; y += 3) {
      front.drawImage(
        layer,
        0,
        y * 2,
        W * 2,
        6,
        Math.sin(y * 0.12 - time * 11) * S * 0.012 * power,
        y,
        W,
        3,
      );
    }
  };

  return (scene) => {
    const { back, front, dt, S, text, power } = scene;
    drawBody(scene);
    debt += dt * Math.min(900, text.top.length * 3) * power;
    for (; debt >= 1; debt -= 1) {
      const [x, y] = Math.random() < 0.75 ? pick(text.top) : pick(text.edge);
      const type =
        Math.random() < 0.015
          ? "ember"
          : Math.random() < 0.02
            ? "smoke"
            : "flame";
      parts.push({
        type,
        x,
        y,
        t: 0,
        life: type === "flame" ? randomBetween(0.3, 0.75) : randomBetween(1, 2),
        vx: randomBetween(-0.1, 0.1) * S,
        vy: -randomBetween(0.45, 1.25) * S,
        size: randomBetween(0.1, 0.22) * S,
        phase: randomBetween(0, TAU),
        over: Math.random() < 0.18,
      });
    }

    parts = parts.filter((particle) => (particle.t += dt) < particle.life);
    for (const particle of parts) {
      const age = particle.t / particle.life;
      particle.x +=
        (particle.vx + Math.sin(particle.phase + particle.t * 9) * S * 0.25) * dt;
      particle.y += particle.vy * dt;

      if (particle.type === "smoke") {
        drawBlob(
          back,
          smoke,
          particle.x,
          particle.y - S * 0.4,
          particle.size * (2 + age * 4),
          undefined,
          0.3 * (1 - age),
        );
      } else if (particle.type === "ember") {
        const flame = flames[0];
        if (flame) {
          drawBlob(
            front,
            flame,
            particle.x,
            particle.y,
            S * 0.07 * (1 - age * 0.5),
            undefined,
            1 - age,
          );
        }
      } else {
        const image = flames[Math.min(3, (age * 4) | 0)];
        const size = particle.size * (1 - age * 0.7);
        if (image) {
          if (particle.over) {
            drawBlob(
              front,
              image,
              particle.x,
              particle.y,
              size * 0.7,
              size * 1.4,
              0.35 * (1 - age),
            );
          } else {
            drawBlob(
              back,
              image,
              particle.x,
              particle.y,
              size,
              size * 2,
              0.75 * (1 - age),
            );
          }
        }
      }
    }
  };
}

function createElectricEffect(): EffectDrawer {
  const spark = createSprite("255,235,90");
  const glow = createSprite("255,200,20");
  const layer = document.createElement("canvas");
  const layerContext = getCanvasContext(layer, "electric effect");
  let rim: HTMLCanvasElement | undefined;
  let source: TextMask | undefined;
  let veins: ElectricLine[] = [];
  let bolts: ElectricLine[] = [];
  let motes: Array<{ x: number; y: number; time: number; vx: number }> = [];

  const createBolt = (start: Point, end: Point, jitter: number): Point[] => {
    let points: Point[] = [start, end];
    for (let step = 0; step < 4; step += 1, jitter /= 2) {
      const refined: Point[] = [];
      points.forEach((point, index) => {
        refined.push(point);
        const next = points[index + 1];
        if (next) {
          refined.push([
            (point[0] + next[0]) / 2 + randomBetween(-jitter, jitter),
            (point[1] + next[1]) / 2 + randomBetween(-jitter, jitter),
          ]);
        }
      });
      points = refined;
    }
    return points;
  };

  const findMate = (
    list: Point[],
    start: Point,
    minimum: number,
    maximum: number,
  ): Point | undefined => {
    for (let attempt = 0; attempt < 30; attempt += 1) {
      const point = pick(list);
      const distance = Math.hypot(point[0] - start[0], point[1] - start[1]);
      if (distance > minimum && distance < maximum) {
        return point;
      }
    }
    return undefined;
  };

  const drawShock = (
    context: CanvasRenderingContext2D,
    bolt: ElectricLine,
    width: number,
  ) => {
    context.globalAlpha = Math.max(
      0,
      Math.sin((Math.PI * bolt.time) / bolt.life),
    );
    drawLine(context, bolt.points, width * 5, "rgba(255,190,0,.28)");
    drawLine(context, bolt.points, width * 2, "rgba(255,222,30,.9)");
    drawLine(context, bolt.points, width * 0.7, "#fffbe0");
    context.globalAlpha = 1;
  };

  return ({ back, front, dt, time, S, W, H, box, text, power }) => {
    if (source !== text) {
      source = text;
      veins = [];
      bolts = [];
      layer.width = W * 2;
      layer.height = H * 2;
      layerContext.setTransform(2, 0, 0, 2, 0, 0);
      rim = createRim(text.mask, W, H, "#fff3a0", 1.3);
    }

    const width = Math.max(1, S * 0.014);
    const breath = 1 + Math.sin(time * 1.6) * 0.06;
    drawBlob(
      back,
      glow,
      box.x + box.w / 2,
      box.y + box.h / 2,
      (box.w + S * 1.6) * breath,
      (box.h + S * 1.4) * breath,
      0.32,
    );

    if (veins.length < Math.min(24, (box.w / S) * 4) && Math.random() < dt * 30) {
      const start = pick(text.fill);
      const end = findMate(text.fill, start, S * 0.3, S);
      if (end) {
        veins.push({
          points: createBolt(start, end, S * 0.16),
          time: 0,
          life: randomBetween(0.5, 0.9),
        });
      }
    }

    layerContext.globalCompositeOperation = "source-over";
    layerContext.clearRect(0, 0, W, H);
    const gradient = layerContext.createLinearGradient(0, box.y, 0, box.y + box.h);
    gradient.addColorStop(0, "#e89a00");
    gradient.addColorStop(0.5, "#ffd814");
    gradient.addColorStop(1, "#d98a00");
    layerContext.fillStyle = gradient;
    layerContext.fillRect(0, 0, W, H);
    veins = veins.filter((vein) => (vein.time += dt) < vein.life);
    veins.forEach((vein) => drawShock(layerContext, vein, width));
    layerContext.globalCompositeOperation = "destination-in";
    layerContext.drawImage(text.mask, 0, 0, W, H);
    layerContext.globalCompositeOperation = "source-over";
    if (rim) {
      layerContext.drawImage(rim, 0, 0, W, H);
    }
    front.drawImage(layer, 0, 0, W, H);

    if (Math.random() < dt * 7 * power) {
      const start = pick(text.edge);
      const end = findMate(text.edge, start, S * 0.3, S * 0.9);
      if (end) {
        bolts.push({
          points: createBolt(start, end, S * 0.18),
          time: 0,
          life: randomBetween(0.22, 0.35),
          width: 1,
        });
      }
    }

    if (Math.random() < dt * 1.4 * power) {
      const start: Point = [
        box.x + randomBetween(-0.2, 1.2) * box.w,
        Math.random() < 0.7
          ? box.y - randomBetween(0.4, 1.1) * S
          : box.y + box.h + S * 0.6,
      ];
      bolts.push({
        points: createBolt(start, pick(text.edge), S * 0.32),
        time: 0,
        life: randomBetween(0.3, 0.45),
        width: 1.7,
      });
    }

    bolts = bolts.filter((bolt) => (bolt.time += dt) < bolt.life);
    for (const bolt of bolts) {
      const boltWidth = width * (bolt.width ?? 1);
      drawShock(front, bolt, boltWidth);
      const endpoint = bolt.points[bolt.points.length - 1];
      if (endpoint) {
        drawBlob(
          front,
          spark,
          endpoint[0],
          endpoint[1],
          S * 0.32 * (bolt.width ?? 1),
          undefined,
          Math.sin((Math.PI * bolt.time) / bolt.life),
        );
      }
    }

    if (Math.random() < dt * 16 * power) {
      const [x, y] = pick(text.edge);
      motes.push({ x, y, time: 0, vx: randomBetween(-0.12, 0.12) * S });
    }
    motes = motes.filter((mote) => (mote.time += dt) < 1.4);
    for (const mote of motes) {
      mote.x += mote.vx * dt;
      mote.y -= S * 0.35 * dt;
      drawBlob(
        front,
        spark,
        mote.x,
        mote.y,
        S * 0.09,
        undefined,
        Math.sin((Math.PI * mote.time) / 1.4),
      );
    }
  };
}

function createWaterEffect(): EffectDrawer {
  const layer = document.createElement("canvas");
  const glass = document.createElement("canvas");
  const layerContext = getCanvasContext(layer, "water effect");
  let glassContext = getCanvasContext(glass, "water glass");
  let source: TextMask | undefined;
  let filled = 0;
  let minY = 0;
  let maxY = 0;
  let inside: Array<{ x: number; phase: number; velocity: number; radius: number }> = [];
  let drops: WaterDrop[] = [];
  let bubbles: WaterBubble[] = [];

  const prepare = (scene: Scene) => {
    const { W, H, text } = scene;
    layer.width = glass.width = W * 2;
    layer.height = glass.height = H * 2;
    layerContext.setTransform(2, 0, 0, 2, 0, 0);
    glassContext = getCanvasContext(glass, "water glass");
    glassContext.setTransform(2, 0, 0, 2, 0, 0);
    glassContext.clearRect(0, 0, W, H);
    for (let index = 0; index < 8; index += 1) {
      glassContext.drawImage(
        text.mask,
        Math.cos((index / 8) * TAU) * 1.5,
        Math.sin((index / 8) * TAU) * 1.5,
        W,
        H,
      );
    }
    glassContext.globalCompositeOperation = "source-in";
    glassContext.fillStyle = "rgba(215,244,255,.95)";
    glassContext.fillRect(0, 0, W, H);
    glassContext.globalCompositeOperation = "destination-out";
    glassContext.drawImage(text.mask, 0, 0, W, H);
    glassContext.globalCompositeOperation = "source-over";
    minY = text.fill.reduce((minimum, point) => Math.min(minimum, point[1]), H);
    maxY = text.fill.reduce((maximum, point) => Math.max(maximum, point[1]), 0);
    inside = Array.from(
      { length: Math.min(90, Math.round(text.fill.length / 60)) },
      () => ({
        x: pick(text.fill)[0],
        phase: randomBetween(),
        velocity: randomBetween(0.2, 0.55),
        radius: randomBetween(0.7, 2.2),
      }),
    );
  };

  return ({ back, front, dt, time, S, W, H, box, text }) => {
    if (source !== text) {
      source = text;
      prepare({ S, W, H, box, text });
    }

    filled = Math.min(1, filled + dt / 2.5);
    const level = maxY - (maxY - minY) * 0.68 * filled;
    const tilt = Math.sin(time * 1.6) * S * 0.05;
    const surface = (offset: number, speed: number, amplitude: number): Point[] => {
      const points: Point[] = [];
      for (let x = box.x - 4; x <= box.x + box.w + 8; x += 4) {
        points.push([
          x,
          level +
            offset +
            tilt * ((x - box.x) / box.w - 0.5) * 2 +
            Math.sin((x / S) * 5.5 + time * speed) * amplitude,
        ]);
      }
      return points;
    };
    const drawWaterBody = (points: Point[], top: string, bottom: string) => {
      const first = points[0];
      const last = points[points.length - 1];
      if (!first || !last) {
        return;
      }
      const gradient = layerContext.createLinearGradient(0, level, 0, maxY);
      gradient.addColorStop(0, top);
      gradient.addColorStop(1, bottom);
      layerContext.beginPath();
      layerContext.moveTo(first[0], H);
      points.forEach(([x, y]) => layerContext.lineTo(x, y));
      layerContext.lineTo(last[0], H);
      layerContext.fillStyle = gradient;
      layerContext.fill();
    };

    layerContext.globalCompositeOperation = "source-over";
    layerContext.clearRect(0, 0, W, H);
    layerContext.fillStyle = "rgba(10,35,65,.6)";
    layerContext.fillRect(0, 0, W, H);
    drawWaterBody(surface(-S * 0.05, -2.6, S * 0.045), "#9fe8ff", "#2b86d9");
    const wave = surface(0, 3.4, S * 0.035);
    drawWaterBody(wave, "rgba(55,190,255,.95)", "#0a3fb5");
    drawLine(layerContext, wave, Math.max(1, S * 0.022), "#e6fbff");

    for (const bubble of inside) {
      const y = maxY - ((time * bubble.velocity + bubble.phase) % 1) * (maxY - level);
      layerContext.beginPath();
      layerContext.arc(
        bubble.x + Math.sin(time * 3 + bubble.phase * 9) * 2,
        y,
        bubble.radius * Math.max(0.6, S / 90),
        0,
        TAU,
      );
      layerContext.strokeStyle = "rgba(235,252,255,.85)";
      layerContext.lineWidth = 1;
      layerContext.stroke();
    }

    const sweep = ((time * 0.35) % 1.8) * (box.w + S * 2) + box.x - S;
    const shine = layerContext.createLinearGradient(
      sweep - S * 0.4,
      0,
      sweep + S * 0.4,
      S * 0.35,
    );
    shine.addColorStop(0, "rgba(255,255,255,0)");
    shine.addColorStop(0.5, "rgba(255,255,255,.55)");
    shine.addColorStop(1, "rgba(255,255,255,0)");
    layerContext.fillStyle = shine;
    layerContext.fillRect(0, 0, W, H);
    layerContext.globalCompositeOperation = "destination-in";
    layerContext.drawImage(text.mask, 0, 0, W, H);
    layerContext.globalCompositeOperation = "source-over";
    front.drawImage(layer, 0, 0, W, H);
    front.drawImage(glass, 0, 0, W, H);

    const floor = box.y + box.h + S * 0.35;
    if (Math.random() < dt * 4) {
      const [x, y] = pick(text.bottom);
      drops.push({ x, y, velocity: 0, growth: 0 });
    }
    drops = drops.filter((drop) => {
      if (drop.growth < 1) {
        drop.growth += dt * 2;
      } else {
        drop.y += (drop.velocity += S * 5 * dt) * dt;
      }

      const radius = S * 0.035 * Math.min(1, drop.growth);
      front.beginPath();
      front.moveTo(drop.x, drop.y - radius * 2);
      front.quadraticCurveTo(
        drop.x + radius * 1.4,
        drop.y + radius,
        drop.x,
        drop.y + radius,
      );
      front.quadraticCurveTo(
        drop.x - radius * 1.4,
        drop.y + radius,
        drop.x,
        drop.y - radius * 2,
      );
      front.fillStyle = "#58bfff";
      front.fill();
      return drop.y < floor;
    });

    if (Math.random() < dt * 5) {
      bubbles.push({
        x: box.x + randomBetween(0, box.w),
        y: floor,
        radius: randomBetween(0.025, 0.07) * S,
        time: 0,
        phase: randomBetween(0, TAU),
      });
    }
    bubbles = bubbles.filter((bubble) => (bubble.time += dt) < 2.5);
    for (const bubble of bubbles) {
      bubble.y -= S * 0.7 * dt;
      back.beginPath();
      back.arc(
        bubble.x + Math.sin(bubble.phase + bubble.time * 4) * S * 0.06,
        bubble.y,
        bubble.radius,
        0,
        TAU,
      );
      back.strokeStyle = `rgba(120,205,255,${1 - bubble.time / 2.5})`;
      back.lineWidth = 1.5;
      back.stroke();
    }
  };
}

function createGrassEffect(): EffectDrawer {
  let turf: HTMLCanvasElement | undefined;
  let source: TextMask | undefined;
  let tips: GrassTip[] = [];
  let plants: GrassPlant[] = [];

  const drawLeaf = (
    context: CanvasRenderingContext2D,
    x: number,
    y: number,
    angle: number,
    length: number,
  ) => {
    context.save();
    context.translate(x, y);
    context.rotate(angle);
    context.beginPath();
    context.moveTo(0, 0);
    context.quadraticCurveTo(length * 0.5, -length * 0.4, length, 0);
    context.quadraticCurveTo(length * 0.5, length * 0.4, 0, 0);
    context.fillStyle = "#58c93f";
    context.fill();
    context.lineWidth = 1;
    context.strokeStyle = "#14501b";
    context.stroke();
    drawLine(context, [[0, 0], [length * 0.8, 0]], 1, "#1d6b25");
    context.restore();
  };

  const growTurf = (scene: EffectFrame): HTMLCanvasElement => {
    const { W, H, S, text, power } = scene;
    const canvas = document.createElement("canvas");
    canvas.width = W * 2;
    canvas.height = H * 2;
    const context = getCanvasContext(canvas, "grass texture");
    context.scale(2, 2);
    context.drawImage(text.mask, 0, 0, W, H);
    context.globalCompositeOperation = "source-in";
    context.fillStyle = "#1c5c1e";
    context.fillRect(0, 0, W, H);
    context.globalCompositeOperation = "source-over";

    const length = S * 0.075 * (0.6 + 0.4 * power);
    const layers: Array<[string, number]> = [
      ["#1f6b22", 1],
      ["#2f8f2c", 0.9],
      ["#4cb23a", 0.7],
      ["#78d047", 0.4],
      ["#b5ec6a", 0.12],
    ];
    context.lineCap = "round";
    context.lineWidth = Math.max(0.7, S * 0.011);
    for (const [color, density] of layers) {
      context.beginPath();
      for (const [x, y] of text.fill) {
        if (Math.random() > density) {
          continue;
        }
        const startX = x + randomBetween(-1.2, 1.2);
        const startY = y + randomBetween(-1, 2);
        const angle = -Math.PI / 2 + randomBetween(-0.8, 0.8);
        const bladeLength = length * randomBetween(0.5, 1.2);
        context.moveTo(startX, startY);
        context.lineTo(
          startX + Math.cos(angle) * bladeLength,
          startY + Math.sin(angle) * bladeLength,
        );
      }
      context.strokeStyle = color;
      context.stroke();
    }
    return canvas;
  };

  return (scene) => {
    const { back, front, time, S, W, H, text, power } = scene;
    if (source !== text) {
      source = text;
      turf = growTurf(scene);
      tips = text.top
        .filter(() => Math.random() < 0.5)
        .map(([x, y]) => ({
          x,
          y,
          length: randomBetween(0.05, 0.13),
          phase: randomBetween(0, TAU),
        }));
      const textWidth = text.lines.reduce(
        (total, line) => total + line.x1 - line.x0,
        0,
      );
      plants = Array.from(
        { length: Math.round((textWidth / S) * 9 * power) },
        () => {
          const kind =
            Math.random() < 0.5
              ? "blade"
              : Math.random() < 0.8
                ? "leaf"
                : "flower";
          const [x, y] = pick(kind === "blade" ? text.top : text.edge);
          return {
            kind,
            x,
            y,
            size: randomBetween(0.6, 1.2),
            angle: randomBetween(0, TAU),
            delay: randomBetween(0, 2),
            color: pick(["#ff8fc7", "#fff6a8", "#fff"]),
          };
        },
      );
    }

    if (turf) {
      front.drawImage(turf, 0, 0, W, H);
    }
    for (const tip of tips) {
      const sway = Math.sin(time * 1.8 + tip.phase + tip.x * 0.03) * S * 0.025;
      drawLine(
        front,
        [[tip.x, tip.y + 2], [tip.x + sway, tip.y - S * tip.length]],
        Math.max(0.8, S * 0.012),
        "#8fdc4c",
      );
    }

    text.lines.forEach((line, lineIndex) => {
      const vine: Point[] = [];
      const end = (line.x1 - line.x0) * Math.min(1, time / 2.5);
      for (let x = 0; x <= end; x += 4) {
        vine.push([
          line.x0 + x,
          line.y -
            S * 0.2 +
            Math.sin((x / S) * 4 + lineIndex * 2) * S * 0.16,
        ]);
      }
      drawLine(front, vine, S * 0.05, "#0f3d14");
      drawLine(front, vine, S * 0.028, "#3a9a3c");
      vine.forEach(([x, y], index) => {
        if (index % 9 === 4) {
          drawLeaf(
            front,
            x,
            y,
            (index % 2 ? -1 : 1) * 1.1 + Math.sin(time * 2 + index) * 0.2,
            S * 0.17,
          );
        }
      });
    });

    for (const plant of plants) {
      const growth = Math.max(0, Math.min(1, time - plant.delay));
      if (!growth) {
        continue;
      }
      const sway = Math.sin(time * 2 + plant.x * 0.05) * 0.2;
      const size = S * plant.size * growth;
      if (plant.kind === "leaf") {
        drawLeaf(front, plant.x, plant.y, plant.angle + sway, size * 0.17);
      } else if (plant.kind === "blade") {
        drawLeaf(back, plant.x, plant.y + 2, -Math.PI / 2 + sway * 2, size * 0.3);
      } else {
        front.fillStyle = plant.color;
        for (let petal = 0; petal < 5; petal += 1) {
          const angle = (petal / 5) * TAU + sway;
          front.beginPath();
          front.arc(
            plant.x + Math.cos(angle) * size * 0.04,
            plant.y + Math.sin(angle) * size * 0.04,
            size * 0.032,
            0,
            TAU,
          );
          front.fill();
        }
        front.fillStyle = "#ffc21c";
        front.beginPath();
        front.arc(plant.x, plant.y, size * 0.028, 0, TAU);
        front.fill();
      }
    }
  };
}

function createPsychicEffect(): EffectDrawer {
  const glow = createSprite("163,62,200");
  const pink = createSprite("249,85,135");
  const layer = document.createElement("canvas");
  const layerContext = getCanvasContext(layer, "psychic effect");
  const spiral = document.createElement("canvas");
  let spiralContext = getCanvasContext(spiral, "psychic spiral");
  let rim: HTMLCanvasElement | undefined;
  let source: TextMask | undefined;
  let stones: PsychicStone[] = [];
  let radius = 0;

  const prepare = (scene: EffectFrame) => {
    const { W, H, S, box, text } = scene;
    layer.width = W * 2;
    layer.height = H * 2;
    layerContext.setTransform(2, 0, 0, 2, 0, 0);
    rim = createRim(text.mask, W, H, "#ffc2ee", 1.5);

    radius = Math.hypot(box.w, box.h) / 2 + S * 0.3;
    spiral.width = spiral.height = Math.ceil(radius * 4);
    spiralContext = getCanvasContext(spiral, "psychic spiral");
    spiralContext.setTransform(2, 0, 0, 2, 0, 0);
    spiralContext.fillStyle = "#7b36a8";
    spiralContext.fillRect(0, 0, radius * 2, radius * 2);
    const turn = S * 1.1;
    for (let arm = 0; arm < 3; arm += 1) {
      const points: Point[] = [];
      for (let distance = 0; distance <= radius * 1.05; distance += 2) {
        const angle = (distance / turn) * TAU + (arm / 3) * TAU;
        points.push([
          radius + Math.cos(angle) * distance,
          radius + Math.sin(angle) * distance,
        ]);
      }
      drawLine(spiralContext, points, turn / 6, "#c96fc4");
    }

    stones = Array.from({ length: 7 }, (_, index) => ({
      x: box.x + ((index + randomBetween(0.2, 0.8)) / 7) * box.w,
      y: index % 2
        ? box.y - S * randomBetween(0.25, 0.55)
        : box.y + box.h + S * randomBetween(0.15, 0.35),
      size: S * randomBetween(0.07, 0.13),
      phase: randomBetween(0, TAU),
    }));
  };

  return (scene) => {
    const { back, front, time, S, W, H, box, text, power } = scene;
    if (source !== text) {
      source = text;
      prepare(scene);
    }

    const centerX = box.x + box.w / 2;
    const centerY = box.y + box.h / 2;
    const pulse = 1 + Math.sin(time * 1.1) * 0.04;
    drawBlob(
      back,
      glow,
      centerX,
      centerY,
      (box.w + S * 2) * pulse,
      S * 3 * pulse,
      0.5 * power,
    );

    if (rim) {
      for (let index = 0; index < 2; index += 1) {
        const age = (time * 0.22 + index / 2) % 1;
        const scaleX = 1 + (age * S * 0.9) / box.w;
        const scaleY = 1 + (age * S * 0.9) / box.h;
        back.globalAlpha = (1 - age) * 0.35;
        back.drawImage(
          rim,
          centerX * (1 - scaleX),
          centerY * (1 - scaleY),
          W * scaleX,
          H * scaleY,
        );
      }
      back.globalAlpha = 1;
    }

    layerContext.globalCompositeOperation = "source-over";
    layerContext.clearRect(0, 0, W, H);
    layerContext.save();
    layerContext.translate(centerX, centerY);
    layerContext.rotate(-time * 0.6);
    layerContext.drawImage(spiral, -radius, -radius, radius * 2, radius * 2);
    layerContext.restore();
    drawBlob(layerContext, pink, centerX, centerY, S * 2 * pulse, undefined, 0.35);
    layerContext.globalCompositeOperation = "destination-in";
    layerContext.drawImage(text.mask, 0, 0, W, H);
    layerContext.globalCompositeOperation = "source-over";
    if (rim) {
      layerContext.drawImage(rim, 0, 0, W, H);
    }
    front.drawImage(layer, 0, 0, W, H);

    for (const stone of stones) {
      const y = stone.y + Math.sin(time * 1.4 + stone.phase) * S * 0.09;
      drawBlob(front, pink, stone.x, y, stone.size * 4.5, undefined, 0.75);
      front.beginPath();
      for (let side = 0; side < 6; side += 1) {
        const angle = stone.phase + time * 0.6 + (side / 6) * TAU;
        const distance = stone.size * (side % 2 ? 0.7 : 1);
        front.lineTo(
          stone.x + Math.cos(angle) * distance,
          y + Math.sin(angle) * distance,
        );
      }
      front.closePath();
      front.fillStyle = "#6d4b82";
      front.fill();
      front.lineWidth = 1.5;
      front.strokeStyle = "#ff9fd8";
      front.stroke();
    }
  };
}

const EFFECTS: Record<ElementEffectType, () => EffectDrawer> = {
  fire: createFireEffect,
  electric: createElectricEffect,
  water: createWaterEffect,
  grass: createGrassEffect,
  psychic: createPsychicEffect,
};

function useElementEffect(
  type: ElementEffectType | undefined,
  power: number,
  refs: ElementRefs,
) {
  const [coreRef, textRef, backRef, frontRef] = refs;

  useEffect(() => {
    const core = coreRef.current;
    const textElement = textRef.current;
    const backCanvas = backRef.current;
    const frontCanvas = frontRef.current;
    if (!type || !core || !textElement || !backCanvas || !frontCanvas) {
      return;
    }

    const back = backCanvas.getContext("2d");
    const front = frontCanvas.getContext("2d");
    if (!back || !front) {
      throw new Error("ElementText could not create its animation canvas contexts.");
    }

    const drawEffect = EFFECTS[type]();
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let scene: Scene | null = null;
    let animationFrame = 0;
    let previousTime = 0;
    let elapsed = 0;
    let visible = true;
    let active = true;

    const measure = () => {
      if (!active || !core.offsetWidth) {
        return;
      }

      const size = parseFloat(getComputedStyle(textElement).fontSize);
      const paddingX = Math.ceil(size * 1.2);
      const paddingTop = Math.ceil(size * 1.8);
      const width = core.offsetWidth + paddingX * 2;
      const height = core.offsetHeight + paddingTop + Math.ceil(size);
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

      for (const canvas of [backCanvas, frontCanvas]) {
        canvas.width = width * pixelRatio;
        canvas.height = height * pixelRatio;
        Object.assign(canvas.style, {
          width: `${width}px`,
          height: `${height}px`,
          left: `${-paddingX}px`,
          top: `${-paddingTop}px`,
        });
        const context = canvas.getContext("2d");
        context?.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      }

      const text = scanText(textElement, core, width, height, paddingX, paddingTop);
      scene = {
        S: size,
        W: width,
        H: height,
        text,
        box: {
          x: paddingX,
          y: paddingTop,
          w: core.offsetWidth,
          h: core.offsetHeight,
        },
      };
    };

    const frame = (now: number) => {
      if (!active || reducedMotion.matches || !visible) {
        animationFrame = 0;
        return;
      }

      animationFrame = window.requestAnimationFrame(frame);
      const dt = Math.min(0.05, (now - (previousTime || now)) / 1000);
      previousTime = now;
      const currentScene = scene;
      if (!currentScene || !currentScene.text.top.length) {
        return;
      }

      elapsed += dt;
      back.clearRect(0, 0, currentScene.W, currentScene.H);
      front.clearRect(0, 0, currentScene.W, currentScene.H);
      drawEffect({
        ...currentScene,
        back,
        front,
        dt,
        time: elapsed,
        power,
      });
    };

    const start = () => {
      if (!animationFrame && !reducedMotion.matches && visible) {
        animationFrame = window.requestAnimationFrame(frame);
      }
    };

    const stop = () => {
      if (animationFrame) {
        window.cancelAnimationFrame(animationFrame);
      }
      animationFrame = 0;
      previousTime = 0;
    };

    const updateMotion = () => {
      if (reducedMotion.matches) {
        stop();
        return;
      }
      start();
    };

    const resizeObserver = new ResizeObserver(measure);
    resizeObserver.observe(core);
    const mutationObserver = new MutationObserver(measure);
    mutationObserver.observe(textElement, {
      childList: true,
      characterData: true,
      subtree: true,
    });
    const intersectionObserver = new IntersectionObserver(([entry]) => {
      visible = entry?.isIntersecting ?? false;
      if (visible) {
        start();
      } else {
        stop();
      }
    });
    intersectionObserver.observe(core);

    void document.fonts?.ready.then(measure);
    measure();
    start();
    reducedMotion.addEventListener("change", updateMotion);

    return () => {
      active = false;
      stop();
      reducedMotion.removeEventListener("change", updateMotion);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
      intersectionObserver.disconnect();
      back.setTransform(1, 0, 0, 1, 0, 0);
      front.setTransform(1, 0, 0, 1, 0, 0);
      back.clearRect(0, 0, backCanvas.width, backCanvas.height);
      front.clearRect(0, 0, frontCanvas.width, frontCanvas.height);
    };
  }, [type, power, coreRef, textRef, backRef, frontRef]);
}

export default function ElementText({
  type,
  text,
  children,
  as: Tag = "span",
  className = "",
  textClassName = "",
  intensity = 1,
  fontSize,
  fontFamily,
  style,
}: ElementTextProps) {
  const coreRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const backRef = useRef<HTMLCanvasElement>(null);
  const frontRef = useRef<HTMLCanvasElement>(null);
  const refs: ElementRefs = [coreRef, textRef, backRef, frontRef];

  useElementEffect(type, intensity, refs);

  return (
    <Tag
      className={`${styles.root} ${type ? styles[type] : ""} ${className}`.trim()}
      style={{ fontSize, fontFamily, ...style }}
    >
      <span ref={coreRef} className={styles.core}>
        <canvas
          ref={backRef}
          className={`${styles.canvas} ${styles.back}`}
          aria-hidden="true"
        />
        <span ref={textRef} className={`${styles.text} ${textClassName}`}>
          {children ?? text}
        </span>
        <canvas
          ref={frontRef}
          className={`${styles.canvas} ${styles.front}`}
          aria-hidden="true"
        />
      </span>
    </Tag>
  );
}
