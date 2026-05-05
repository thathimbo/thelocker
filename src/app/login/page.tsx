"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [status, setStatus] = useState("");

  async function handleMagicLink() {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
      },
    });

    setStatus(error ? error.message : "Magic link sent. Check your inbox.");
  }

  async function handleEmailPasswordSignIn() {
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setStatus(error.message);
      return;
    }

    router.push("/dashboard");
    router.refresh();
  }

  async function handleEmailPasswordSignUp() {
    const supabase = createClient();
    const { error } = await supabase.auth.signUp({
      email,
      password,
    });

    setStatus(error ? error.message : "Account created. You can sign in now.");
  }

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-3xl flex-col justify-center gap-6 px-6 py-12">
      <h1 className="text-6xl">Locker Access</h1>
      <p className="brutal-card p-4 text-sm">
        Use magic link or standard email/password to enter the vault.
      </p>

      <label className="text-sm font-bold">
        Email
        <input
          className="brutal-input mt-2 w-full p-3"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
        />
      </label>

      <label className="text-sm font-bold">
        Password
        <input
          className="brutal-input mt-2 w-full p-3"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
        />
      </label>

      <div className="grid gap-3 sm:grid-cols-3">
        <button
          className="brutal-btn bg-kelly p-3 font-bold text-white hover:bg-kelly-hover"
          onClick={handleEmailPasswordSignIn}
          type="button"
        >
          Sign In
        </button>
        <button
          className="brutal-btn bg-white p-3 font-bold hover:bg-steel"
          onClick={handleEmailPasswordSignUp}
          type="button"
        >
          Sign Up
        </button>
        <button
          className="brutal-btn bg-black p-3 font-bold text-white"
          onClick={handleMagicLink}
          type="button"
        >
          Magic Link
        </button>
      </div>

      {status ? <p className="brutal-card p-4 text-xs">{status}</p> : null}
    </main>
  );
}
