"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/app/AuthProvider";
import AccountNav from "@/components/AccountNav";
import { readPokemonCache, fetchPokemonRanking, savePokemonCache, type PokemonEntry } from "@/lib/pokemon";

type Team = { id: string; name: string; pokemon_ids: number[]; updated_at: string };

export default function TeamsPage() {
  const { supabase, user, loading } = useAuth();
  const [pokemon, setPokemon] = useState<PokemonEntry[]>([]);
  const [teams, setTeams] = useState<Team[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [name, setName] = useState("My team");
  const [ids, setIds] = useState<number[]>([]);
  const [query, setQuery] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const controller = new AbortController();
    void Promise.resolve().then(async () => {
      const cached = readPokemonCache();
      if (cached) { if (active) setPokemon(cached); return; }
      try {
        const data = await fetchPokemonRanking(controller.signal, () => {});
        if (active) { setPokemon(data); savePokemonCache(data); }
      } catch {
        if (active) setNotice("Could not load the Pokémon list. Open the Pokédex once and try again.");
      }
    });
    return () => { active = false; controller.abort(); };
  }, []);

  useEffect(() => {
    if (!user || !supabase) return;
    let active = true;
    void supabase.from("pokemon_teams").select("id,name,pokemon_ids,updated_at").eq("user_id", user.id).order("updated_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        if (error) setNotice(error.message);
        else setTeams((data ?? []) as Team[]);
      });
    return () => { active = false; };
  }, [supabase, user]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return pokemon.filter(p => !ids.includes(p.id) && (p.name.includes(q) || String(p.id) === q)).slice(0, 12);
  }, [pokemon, query, ids]);

  function openTeam(team: Team) {
    setActiveId(team.id); setName(team.name); setIds(team.pokemon_ids);
    setNotice("");
  }
  function newTeam() { setActiveId(null); setName("My team"); setIds([]); setNotice(""); }
  function addPokemon(id: number) { if (ids.length < 6) setIds(current => [...current, id]); }
  function removePokemon(id: number) { setIds(current => current.filter(value => value !== id)); }

  async function saveTeam() {
    if (!supabase || !user || busy) return;
    if (!name.trim()) { setNotice("Give your team a name first."); return; }
    setBusy(true); setNotice("");
    const payload = { name: name.trim(), pokemon_ids: ids, user_id: user.id };
    const result = activeId
      ? await supabase.from("pokemon_teams").update({ name: payload.name, pokemon_ids: ids }).eq("id", activeId).eq("user_id", user.id).select("id,name,pokemon_ids,updated_at").single()
      : await supabase.from("pokemon_teams").insert(payload).select("id,name,pokemon_ids,updated_at").single();
    setBusy(false);
    if (result.error) { setNotice(result.error.message); return; }
    const team = result.data as Team;
    setTeams(current => [team, ...current.filter(item => item.id !== team.id)]);
    setActiveId(team.id); setNotice("Team saved.");
  }

  async function deleteTeam() {
    if (!supabase || !user || !activeId) return;
    const { error } = await supabase.from("pokemon_teams").delete().eq("id", activeId).eq("user_id", user.id);
    if (error) { setNotice(error.message); return; }
    setTeams(current => current.filter(team => team.id !== activeId)); newTeam();
  }

  return <main className="min-h-screen px-5 py-8" id="main-content">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--palette-border)" }}><Link href="/Home" className="text-xl font-black">Pokédex</Link><AccountNav /></header>
    <section className="mx-auto max-w-6xl py-10">
      <p className="text-xs font-black tracking-[.2em]" style={{ color: "var(--palette-muted)" }}>STRATEGY LAB</p>
      <h1 className="mt-2 text-4xl font-black">Team Builder</h1>
      <p className="mt-2" style={{ color: "var(--palette-muted)" }}>Build a team of up to six Pokémon. Your teams are private and synced to your account.</p>
      {loading ? <p className="mt-8">Checking your account…</p> : !user ? <div className="mt-8 rounded-2xl border p-6" style={{ borderColor: "var(--palette-border)" }}>You need an account to save teams. <Link href="/login" className="font-bold underline">Log in or create an account</Link>.</div> :
      <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="rounded-2xl border p-4" style={{ background: "var(--palette-surface)", borderColor: "var(--palette-border)" }}>
          <div className="flex items-center justify-between"><h2 className="font-bold">My teams</h2><button onClick={newTeam} className="text-sm font-bold underline">+ New</button></div>
          <div className="mt-3 space-y-2">{teams.map(team => <button key={team.id} onClick={()=>openTeam(team)} className="block w-full rounded-xl border p-3 text-left text-sm" style={{ borderColor: activeId === team.id ? "var(--palette-accent)" : "var(--palette-border)", background: activeId === team.id ? "var(--palette-accent-soft)" : "transparent" }}>{team.name}<span className="block text-xs opacity-60">{team.pokemon_ids.length}/6 Pokémon</span></button>)}</div>
        </aside>
        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-3"><input value={name} onChange={e=>setName(e.target.value)} maxLength={40} aria-label="Team name" className="min-w-0 flex-1 rounded-xl border px-4 py-3 text-lg font-bold" placeholder="Team name" /><button onClick={()=>void saveTeam()} disabled={busy} className="rounded-xl px-5 py-3 font-bold text-white disabled:opacity-50" style={{ background: "var(--palette-accent-strong)" }}>{busy ? "Saving…" : "Save team"}</button>{activeId && <button onClick={()=>void deleteTeam()} className="rounded-xl border px-4 py-3">Delete</button>}</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{Array.from({length:6},(_,index)=>{const p=pokemon.find(item=>item.id===ids[index]);return <div key={index} className="relative flex min-h-40 flex-col items-center justify-center rounded-2xl border p-3" style={{ background: "var(--palette-surface)", borderColor: "var(--palette-border)" }}>{p ? <><img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`} alt="" width="100" height="100" /><strong className="capitalize">{p.name}</strong><button onClick={()=>removePokemon(p.id)} className="absolute right-2 top-2 rounded-full border px-2" aria-label={`Remove ${p.name}`}>×</button></> : <span className="text-sm opacity-50">Slot {index+1}</span>}</div>})}</div>
          <div className="rounded-2xl border p-4" style={{ background: "var(--palette-surface)", borderColor: "var(--palette-border)" }}>
            <h2 className="font-bold">Add Pokémon <span className="text-sm font-normal opacity-60">({ids.length}/6)</span></h2>
            <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by name or Pokédex number…" className="mt-3 w-full rounded-xl border px-4 py-3" />
            <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">{filtered.map(p=><button key={p.id} onClick={()=>addPokemon(p.id)} disabled={ids.length>=6} className="flex items-center gap-2 rounded-xl border p-2 text-left text-sm hover:bg-black/5 disabled:opacity-40" style={{ borderColor: "var(--palette-border)" }}><img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${p.id}.png`} alt="" width="48" height="48" /><span className="capitalize">{p.name}<small className="block opacity-60">#{p.id} · {p.types.join(" / ")}</small></span><span className="ml-auto">+</span></button>)}</div>
          </div>
          {notice && <p role="status" className="text-sm">{notice}</p>}
        </div>
      </div>}
    </section>
  </main>;
}
