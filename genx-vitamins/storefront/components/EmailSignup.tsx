"use client";

import { useState, type FormEvent } from "react";

export default function EmailSignup({ list, button, done }: { list: "fitness" | "program"; button: string; done?: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [error, setError] = useState("");

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const f = Object.fromEntries(new FormData(e.currentTarget));
    setState("busy");
    setError("");
    try {
      const res = await fetch("/api/waitlist", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ ...f, list }), signal: AbortSignal.timeout(20_000) });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error);
      setState("done");
    } catch (err) {
      setError((err instanceof Error && err.name === "Error" && err.message) || "That didn't save. Check your connection and try again.");
      setState("idle");
    }
  };

  if (state === "done") return <p role="status" className="max-w-lg border-l-4 border-lime pl-4 text-lg">{done ?? "Check your email and click the link to confirm."}</p>;
  return (
    <form onSubmit={submit} className="max-w-lg">
      <div className="flex flex-col gap-3 sm:flex-row">
        <input name="email" type="email" required autoComplete="email" placeholder="you@example.com" aria-label="Email address" className="field sm:flex-1" />
        <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
        <button disabled={state === "busy"} className="btn btn-lime">{state === "busy" ? "Saving" : button}</button>
      </div>
      <p className="mt-2 text-sm text-steel">We keep your email and nothing else. Leave any time and it&apos;s erased.</p>
      {error && <p role="alert" className="mt-2 text-amber">{error}</p>}
    </form>
  );
}
