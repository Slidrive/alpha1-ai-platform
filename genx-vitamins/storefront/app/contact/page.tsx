"use client";

export default function ContactPage() {
  return (
    <section className="container-x pt-10">
      <div className="chip bg-ink text-lime">Contact</div>
      <h1 className="mt-3 font-display text-5xl font-black tracking-tightest">
        Talk to a real person.
      </h1>
      <p className="mt-3 max-w-xl text-lg text-ash">
        No chat bots. No "AI assistant." You get a human who takes supplements and answers emails.
      </p>

      <div className="mt-12 grid gap-10 md:grid-cols-[1fr_380px]">
        <form
          className="space-y-5 rounded-3xl border border-mist bg-white p-8"
          onSubmit={(e) => {
            e.preventDefault();
            alert("Thanks — we'll reply within 1 business day. (Wire this to Resend in Phase 2.)");
          }}
        >
          <div className="grid gap-5 md:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Name
              <input
                type="text"
                required
                className="rounded-xl border border-mist px-4 py-3 text-base focus:border-ink focus:outline-none"
              />
            </label>
            <label className="flex flex-col gap-1 text-sm font-semibold">
              Email
              <input
                type="email"
                required
                className="rounded-xl border border-mist px-4 py-3 text-base focus:border-ink focus:outline-none"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Topic
            <select className="rounded-xl border border-mist px-4 py-3 text-base focus:border-ink focus:outline-none">
              <option>Product question</option>
              <option>Order status</option>
              <option>Subscription (cancel / change)</option>
              <option>Wholesale / retail</option>
              <option>Something else</option>
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-semibold">
            Message
            <textarea
              rows={6}
              required
              className="rounded-xl border border-mist px-4 py-3 text-base focus:border-ink focus:outline-none"
            />
          </label>
          <button type="submit" className="btn btn-primary">
            Send →
          </button>
        </form>

        <aside className="rounded-3xl border border-ink bg-ink p-8 text-bone">
          <h2 className="font-display text-2xl font-bold">Faster routes</h2>
          <ul className="mt-5 space-y-4 text-sm">
            <li>
              <div className="text-mist">Order support</div>
              <a href="mailto:orders@genxvitamins.com" className="font-bold text-lime">
                orders@genxvitamins.com
              </a>
            </li>
            <li>
              <div className="text-mist">Press</div>
              <a href="mailto:press@genxvitamins.com" className="font-bold text-lime">
                press@genxvitamins.com
              </a>
            </li>
            <li>
              <div className="text-mist">Cancel a subscription</div>
              <a href="#" className="font-bold text-lime">
                One-click cancel →
              </a>
            </li>
          </ul>
          <p className="mt-6 text-xs text-mist">
            Hours: M-F, 9-5 PT. Avg reply: &lt;4 hours on weekdays.
          </p>
        </aside>
      </div>
    </section>
  );
}
