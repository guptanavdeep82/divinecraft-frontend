"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";

export function SignForm({ mode }: { mode: "login" | "register" }) {
  const router = useRouter();
  const register = mode === "register";
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = new FormData(event.currentTarget);
    const response = await fetch(register ? "/api/auth/register" : "/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        phone: form.get("phone"),
        password: form.get("password"),
        password_confirmation: form.get("password_confirmation"),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok || !payload.token) {
      setError(payload.message || "Those details could not be used.");
      return;
    }
    localStorage.setItem("dk-token", payload.token);
    router.push("/account");
    router.refresh();
  }

  return (
    <main className="dk-auth">
      <aside>
        <img src="/images/99c51cc19ef35e1464d8d2573846f133.jpg" alt="Mor Mukut Peela poshak" />
        <div>
          <h2>{register ? "Keep His orders with you." : "Come back to His orders."}</h2>
          <ul>
            <li>Every paid poshak stays on this account</li>
            <li>Track the parcel with the order number</li>
            <li>The studio still confirms the size on WhatsApp</li>
          </ul>
        </div>
      </aside>
      <section>
        <form className="dk-auth-card" onSubmit={submit}>
          <p>{register ? "New to the house" : "Welcome back"}</p>
          <h1>{register ? "Create an account" : "Sign in"}</h1>
          <span>
            {register
              ? "Use the same WhatsApp number you will give at checkout, so the order can be found later."
              : "Use the email from your DivineKraft account. Orders placed while signed in appear under My account."}
          </span>
          {register ? (
            <label>
              Name
              <input name="name" required autoComplete="name" placeholder="Your name" />
            </label>
          ) : null}
          <label>
            Email
            <input name="email" type="email" required autoComplete="email" placeholder="you@email.com" />
          </label>
          {register ? (
            <label>
              WhatsApp number
              <input name="phone" required inputMode="tel" autoComplete="tel" placeholder="10-digit mobile" />
            </label>
          ) : null}
          <label>
            Password
            <input name="password" type="password" required minLength={8} autoComplete={register ? "new-password" : "current-password"} placeholder="At least 8 characters" />
          </label>
          {register ? (
            <label>
              Confirm password
              <input name="password_confirmation" type="password" required minLength={8} autoComplete="new-password" placeholder="Repeat the password" />
            </label>
          ) : null}
          {error ? <p className="dk-panel-error">{error}</p> : null}
          <button className="dk-btn" type="submit" disabled={busy}>
            {busy ? "Please wait…" : register ? "Create account" : "Sign in"}
          </button>
          <p className="dk-auth-switch">
            {register ? (
              <>Already have an account? <Link href="/login">Sign in</Link></>
            ) : (
              <>New here? <Link href="/register">Create an account</Link></>
            )}
          </p>
        </form>
      </section>
    </main>
  );
}
