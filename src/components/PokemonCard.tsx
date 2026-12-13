"use client";

import { runFlipFx, geoFor, FLIP_FX } from "./pokemonFlipFx";
import { useEffect, useRef, useState, type CSSProperties, type MouseEvent, type ReactNode } from "react";

/* ───────────── Données ───────────── */

export interface CardData {
  id: number;
  name: string;
  stage: string;
  hp: number;
  types: string[];
  image: string;
  genus: string;
  height: number; // m
  weight: number; // kg
  attacks: { name: string; damage: number; cost: string[]; text?: string }[];
  weakness?: string;
  resistance?: string;
  retreat: number;
  flavor: string;
  rarity?: "●" | "◆" | "★";
  habitat?: string;
  evolvesFrom?: string;
}

const API = "https://pokeapi.co/api/v2";
const getUrl = async (url: string): Promise<any> => {
  const r = await fetch(url);
  if (!r.ok) throw new Error(`PokeAPI ${r.status}`);
  return r.json();
};

/** Charge un Pokémon depuis PokeAPI et le convertit en données de carte. */
export async function loadPokemonCard(idOrName: string | number, lang: "fr" | "en" = "fr"): Promise<CardData> {
  const p = await getUrl(`${API}/pokemon/${String(idOrName).toLowerCase()}`);
  const [species, type, moves] = await Promise.all([
    getUrl(p.species.url),
    getUrl(p.types[0].type.url),
    Promise.all(
      p.moves
        .filter((m: any) => m.version_group_details.some((d: any) => d.move_learn_method.name === "level-up"))
        .slice(0, 12)
        .map((m: any) => getUrl(m.move.url).catch(() => null))
    ),
  ]);
  const pick = (list: any[], key: string) =>
    (list.find((x) => x.language.name === lang) ?? list.find((x) => x.language.name === "en"))?.[key] ?? "";
  const flavors = species.flavor_text_entries.filter((x: any) => x.language.name === lang);
  const flavor = (flavors.at(-1) ?? species.flavor_text_entries.find((x: any) => x.language.name === "en"))
    ?.flavor_text.replace(/[\n\f]/g, " ");
  const hp = p.stats.find((s: any) => s.stat.name === "hp").base_stat;

  const prev = species.evolves_from_species ? await getUrl(species.evolves_from_species.url).catch(() => null) : null;
  return {
    id: p.id,
    name: pick(species.names, "name") || p.name,
    stage: species.evolves_from_species ? (lang === "fr" ? "Niveau 1" : "Stage 1") : lang === "fr" ? "De base" : "Basic",
    hp: Math.round((hp * 1.5) / 10) * 10,
    types: p.types.map((t: any) => t.type.name),
    image: p.sprites.other["official-artwork"].front_default ?? p.sprites.front_default,
    genus: pick(species.genera, "genus"),
    height: p.height / 10,
    weight: p.weight / 10,
    attacks: moves
      .filter((m: any) => m?.power)
      .sort((a: any, b: any) => b.power - a.power)
      .slice(0, 2)
      .map((m: any) => {
        const n = m.power < 50 ? 1 : m.power < 80 ? 2 : 3;
        return {
          name: pick(m.names, "name"),
          damage: Math.round(m.power / 10) * 10,
          text: (m.flavor_text_entries ?? []).filter((x: any) => x.language.name === lang).at(-1)?.flavor_text.replace(/\s+/g, " "),
          cost: Array.from({ length: n }, (_, i) => (i < n - 1 || n === 1 ? m.type.name : "normal")),
        };
      }),
    weakness: type.damage_relations.double_damage_from[0]?.name,
    resistance: type.damage_relations.half_damage_from[0]?.name,
    retreat: Math.min(4, Math.max(1, Math.round(p.weight / 300))),
    flavor: flavor ?? "",
    habitat: species.habitat?.name,
    evolvesFrom: prev ? pick(prev.names, "name") : undefined,
    rarity: p.base_experience < 90 ? "●" : p.base_experience < 200 ? "◆" : "★",
  };
}

export function usePokemonCard(pokemon?: string | number, lang: "fr" | "en" = "fr") {
  const [state, setState] = useState<{ data?: CardData; error?: string }>({});
  useEffect(() => {
    if (pokemon === undefined) return;
    let off = false;
    setState({});
    loadPokemonCard(pokemon, lang)
      .then((data) => !off && setState({ data }))
      .catch((e) => !off && setState({ error: String(e?.message ?? e) }));
    return () => {
      off = true;
    };
  }, [pokemon, lang]);
  return state;
}

