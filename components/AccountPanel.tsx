"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Profile = { name: string; email: string; phone: string | null };
type AccountOrder = {
  order_number: string;
  product: string | null;
  amount: string;
  status: string;
  tracking_status: string | null;
  awb: string | null;
  courier: string | null;
  placed: string | null;
};

export function AccountPanel() {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [orders, setOrders] = useState<AccountOrder[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("dk-token");
    if (!token) {
      setReady(true);
      return;
    }
    const headers = { Authorization: `Bearer ${token}` };
    Promise.all([
      fetch("/api/auth/me", { headers }).then((response) => (response.ok ? response.json() : null)),
      fetch("/api/account/orders", { headers }).then((response) => (response.ok ? response.json() : [])),
    ])
      .then(([user, list]) => {
        if (!user) localStorage.removeItem("dk-token");
        setProfile(user);
        setOrders(Array.isArray(list) ? list : []);
      })
      .finally(() => setReady(true));
  }, []);

  async function logout() {
    const token = localStorage.getItem("dk-token");
    if (token) {
      await fetch("/api/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => undefined);
    }
    localStorage.removeItem("dk-token");
    setProfile(null);
    setOrders([]);
  }

  if (!ready) {
    return (
      <main className="dk-panel">
        <p>Opening your account…</p>
      </main>
    );
  }

  if (!profile) {
    return (
      <main className="dk-panel">
        <section>
          <h1>My account</h1>
          <p>Sign in to see the poshaks you have ordered, or track a parcel with the order number and phone.</p>
          <div className="dk-panel-actions">
            <Link className="dk-btn" href="/login">Sign in</Link>
            <Link className="dk-btn dk-btn-ghost" href="/register">Create an account</Link>
            <Link href="/track">Track an order</Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="dk-panel">
      <section>
        <h1>{profile.name}</h1>
        <p>{profile.email}{profile.phone ? ` · ${profile.phone}` : ""}</p>
        <div className="dk-panel-actions">
          <button className="dk-btn dk-btn-ghost" type="button" onClick={logout}>Sign out</button>
          <Link href="/track">Track an order</Link>
        </div>
        <h2>Orders</h2>
        {orders.length === 0 ? <p>No orders on this account yet.</p> : (
          <ul className="dk-orders">
            {orders.map((order) => (
              <li key={order.order_number}>
                <strong>{order.order_number}</strong>
                <span>{order.product} · {order.amount}</span>
                <span>{order.placed} · {order.status}</span>
                <span>{order.tracking_status || "Tracking opens once the parcel is booked."}</span>
                {order.awb ? <span>AWB {order.awb}{order.courier ? ` · ${order.courier}` : ""}</span> : null}
                <Link href={`/track?order=${order.order_number}`}>Track</Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
