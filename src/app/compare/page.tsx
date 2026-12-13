"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AccountNav from "@/components/AccountNav";
import { readPokemonCache, fetchPokemonRanking, savePokemonCache, type PokemonEntry } from "@/lib/pokemon";

const STAT_LABELS = ["HP", "Attack", "Defense", "Sp. Atk", "Sp. Def", "Speed"];

export default function ComparePage() {
  const [pokemon, setPokemon] = useState<PokemonEntry[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    void Promise.resolve().then(async () => {
      const cached = readPokemonCache();
      if (cached) {
        if (active) { setPokemon(cached); setLoading(false); }
        return;
      }
      try {
        const data = await fetchPokemonRanking(controller.signal, () => {});
        if (active) { setPokemon(data); savePokemonCache(data); }
      } catch {
        if (active) setPokemon([]);
      } finally {
        if (active) setLoading(false);
      }
    });
    return () => { active = false; controller.abort(); };
  }, []);

  const filtered = useMemo(() => pokemon.filter(p => !selected.includes(p.id) && (p.name.includes(query.toLowerCase()) || String(p.id) === query)).slice(0, 10), [pokemon, selected, query]);
  const chosen = selected.map(id => pokemon.find(p => p.id === id)).filter((p): p is PokemonEntry => Boolean(p));

  function add(id: number) { if (selected.length < 4) setSelected(items => [...items, id]); }
  function remove(id: number) { setSelected(items => items.filter(item => item !== id)); }

  return <main className="min-h-screen px-5 py-8" id="main-content">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--palette-border)" }}><Link href="/Home" className="text-xl font-black">Pokédex</Link><AccountNav /></header>
    <section className="mx-auto max-w-6xl py-10">
      <p className="text-xs font-black tracking-[.2em]" style={{ color: "var(--palette-muted)" }}>BATTLE PREPARATION</p>
      <h1 className="mt-2 text-4xl font-black">Pokémon comparison</h1>
      <p className="mt-2" style={{ color: "var(--palette-muted)" }}>Compare up to four Pokémon side by side. No account required.</p>
      <div className="mt-6 max-w-xl"><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search a Pokémon to compare…" className="w-full rounded-xl border px-4 py-3" /><div className="mt-2 grid gap-2 sm:grid-cols-2">{filtered.map(p=><button key={p.id} onClick={()=>add(p.id)} disabled={selected.length>=4} className="flex items-center gap-3 rounded-xl border p-2 text-left disabled:opacity-40" style={{ borderColor: "var(--palette-border)", background: "var(--palette-surface)" }}><img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`} alt="" width="48" height="48" /><span className="capitalize">{p.name}<small className="block opacity-60">#{p.id}</small></span><span className="ml-auto">+</span></button>)}</div></div>
      {loading && <p className="mt-6">Loading Pokémon…</p>}
      {chosen.length>0 && <div className="mt-8 overflow-x-auto rounded-2xl border" style={{ borderColor: "var(--palette-border)" }}><table className="w-full min-w-[560px] text-sm"><thead><tr><th className="p-3 text-left">Base stats</th>{chosen.map(p=><th key={p.id} className="p-3 text-center"><img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`} alt="" width="90" height="90" className="mx-auto" /><span className="capitalize">{p.name}</span><button onClick={()=>remove(p.id)} className="ml-2 text-xs underline">Remove</button></th>)}</tr></thead><tbody>{STAT_LABELS.map((label,index)=>{const values=chosen.map(p=>p.stat[index]??0);const max=Math.max(...values);return <tr key={label} className="border-t" style={{borderColor:"var(--palette-border)"}}><th className="p-3 text-left">{label}</th>{chosen.map(p=><td key={p.id} className="p-3 text-center"><strong>{p.stat[index]??0}</strong><div className="mt-1 h-2 overflow-hidden rounded-full" style={{background:"var(--palette-accent-soft)"}}><div className="h-full rounded-full" style={{width:`${((p.stat[index]??0)/Math.max(max,1))*100}%`,background:"var(--palette-accent)"}}/></div></td>)}</tr>})}<tr className="border-t" style={{borderColor:"var(--palette-border)"}}><th className="p-3 text-left">Types</th>{chosen.map(p=><td key={p.id} className="p-3 text-center capitalize">{p.types.join(" / ")}</td>)}</tr><tr className="border-t" style={{borderColor:"var(--palette-border)"}}><th className="p-3 text-left">MMR</th>{chosen.map(p=><td key={p.id} className="p-3 text-center font-bold">{p.mmr}</td>)}</tr></tbody></table></div>}
      {chosen.length===0 && !loading && <p className="mt-8 rounded-2xl border p-8 text-center" style={{borderColor:"var(--palette-border)"}}>Choose Pokémon above to start comparing.</p>}
    </section>
  </main>;
}