/* ───────────── Composant ───────────── */

const COLORS: Record<string, string> = {
  normal: "#a8a878", fire: "#f08030", water: "#6890f0", electric: "#f8d030", grass: "#78c850", ice: "#98d8d8",
  fighting: "#c03028", poison: "#a040a0", ground: "#e0c068", flying: "#a890f0", psychic: "#f85888", bug: "#a8b820",
  rock: "#b8a038", ghost: "#705898", dragon: "#7038f8", dark: "#705848", steel: "#b8b8d0", fairy: "#ee99ac",
};
const ICONS: Record<string, string> = {
  normal: "★", fire: "🔥", water: "💧", electric: "⚡", grass: "🍃", ice: "❄️", fighting: "👊", poison: "☠️",
  ground: "⛰️", flying: "🌪️", psychic: "🌀", bug: "🐛", rock: "🪨", ghost: "👻", dragon: "🐉", dark: "🌙",
  steel: "⚙️", fairy: "✨",
};

const Energy = ({ t, big }: { t: string; big?: boolean }) => (
  <span className={`pk-en${big ? " big" : ""}`} style={{ background: COLORS[t] ?? "#999" }}>
    {ICONS[t] ?? "★"}
  </span>
);

/* Décors d'illustration selon l'habitat PokeAPI (comme les fonds des vraies cartes) */
const HAB: Record<string, { sky: string; art: ReactNode }> = {
  rare: { sky: "radial-gradient(circle at 50% 40%,color-mix(in srgb,var(--tc) 55%,#fff),color-mix(in srgb,var(--tc) 75%,#120826))", art: <>
    <ellipse cx="50" cy="28" rx="44" ry="12" fill="none" stroke="#fff" strokeWidth=".5" opacity=".35" transform="rotate(-18 50 28)" />
    <ellipse cx="50" cy="28" rx="36" ry="9" fill="none" stroke="#fff" strokeWidth=".5" opacity=".3" transform="rotate(14 50 28)" />
    <path d="M8 10h1v1H8zM30 6h1v1h-1zM70 9h1v1h-1zM90 16h1v1h-1zM18 44h1v1h-1zM84 46h1v1h-1zM60 50h1v1h-1z" stroke="#fff" strokeWidth="1.4" /></> },
};

/** Fonds d'illustration : vrais décors de jeu, choisis selon l'habitat PokeAPI. */
const BG_BASE = "https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/play.pokemonshowdown.com/fx";
const BG: Record<string, string> = {
  forest: "forest", mountain: "mountain", cave: "dampcave", sea: "beach",
  "waters-edge": "river", grassland: "meadow", urban: "city", "rough-terrain": "desert",
};
/** Remplaçable pour héberger les images vous-même : assets.backdrop = (name) => `/img/bg-${name}.png` */
export const assets = { backdrop: (name: string) => `${BG_BASE}/bg-${name}.png` };

function Backdrop({ habitat }: { habitat?: string }) {
  const file = BG[habitat ?? ""];
  if (file) return <div className="pk-bg" style={{ backgroundImage: `url(${assets.backdrop(file)})` }} />;
  const h = HAB[habitat ?? ""];
  if (!h) return null;
  return (
    <div className="pk-bg" style={{ background: h.sky }}>
      <svg viewBox="0 0 100 55" preserveAspectRatio="xMidYMid slice">{h.art}</svg>
    </div>
  );
}

export interface PokemonCardProps {
  /** Id ou nom PokeAPI (ex. 25 ou "pikachu"). Ignoré si `data` est fourni. */
  pokemon?: string | number;
  /** Données déjà chargées (évite l'appel réseau). */
  data?: CardData;
  lang?: "fr" | "en";
  width?: number;
  defaultFlipped?: boolean;
  /** Animation propre au type pendant le retournement (coupée si prefers-reduced-motion). */
  effects?: boolean;
}

