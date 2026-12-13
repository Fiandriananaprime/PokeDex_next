"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";

export default function LoginPage() {
  const { supabase, user, loading } = useAuth();
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => { if (!loading && user) router.replace("/teams"); }, [loading, user, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(""); setMessage("");
    if (!supabase) { setError("Supabase is not configured. Check the deployment environment variables."); return; }
    setBusy(true);
    const result = mode === "login"
      ? await supabase.auth.signInWithPassword({ email: email.trim(), password })
      : await supabase.auth.signUp({ email: email.trim(), password, options: { emailRedirectTo: `${window.location.origin}/Home` } });
    setBusy(false);
    if (result.error) { setError(result.error.message); return; }
    if (mode === "signup" && !result.data.session) {
      setMessage("Account created. Check your inbox to confirm your email, then sign in.");
    } else {
      router.replace("/teams");
    }
  }

  return <main className="min-h-screen px-5 py-12" id="main-content">
    <div className="mx-auto max-w-md rounded-3xl border p-7 shadow-xl" style={{ background: "var(--palette-surface)", borderColor: "var(--palette-border)" }}>
      <Link href="/Home" className="text-sm font-bold" style={{ color: "var(--palette-accent-strong)" }}>← Back to Pokédex</Link>
      <p className="mt-8 text-xs font-black tracking-[.2em]" style={{ color: "var(--palette-muted)" }}>PLAYER ACCOUNT</p>
      <h1 className="mt-2 text-3xl font-black">{mode === "login" ? "Welcome back" : "Create your account"}</h1>
      <p className="mt-2 text-sm" style={{ color: "var(--palette-muted)" }}>Save your favorites and build teams that follow you across devices.</p>
      <div className="mt-6 grid grid-cols-2 rounded-xl p-1" style={{ background: "var(--palette-accent-soft)" }}>
        <button type="button" onClick={() => setMode("login")} className="rounded-lg px-3 py-2 text-sm font-bold" style={{ background: mode === "login" ? "var(--palette-surface)" : "transparent" }}>Log in</button>
        <button type="button" onClick={() => setMode("signup")} className="rounded-lg px-3 py-2 text-sm font-bold" style={{ background: mode === "signup" ? "var(--palette-surface)" : "transparent" }}>Sign up</button>
      </div>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-semibold">Email<input type="email" required autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3 font-normal" /></label>
        <label className="block text-sm font-semibold">Password<input type="password" required minLength={8} autoComplete={mode === "login" ? "current-password" : "new-password"} value={password} onChange={e=>setPassword(e.target.value)} className="mt-1 w-full rounded-xl border px-4 py-3 font-normal" /></label>
        {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
        {message && <p role="status" className="text-sm text-green-700">{message}</p>}
        <button disabled={busy} className="w-full rounded-xl px-4 py-3 font-bold text-white disabled:opacity-50" style={{ background: "var(--palette-accent-strong)" }}>{busy ? "Please wait…" : mode === "login" ? "Log in" : "Create account"}</button>
      </form>
      <p className="mt-5 text-center text-xs" style={{ color: "var(--palette-muted)" }}>Explore the Pokédex without an account. An account is only needed to sync personal data.</p>
    </div>
  </main>;
}
