"use client";

import { useState, type FormEvent } from "react";

const TOPICS = ["Product question", "Order or return", "Lab certificate", "Bad reaction to a product", "Wholesale or supplier", "Something else"];

export default function ContactPage() {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const body = JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)));
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/contact", { method: "POST", headers: { "Content-Type": "application/json" }, body, signal: AbortSignal.timeout(20_000) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setState("done");
    } catch (err) {
      setError((err instanceof Error && err.name === "Error" && err.message) || "Your message didn't send. Check your connection and try again.");
      setState("idle");
    }
  };

  return (
    <section className="container-x min-h-[50vh] pt-14">
      <h1 className="font-display text-5xl font-bold">Talk to a real person.</h1>
      <p className="mt-4 max-w-xl text-xl text-steel">A person reads every message.</p>
      {state === "done" ? <p role="status" className="mt-8 max-w-xl border-l-4 border-lime pl-4 text-xl">We have your message. We&apos;ll answer by email.</p> : (
        <form onSubmit={submit} className="card mt-10 grid max-w-2xl gap-5 p-6 sm:p-8">
          <label className="font-semibold">Name<input name="name" required maxLength={120} autoComplete="name" className="field mt-1" /></label>
          <label className="font-semibold">Email<input name="email" type="email" required autoComplete="email" className="field mt-1" /></label>
          <label className="font-semibold">Topic<select name="topic" value={topic} onChange={(e) => setTopic(e.target.value)} className="field mt-1">{TOPICS.map((t) => <option key={t}>{t}</option>)}</select></label>
          {topic.startsWith("Bad") && <p className="text-amber">Stop using the product. If you have trouble breathing, swelling or chest pain, call 911 now.</p>}
          <label className="font-semibold">Message<textarea name="message" rows={6} required maxLength={5000} className="field mt-1" /></label>
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
          <button disabled={state === "busy"} className="btn btn-lime justify-self-start">{state === "busy" ? "Sending" : "Send message"}</button>
          {error && <p role="alert" className="text-amber">{error}</p>}
        </form>
      )}
    </section>
  );
}
