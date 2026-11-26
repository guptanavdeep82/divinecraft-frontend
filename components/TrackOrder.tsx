"use client";

import { FormEvent, useState } from "react";
import { useSearchParams } from "next/navigation";

type TrackEvent = { date: string; activity: string; location: string };
type TrackResult = {
  order_number: string;
  status: string;
  amount: string;
  product: string | null;
  awb: string | null;
  courier: string | null;
  current_status: string | null;
  events: TrackEvent[];
  message: string | null;
};

export function TrackOrder() {
  const params = useSearchParams();
  const [result, setResult] = useState<TrackResult | null>(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setResult(null);
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/track", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        order_number: form.get("order_number"),
        phone: form.get("phone"),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    setBusy(false);
    if (!response.ok) {
      setError(payload.message || "That order could not be found.");
      return;
    }
    setResult(payload);
  }

  return (
    <main className="dk-panel">
      <section>
        <h1>Track your order</h1>
        <p>Use the order number from your payment and the WhatsApp number you entered at checkout.</p>
        <form onSubmit={submit}>
          <label>
            Order number <input name="order_number" required defaultValue={params.get("order") ?? ""} placeholder="DK-00001" />
          </label>
          <label>
            WhatsApp number <input name="phone" required placeholder="10-digit mobile" />
          </label>
          {error ? <p className="dk-panel-error">{error}</p> : null}
          <button className="dk-btn" type="submit" disabled={busy}>{busy ? "Looking up…" : "Track"}</button>
        </form>
        {result ? (
          <div className="dk-track">
            <strong>{result.order_number}</strong>
            <span>{result.product} · {result.amount}</span>
            <span>Payment {result.status}</span>
            {result.current_status ? <span>{result.current_status}</span> : null}
            {result.awb ? <span>AWB {result.awb}{result.courier ? ` · ${result.courier}` : ""}</span> : null}
            {result.message ? <p>{result.message}</p> : null}
            {result.events.length > 0 ? (
              <ol>
                {result.events.map((event) => (
                  <li key={`${event.date}-${event.activity}`}>
                    <b>{event.activity}</b>
                    <span>{event.date}{event.location ? ` · ${event.location}` : ""}</span>
                  </li>
                ))}
              </ol>
            ) : null}
          </div>
        ) : null}
      </section>
    </main>
  );
}
