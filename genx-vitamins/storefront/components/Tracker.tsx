"use client";

import { useState, type FormEvent } from "react";

type Result = {
  number: string; status: string; practice: boolean; placed: string; request: string | null; canStop: boolean;
  packages: { status: string; items: string[]; carrier: string | null; tracking: string | null; url: string | null }[];
};

async function post(url: string, body: unknown) {
  const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body), signal: AbortSignal.timeout(20_000) });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error);
  return data;
}
const say = (e: unknown) => (e instanceof Error && e.name === "Error" && e.message) || "That didn't work. Check your connection and try again.";

export default function Tracker({ start }: { start: string }) {
  const [who, setWho] = useState({ number: start, email: "" });
  const [found, setFound] = useState<Result | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const act = async (work: () => Promise<void>) => {
    setBusy(true);
    setError("");
    await work().catch((e) => setError(say(e)));
    setBusy(false);
  };
  const look = (e: FormEvent) => {
    e.preventDefault();
    void act(async () => {
      setFound(null);
      setFound(await post("/api/track", who));
    });
  };
  const ask = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const note = new FormData(e.currentTarget).get("note");
    void act(async () => {
      const r = await post("/api/track/request", { ...who, note });
      setFound((f) => f && { ...f, request: r.request });
    });
  };

  return (
    <div className="mt-8 grid items-start gap-8 lg:grid-cols-[380px_1fr]">
      <form onSubmit={look} className="card grid gap-5 p-6">
        <label className="font-semibold">Order number<input required value={who.number} onChange={(e) => setWho({ ...who, number: e.target.value })} className="field mt-1" autoComplete="off" /></label>
        <label className="font-semibold">Email you ordered with<input required type="email" value={who.email} onChange={(e) => setWho({ ...who, email: e.target.value })} className="field mt-1" autoComplete="email" /></label>
        <button disabled={busy} className="btn btn-lime">{busy ? "Looking" : "Find my order"}</button>
        {error && <p role="alert" className="text-amber">{error}</p>}
      </form>
      {found && (
        <div role="region" aria-label="Your order">
          <h2 className="font-display text-3xl font-bold">Order {found.number}{found.status !== "open" && `, ${found.status}`}</h2>
          {found.practice && <p className="mt-1 text-amber">Practice order. Nothing was charged and nothing will ship.</p>}
          <ul className="mt-5 space-y-3">
            {found.packages.map((p, i) => (
              <li key={i} className="card p-5">
                <h3 className="font-display text-xl font-bold">Package {i + 1}: {p.status.toLowerCase()}</h3>
                <ul className="mt-2">{p.items.map((t) => <li key={t}>{t}</li>)}</ul>
                {p.tracking && <p className="mt-2 break-words text-steel">{p.carrier}: {p.url ? <a href={p.url} className="link" rel="noreferrer">{p.tracking}</a> : p.tracking}</p>}
              </li>
            ))}
          </ul>
          {found.status === "open" && (found.request ? (
            <p role="status" className="mt-6 border-l-4 border-lime pl-4 text-lg">We got your request to {found.request} this order. We&apos;ll email you an answer.</p>
          ) : (
            <form onSubmit={ask} className="mt-8 grid max-w-xl gap-3">
              <label className="font-semibold">{found.canStop ? "Want to cancel? Tell us why if you like." : "Want to return something? Tell us what and why."}<textarea name="note" rows={3} className="field mt-1" maxLength={1000} required={!found.canStop} /></label>
              <button disabled={busy} className="btn btn-line justify-self-start">{found.canStop ? "Ask to cancel" : "Ask for a return"}</button>
            </form>
          ))}
        </div>
      )}
    </div>
  );
}
