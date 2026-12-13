"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";

export default function AccountNav() {
  const { supabase, user, loading } = useAuth();
  const router = useRouter();

  async function signOut() {
    await supabase?.auth.signOut();
    router.push("/Home");
    router.refresh();
  }

  return (
    <nav aria-label="Main navigation" className="flex flex-wrap items-center gap-3 text-sm font-semibold">
      <Link href="/Home" className="hover:underline">Explore</Link>
      <Link href="/compare" className="hover:underline">Compare</Link>
      <Link href="/favorites" className="hover:underline">Favorites</Link>
      <Link href="/teams" className="hover:underline">Team Builder</Link>
      {!loading && (user
        ? <button type="button" onClick={signOut} className="rounded-full border px-3 py-2 hover:bg-black/5">Sign out</button>
        : <Link href="/login" className="rounded-full bg-[var(--palette-accent-strong)] px-3 py-2 text-white">Log in</Link>)}
    </nav>
  );
}
