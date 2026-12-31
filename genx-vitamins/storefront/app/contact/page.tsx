"use client";

import { useState, type FormEvent } from "react";

const EMAIL = process.env.NEXT_PUBLIC_CONTACT_EMAIL;

export default function ContactPage() {
  const [opened, setOpened] = useState(false);

  // Opens the visitor's own email app with the message filled in, so nothing is lost silently.
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!EMAIL) return;
    const f = new FormData(e.currentTarget);
    const subject = `${f.get("topic")} from ${f.get("name")}`;
    window.location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(String(f.get("message")))}`;
    setOpened(true);
  };

  return (
    <section className="container-x pt-14">
      <h1 className="font-display text-5xl font-bold">Talk to a real person.</h1>
      <p className="mt-4 max-w-xl text-xl text-steel">
        {EMAIL ? "Questions about a product, an order or wholesale. A human answers." : "Our inbox opens when the store does. Check back soon."}
      </p>
      {EMAIL && (
        <form onSubmit={submit} className="card mt-10 grid max-w-2xl gap-5 p-6 sm:p-8">
          <label className="font-semibold">Name<input name="name" required autoComplete="name" className="field mt-1" /></label>
          <label className="font-semibold">Topic
            <select name="topic" className="field mt-1">
              <option>Product question</option><option>Order status</option><option>Monthly delivery</option><option>Wholesale</option><option>Something else</option>
            </select>
          </label>
          <label className="font-semibold">Message<textarea name="message" rows={6} required className="field mt-1" /></label>
          <button type="submit" className="btn btn-lime justify-self-start">Write the email</button>
          {opened && <p role="status">Your email app should be open. If not, write to <a className="link" href={`mailto:${EMAIL}`}>{EMAIL}</a>.</p>}
        </form>
      )}
    </section>
  );
}