export function PokemonCard({ pokemon, data, lang = "fr", width = 320, defaultFlipped = false, effects = true }: PokemonCardProps) {
  const fetched = usePokemonCard(data ? undefined : pokemon, lang);
  const c = data ?? fetched.data;
  const [flipped, setFlipped] = useState(defaultFlipped);
  const tilt = useRef<HTMLDivElement>(null);
  const [fx, setFx] = useState<number | null>(null);
  const cBack = useRef<HTMLCanvasElement>(null);
  const cFront = useRef<HTMLCanvasElement>(null);
  const cFace0 = useRef<HTMLCanvasElement>(null);
  const cFace1 = useRef<HTMLCanvasElement>(null);
  const flip = () => {
    setFlipped((f) => !f);
    if (effects) setFx(Date.now());
  };
  const type = c?.types[0] ?? "normal";
  // effet canvas propre au type, joué pendant le retournement
  useEffect(() => {
    if (fx === null) return;
    const reduce = typeof matchMedia !== "undefined" && matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !cBack.current || !cFront.current || !cFace0.current || !cFace1.current) {
      setFx(null);
      return;
    }
    return runFlipFx(
      (FLIP_FX as Record<string, (typeof FLIP_FX)["normal"]>)[type] ?? FLIP_FX.normal,
      { back: cBack.current, front: cFront.current, faces: [cFace0.current, cFace1.current], scene: tilt.current ?? undefined },
      geoFor(width),
      { dpr: Math.min(2, window.devicePixelRatio || 1), onDone: () => setFx(null) }
    );
  }, [fx]);

  const onMove = (e: MouseEvent) => {
    const el = tilt.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty("--rx", `${((0.5 - y) * 16).toFixed(1)}deg`);
    el.style.setProperty("--ry", `${((x - 0.5) * 16).toFixed(1)}deg`);
    el.style.setProperty("--mx", `${(x * 100).toFixed(0)}%`);
    el.style.setProperty("--my", `${(y * 100).toFixed(0)}%`);
    el.style.setProperty("--sx", ((0.5 - x) * 6).toFixed(1));
    el.style.setProperty("--sy", ((0.5 - y) * 6).toFixed(1));
    el.style.setProperty("--ho", "1");
  };
  const onLeave = () => {
    ["--rx", "--ry", "--ho", "--sx", "--sy"].forEach((k) => tilt.current?.style.removeProperty(k));
  };

  const tc = COLORS[c?.types[0] ?? "normal"];
  const num = c ? String(c.id).padStart(3, "0") : "";

  return (
    <div className="pk-scene" ref={tilt} onPointerMove={onMove} onPointerLeave={onLeave} style={{ width, "--tc": tc } as CSSProperties}>
      <style>{CSS}</style>
      <div className="pk-shadow" />
      {fx !== null && <canvas ref={cBack} className="pk-fxc pk-fxb" aria-hidden />}
      <div className="pk-tilt">
        <div
          className={`pk-card${flipped ? " flipped" : ""}`}
          onClick={flip}
          role="button"
          tabIndex={0}
          aria-label="Retourner la carte"
          onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && flip()}
        >
          {/* RECTO */}
          <div className="pk-face pk-front" data-r={c?.rarity ?? "◆"}>
            {!c ? (
              <div className="pk-loading">{fetched.error ?? "Chargement…"}</div>
            ) : (
              <div className="pk-inner">
                <header className="pk-head">
                  <div className="pk-title">
                    <div className="pk-evo">
                      <span className="pk-stage">{c.stage}</span>
                      {c.evolvesFrom && <em>{lang === "fr" ? "Évolue de" : "Evolves from"} {c.evolvesFrom}</em>}
                    </div>
                    <h2 className="pk-name">{c.name}</h2>
                  </div>
                  <span className="pk-hp">
                    <small>PV</small>
                    {c.hp}
                  </span>
                  <Energy t={c.types[0]} big />
                </header>
                <div className="pk-art">
                  <Backdrop habitat={c.habitat} />
                  <i className="pk-gs" />
                  <img src={c.image} alt={c.name} draggable={false} />
                </div>
                <div className="pk-info">
                  N° {num} · {c.genus}. Taille : {c.height} m, poids : {c.weight} kg
                </div>
                <ul className="pk-attacks">
                  {c.attacks.map((a) => (
                    <li key={a.name}>
                      <span className="pk-cost">
                        {a.cost.map((t, i) => (
                          <Energy key={i} t={t} />
                        ))}
                      </span>
                      <span className="pk-atk">{a.name}</span>
                      <span className="pk-dmg">{a.damage}</span>
                      {a.text && <p className="pk-atk-t">{a.text}</p>}
                    </li>
                  ))}
                </ul>
                <div className="pk-stats">
                  <div>
                    <small>faiblesse</small>
                    {c.weakness ? (
                      <span>
                        <Energy t={c.weakness} /> ×2
                      </span>
                    ) : (
                      "—"
                    )}
                  </div>
                  <div>
                    <small>résistance</small>
                    {c.resistance ? (
                      <span>
                        <Energy t={c.resistance} /> −20
                      </span>
                    ) : (
                      "—"
                    )}
                  </div>
                  <div>
                    <small>retraite</small>
                    <span>
                      {Array.from({ length: c.retreat }, (_, i) => (
                        <Energy key={i} t="normal" />
                      ))}
                    </span>
                  </div>
                </div>
                <p className="pk-flavor">{c.flavor}</p>
                <footer className="pk-foot">
                  <div>
                    <span><b className="pk-reg">G</b>Illus. PokéAPI</span>
                    <span>{num}/1025 {c.rarity ?? "◆"}</span>
                  </div>
                  <i>©2026 Pokémon · Nintendo · Creatures · GAME FREAK</i>
                </footer>
              </div>
            )}
            <div className="pk-holo" />
            <div className="pk-glare" />
            {fx !== null && <canvas ref={cFace0} className="pk-fxs" aria-hidden />}
          </div>

          {/* VERSO */}
          <div className="pk-face pk-back">
            <div className="pk-back-in">
              <div className="pk-logo">POKÉMON</div>
              <div className="pk-ball" />
              <div className="pk-sub">CARTE À COLLECTIONNER</div>
            </div>
            <div className="pk-glare" />
            {fx !== null && <canvas ref={cFace1} className="pk-fxs" aria-hidden />}
          </div>
        </div>
      </div>
      {fx !== null && <canvas ref={cFront} className="pk-fxc pk-fxf" aria-hidden />}
    </div>
  );
}

