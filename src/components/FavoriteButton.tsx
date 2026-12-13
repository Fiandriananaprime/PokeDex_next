"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/AuthProvider";

export default function FavoriteButton({ pokemonId }: { pokemonId: number }) {
  const { supabase, user, loading } = useAuth();
  const [favorite, setFavorite] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!supabase || !user) { void Promise.resolve().then(() => setFavorite(false)); return; }
    let active = true;
    void supabase.from("pokemon_favorites").select("pokemon_id").eq("user_id", user.id).eq("pokemon_id", pokemonId).maybeSingle()
      .then(({ data }) => { if (active) setFavorite(Boolean(data)); });
    return () => { active = false; };
  }, [supabase, user, pokemonId]);

  async function toggle() {
    if (!supabase || !user || busy) return;
    setBusy(true);
    const next = !favorite;
    const result = next
      ? await supabase.from("pokemon_favorites").insert({ user_id: user.id, pokemon_id: pokemonId })
      : await supabase.from("pokemon_favorites").delete().eq("user_id", user.id).eq("pokemon_id", pokemonId);
    if (!result.error) setFavorite(next);
    setBusy(false);
  }

  if (loading) return <button disabled className="rounded-full border px-4 py-2">…</button>;
  if (!user) return <Link href="/login" className="rounded-full border px-4 py-2">☆ Save favorite</Link>;
  return <button type="button" onClick={toggle} disabled={busy} aria-pressed={favorite} className="rounded-full border px-4 py-2 font-semibold hover:bg-black/5 disabled:opacity-50">
    {favorite ? "★ Favorited" : "☆ Add to favorites"}
  </button>;
}
