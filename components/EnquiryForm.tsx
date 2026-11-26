"use client";

import { FormEvent, useState } from "react";

export function EnquiryForm({ intent, productSlug }: { intent: string; productSlug?: string }) {
  const [sent, setSent] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    const response = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        phone: form.get("phone"),
        email: form.get("email"),
        message: `${intent}\n\n${form.get("message") || ""}`.trim(),
        product_slug: productSlug || "",
      }),
    });
    setBusy(false);
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      setError(payload.message || "We could not send that. Please try WhatsApp.");
      return;
    }
    setSent(true);
  }

  if (sent) return <p className="dk-buy-note">Received. A designer will reply on WhatsApp.</p>;

  return (
    <form className="dk-brief" onSubmit={submit}>
      <label>Your name <input name="name" required /></label>
      <label>WhatsApp number <input name="phone" required placeholder="10-digit mobile" /></label>
      <label>Email, optional <input name="email" type="email" /></label>
      <label>Message <textarea name="message" rows={4} placeholder="Size, festival, or what you have in mind" /></label>
      {error ? <p className="dk-buy-note">{error}</p> : null}
      <button className="dk-btn" type="submit" disabled={busy}>{busy ? "Sending…" : "Send"}</button>
    </form>
  );
}