export default PokemonCard;

/* ───────────── Styles (autonomes, mis à l'échelle via cqw) ───────────── */

const CSS = `
.pk-scene{position:relative;container-type:inline-size;perspective:1100px;aspect-ratio:63/88;display:inline-block;font-family:"Gill Sans","Trebuchet MS",system-ui,sans-serif;user-select:none;-webkit-user-select:none;touch-action:pan-y}
.pk-tilt{position:relative;z-index:1;width:100%;height:100%;transform-style:preserve-3d;transform:rotateX(var(--rx,0deg)) rotateY(var(--ry,0deg));transition:transform .15s ease-out}
.pk-card{position:relative;width:100%;height:100%;transform-style:preserve-3d;transition:transform .7s cubic-bezier(.35,.05,.2,1);cursor:pointer;outline:none}
.pk-card.flipped{transform:rotateY(180deg)}
.pk-face{position:absolute;inset:0;border-radius:4.5cqw;overflow:hidden;backface-visibility:hidden;-webkit-backface-visibility:hidden;box-shadow:0 2cqw 6cqw rgba(0,0,0,.45),inset 0 0 0 .4cqw rgba(255,255,255,.35)}
.pk-front{background:repeating-linear-gradient(90deg,rgba(255,255,255,.09) 0 .3cqw,rgba(0,0,0,.05) .3cqw .6cqw),linear-gradient(135deg,color-mix(in srgb,var(--tc) 40%,#fff) 0%,var(--tc) 28%,color-mix(in srgb,var(--tc) 78%,#000) 52%,color-mix(in srgb,var(--tc) 55%,#fff) 74%,var(--tc) 100%);box-shadow:inset 0 0 0 .3cqw #f1ead2,inset 0 0 0 .7cqw rgba(0,0,0,.3),inset 0 0 0 1.1cqw rgba(255,255,255,.3)}
.pk-loading{display:grid;place-items:center;height:100%;color:#333;font-size:4cqw}
.pk-inner{position:absolute;inset:3.4cqw;display:flex;flex-direction:column;gap:1.4cqw;padding:2.2cqw;border-radius:2cqw;background:linear-gradient(160deg,#fffdf0,color-mix(in srgb,var(--tc) 22%,#fff));color:#1c1c1c;box-shadow:inset 0 0 0 .3cqw rgba(0,0,0,.35),inset .3cqw .3cqw .8cqw rgba(255,255,255,.8)}
.pk-head{display:flex;align-items:center;gap:1.6cqw}
.pk-stage{font-size:2.2cqw;font-weight:800;font-style:italic;text-transform:uppercase;background:linear-gradient(#f2f2f2,#cfcfcf);border:.3cqw solid #777;border-radius:.8cqw;padding:.2cqw 1.2cqw}
.pk-name{margin:0;font-size:6.2cqw;font-weight:800;line-height:1.05;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-hp{font-size:5.6cqw;font-weight:800;color:#c4161c}
.pk-hp small{font-size:2.8cqw;margin-right:.6cqw}
.pk-art{position:relative;overflow:hidden;flex:none;height:48cqw;border:1.1cqw solid;border-color:#f3dc84 #a77f1f #8f6a16 #f3dc84;display:grid;place-items:center;background:radial-gradient(circle at 50% 38%,color-mix(in srgb,var(--tc) 30%,#fff),color-mix(in srgb,var(--tc) 80%,#334));box-shadow:0 .4cqw 1cqw rgba(0,0,0,.4),inset 0 0 3cqw rgba(0,0,0,.35)}
.pk-art img{position:absolute;inset:1cqw 0 0;width:100%;height:100%;object-fit:contain;z-index:1;transform:scale(1.1);transform-origin:50% 60%;filter:drop-shadow(0 1.2cqw 1.2cqw rgba(0,0,0,.35))}
.pk-info{font-size:2.5cqw;font-style:italic;text-align:center;background:linear-gradient(#f3e3a0,#d9b44a);padding:.5cqw 1cqw;border-radius:.6cqw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.pk-attacks{list-style:none;margin:0;padding:0;flex:1;display:flex;flex-direction:column;justify-content:center}
.pk-attacks li{display:grid;grid-template-columns:20cqw 1fr 12cqw;align-items:center;padding:1.6cqw 0;border-top:.3cqw solid rgba(0,0,0,.25)}
.pk-attacks li:first-child{border-top:0}
.pk-cost{display:flex;gap:.6cqw}
.pk-atk{font-size:5cqw;font-weight:800}
.pk-dmg{text-align:right;font-size:6cqw;font-weight:800}
.pk-en{display:inline-grid;place-items:center;width:5.6cqw;height:5.6cqw;border-radius:50%;font-size:3cqw;line-height:1;box-shadow:inset 0 -.5cqw .6cqw rgba(0,0,0,.3),0 .2cqw .5cqw rgba(0,0,0,.5);border:.25cqw solid rgba(0,0,0,.55);color:#fff;vertical-align:middle}
.pk-en.big{width:7cqw;height:7cqw;font-size:4cqw}
.pk-stats{display:grid;grid-template-columns:repeat(3,1fr);text-align:center;font-size:3.4cqw;font-weight:700;border-top:.3cqw solid rgba(0,0,0,.35);padding-top:1.2cqw}
.pk-stats small{display:block;font-size:2.2cqw;text-transform:uppercase;font-weight:600;color:#555;margin-bottom:.6cqw}
.pk-flavor{margin:0;font-size:2.6cqw;font-style:italic;line-height:1.25;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pk-foot{font-weight:700;font-size:2.3cqw}
.pk-foot div{display:flex;justify-content:space-between;align-items:center}
.pk-foot i{display:block;text-align:center;font-style:normal;font-weight:500;font-size:1.7cqw;opacity:.7;margin-top:.5cqw}
.pk-reg{display:inline-grid;place-items:center;width:3cqw;height:3cqw;border:.3cqw solid #222;border-radius:.5cqw;font-size:2cqw;margin-right:1cqw}
.pk-holo{position:absolute;inset:0;pointer-events:none;mix-blend-mode:color-dodge;opacity:calc(var(--ho,0)*.3);transition:opacity .3s;background:linear-gradient(115deg,transparent 15%,rgba(255,0,150,.6) 32%,rgba(0,255,210,.6) 42%,rgba(255,240,0,.6) 52%,rgba(130,90,255,.6) 62%,transparent 78%);background-size:260% 260%;background-position:var(--mx,50%) var(--my,50%)}
.pk-glare{position:absolute;inset:0;pointer-events:none;opacity:var(--ho,0);transition:opacity .3s;background:radial-gradient(circle at var(--mx,50%) var(--my,50%),rgba(255,255,255,.45),transparent 45%)}
.pk-back{transform:rotateY(180deg);background:linear-gradient(135deg,#f6d34a,#d9921a)}
.pk-back-in{position:absolute;inset:3cqw;border-radius:2.4cqw;display:flex;flex-direction:column;align-items:center;justify-content:space-evenly;background:repeating-conic-gradient(from 10deg at 50% 52%,rgba(255,255,255,.09) 0 7deg,transparent 7deg 14deg),radial-gradient(circle,#3f8cf0,#1a4aa8 55%,#0b2468);box-shadow:inset 0 0 0 .6cqw rgba(255,255,255,.3),inset 0 0 0 1.2cqw rgba(0,0,40,.35),inset 0 0 8cqw rgba(0,0,40,.6)}
.pk-logo{font-size:12cqw;font-weight:900;font-style:italic;letter-spacing:.4cqw;color:#ffcb05;-webkit-text-stroke:.9cqw #2a4fa8;paint-order:stroke fill;text-shadow:0 1cqw 0 #1b2f78}
.pk-ball{position:relative;width:48cqw;height:48cqw;border-radius:50%;border:1.8cqw solid #151515;background:linear-gradient(#e8333c 0 45%,#151515 45% 55%,#f6f6f6 55%);box-shadow:0 0 0 2cqw rgba(255,255,255,.12),0 0 0 4cqw rgba(255,255,255,.06),0 2cqw 4cqw rgba(0,0,0,.5),inset -2cqw -2cqw 4cqw rgba(0,0,0,.25)}
.pk-ball::after{content:"";position:absolute;left:50%;top:50%;width:14cqw;height:14cqw;transform:translate(-50%,-50%);border-radius:50%;background:#f6f6f6;border:1.8cqw solid #151515;box-shadow:inset 0 0 0 1.4cqw #e2e2e2}
.pk-sub{font-size:3cqw;letter-spacing:.8cqw;color:#cfe0ff;font-weight:700}
.pk-fxc{position:absolute;pointer-events:none}
.pk-fxb{z-index:0}
.pk-fxf{z-index:3}
.pk-fxs{position:absolute;inset:0;z-index:6;pointer-events:none;border-radius:inherit}
.pk-scene:has(.pk-fxf){z-index:10}
.pk-title{flex:1;min-width:0}
.pk-evo{display:flex;align-items:center;gap:1.2cqw;white-space:nowrap;margin-bottom:.4cqw}
.pk-evo em{font-size:2.3cqw;font-weight:600;overflow:hidden;text-overflow:ellipsis}
.pk-bg{position:absolute;inset:0;background-size:cover;background-position:50% 85%}
.pk-bg svg{width:100%;height:100%;display:block}
.pk-gs{position:absolute;z-index:1;left:22%;right:22%;bottom:2%;height:7%;background:radial-gradient(rgba(0,0,0,.45),transparent 70%)}
.pk-shadow{position:absolute;inset:4% 3% 2%;border-radius:5cqw;background:#000;opacity:.5;filter:blur(3.5cqw);transform:translate(calc(var(--sx,0)*1cqw),calc(2.5cqw + var(--sy,0)*1cqw));transition:transform .15s ease-out}
.pk-ball::before{content:"";position:absolute;inset:0;border-radius:50%;background:radial-gradient(circle at 32% 28%,rgba(255,255,255,.55),transparent 35%)}
.pk-front::after{content:"";position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.2;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='160' height='160'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 0 0 0 .9 0'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")}
.pk-atk-t{grid-column:1/-1;margin:.8cqw 0 0;font-size:2.4cqw;line-height:1.25;opacity:.85;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
.pk-art::before{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;mix-blend-mode:color-dodge;opacity:calc(.22 + var(--ho,0)*.5);transition:opacity .3s;background:repeating-linear-gradient(45deg,transparent 0 .7cqw,rgba(255,255,255,.28) .7cqw .9cqw),repeating-linear-gradient(-45deg,transparent 0 .7cqw,rgba(255,255,255,.2) .7cqw .9cqw),linear-gradient(115deg,transparent 15%,rgba(255,0,150,.7) 32%,rgba(0,255,210,.7) 44%,rgba(255,240,0,.7) 56%,rgba(130,90,255,.7) 68%,transparent 85%);background-size:auto,auto,300% 300%;background-position:0 0,0 0,var(--mx,50%) var(--my,50%)}
.pk-art::after{content:"";position:absolute;inset:0;z-index:2;pointer-events:none;mix-blend-mode:overlay;opacity:calc(var(--ho,0)*.9);transition:opacity .3s;background:radial-gradient(circle,#fff 0 .35cqw,transparent .5cqw) 0 0/6cqw 6cqw,radial-gradient(circle,#fff 0 .25cqw,transparent .4cqw) 3cqw 3cqw/6cqw 6cqw;-webkit-mask:radial-gradient(circle at var(--mx,50%) var(--my,50%),#000,transparent 55%);mask:radial-gradient(circle at var(--mx,50%) var(--my,50%),#000,transparent 55%)}
.pk-front[data-r="●"] .pk-art::before,.pk-front[data-r="●"] .pk-art::after,.pk-front[data-r="●"] .pk-holo{display:none}
`;
