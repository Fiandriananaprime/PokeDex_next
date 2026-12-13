"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/app/AuthProvider";
import { readPokemonCache, fetchPokemonRanking, savePokemonCache, type PokemonEntry } from "@/lib/pokemon";
import AccountNav from "@/components/AccountNav";

export default function FavoritesPage() {
  const { supabase, user, loading } = useAuth();
  const [favorites, setFavorites] = useState<PokemonEntry[]>([]);
  const [busy, setBusy] = useState(true);

  useEffect(() => {
    if (loading) return;
    if (!supabase || !user) { setBusy(false); return; }
    let active = true;
    void supabase.from("pokemon_favorites").select("pokemon_id").eq("user_id", user.id).order("created_at", { ascending: false })
      .then(({ data, error }) => {
        if (!active) return;
        const cached = readPokemonCache();
        const cache = cached ?? await fetchPokemonRanking(new AbortController().signal, () => {});
        if (!cached) savePokemonCache(cache);
        setFavorites(error ? [] : (data ?? []).map(row => cache.find(p => p.id === row.pokemon_id)).filter((p): p is PokemonEntry => Boolean(p)));
        setBusy(false);
      });
    return () => { active = false; };
  }, [supabase, user, loading]);

  async function remove(id: number) {
    if (!supabase || !user) return;
    const { error } = await supabase.from("pokemon_favorites").delete().eq("user_id", user.id).eq("pokemon_id", id);
    if (!error) setFavorites(items => items.filter(item => item.id !== id));
  }

  return <main className="min-h-screen px-5 py-8" id="main-content">
    <header className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 border-b pb-5" style={{ borderColor: "var(--palette-border)" }}>
      <Link href="/Home" className="text-xl font-black">Pokédex</Link><AccountNav />
    </header>
    <section className="mx-auto max-w-6xl py-10">
      <p className="text-xs font-black tracking-[.2em]" style={{ color: "var(--palette-muted)" }}>YOUR COLLECTION</p>
      <h1 className="mt-2 text-4xl font-black">Favorite Pokémon</h1>
      {loading || busy ? <p className="mt-8">Loading favorites…</p> : !user ? <p className="mt-8">Log in to sync your favorites. <Link href="/login" className="underline">Log in</Link></p> : favorites.length === 0 ? <p className="mt-8">No favorites yet. Open a Pokémon entry and save it here.</p> :
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {favorites.map(p => <article key={p.id} className="flex items-center gap-4 rounded-2xl border p-4" style={{ background: "var(--palette-surface)", borderColor: "var(--palette-border)" }}>
          <img src={`https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/${p.id}.png`} alt="" width="88" height="88" loading="lazy" />
          <div className="min-w-0 flex-1"><p className="text-xs" style={{ color: "var(--palette-muted)" }}>#{String(p.id).padStart(4,"0")}</p><Link href={`/pokemon/${p.name}`} className="font-bold capitalize hover:underline">{p.name}</Link><p className="text-xs capitalize">{p.types.join(" · ")}</p></div>
          <button onClick={()=>void remove(p.id)} aria-label={`Remove ${p.name} from favorites`} className="rounded-full border px-3 py-2">★</button>
        </article>)}
      </div>}
    </section>
  </main>;
}
