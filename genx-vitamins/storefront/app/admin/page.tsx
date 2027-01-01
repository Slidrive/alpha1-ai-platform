import type { Metadata } from "next";
import Link from "next/link";
import { adminReady, isOwner, usesCode } from "@/lib/admin";
import { catalog, margins, missing, setups } from "@/lib/catalog";
import { checkoutMode } from "@/lib/checkout-mode";
import { all, one } from "@/lib/db";
import { emailOn } from "@/lib/email";
import { NEEDS_OWNER, shipmentsFor, supplierName, type Shipment } from "@/lib/fulfill";
import { readOrder, type Order, type OrderItem } from "@/lib/orders";
import { fullName, money } from "@/lib/products";
import { orderNumber, usd } from "@/lib/text";
import { listCounts, salesSince, waitingOnOwner } from "@/lib/worker";
import { login, logout, messageDone, productSave, requestAction, shipmentAction } from "./actions";

export const metadata: Metadata = { title: "Owner", robots: { index: false }, referrer: "no-referrer" };
export const dynamic = "force-dynamic";

const TABS = { todo: "Needs you", orders: "Orders", products: "Products", mail: "Emails" };
const MODE = { off: "Closed", test: "Practice orders", "stripe-test": "Stripe practice", "stripe-live": "Live, real money" };
const STATUS: Record<string, string> = { queued: "Going out", approve: "Needs your yes", manual: "Place by hand", sent: "Sent to supplier", shipped: "Shipped", problem: "Problem", canceled: "Canceled" };
const when = (t: string | number) => new Date(t).toLocaleString("en-US", { timeZone: "America/Phoenix", dateStyle: "medium", timeStyle: "short" });
const itemText = (items: OrderItem[]) => items.map((i) => `${i.quantity} × ${i.title}${i.size && !i.title.includes("size") ? `, ${i.size}` : ""}`).join("; ");

type Props = { searchParams: Promise<{ tab?: string; msg?: string }> };

export default async function AdminPage({ searchParams }: Props) {
  const { tab: t = "todo", msg } = await searchParams;
  const note = typeof msg === "string" && msg ? <p role="status" className="mt-5 border-l-4 border-lime pl-4 text-lg">{msg.slice(0, 200)}</p> : null;

  if (!(await isOwner())) {
    const ready = adminReady();
    return (
      <section className="container-x min-h-[50vh] pt-14">
        <h1 className="font-display text-5xl font-bold">Owner sign-in</h1>
        {note}
        {ready !== "ok" ? (
          <p className="mt-5 max-w-xl text-lg text-amber">{ready === "off" ? "The owner area is off. Set ADMIN_PASSWORD on the server to turn it on." : "Real sales are on, so this area also needs an authenticator code. Set ADMIN_TOTP_SECRET on the server."}</p>
        ) : (
          <form action={login} className="card mt-8 grid max-w-md gap-5 p-6">
            <label className="font-semibold">Password<input name="password" type="password" required autoComplete="current-password" className="field mt-1" /></label>
            {usesCode() && <label className="font-semibold">Code from your authenticator app<input name="code" inputMode="numeric" required autoComplete="one-time-code" className="field mt-1" /></label>}
            <button className="btn btn-lime justify-self-start">Sign in</button>
          </form>
        )}
      </section>
    );
  }

  const tab = (Object.hasOwn(TABS, t) ? t : "todo") as keyof typeof TABS;
  const week = salesSince(Date.now() - 7 * 86_400_000);
  const facts: [string, string][] = [
    ["Checkout", MODE[checkoutMode()]], ["Real sales, 7 days", `${usd(week.cents)} from ${week.n}`], ["Waiting on you", String(waitingOnOwner())],
    ["Confirmed lists", listCounts().map((l) => `${l.list} ${l.n}`).join(", ") || "Nobody yet"],
  ];
  return (
    <section className="container-x pt-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-4xl font-bold">Your store</h1>
        <form action={logout}><button className="link">Sign out</button></form>
      </div>
      <dl className="mt-6 grid gap-x-8 gap-y-3 sm:grid-cols-2 lg:grid-cols-4">
        {facts.map(([k, v]) => <div key={k} className="border-l-4 border-sky pl-3"><dt className="text-sm text-steel">{k}</dt><dd className="font-bold">{v}</dd></div>)}
      </dl>
      <nav className="mt-8 flex flex-wrap gap-2" aria-label="Owner">
        {Object.entries(TABS).map(([k, label]) => <Link key={k} href={`/admin?tab=${k}`} aria-current={k === tab ? "page" : undefined} className={`btn !px-5 !py-2 ${k === tab ? "btn-lime" : "btn-line"}`}>{label}</Link>)}
      </nav>
      {note}
      <div className="mt-8 space-y-4">{tab === "todo" ? <Todo /> : tab === "orders" ? <Orders /> : tab === "products" ? <Products /> : <Mail />}</div>
    </section>
  );
}

function Address({ o }: { o: Order }) {
  const a = o.customer.address;
  return <p className="text-steel">{o.customer.name}, {[a.line1, a.line2, a.city, `${a.state} ${a.postalCode}`].filter(Boolean).join(", ")}<br />{o.customer.email}</p>;
}

function Todo() {
  const stuck = all<Shipment>(`SELECT * FROM shipments WHERE status IN ${NEEDS_OWNER} ORDER BY id`);
  const requests = all<{ id: number; order_id: string; kind: string; note: string }>("SELECT * FROM requests WHERE status = 'open' ORDER BY id");
  const messages = all<{ id: number; name: string; email: string; topic: string; body: string; created_at: number }>("SELECT * FROM messages ORDER BY topic = 'Bad reaction to a product' DESC, id");
  if (!stuck.length && !requests.length && !messages.length) return <p className="text-xl text-steel">Nothing needs you right now.</p>;
  return (
    <>
      {stuck.map((s) => {
        const o = readOrder(s.order_id)!;
        return (
          <article key={`s${s.id}`} className="card grid gap-3 p-5">
            <h2 className="font-display text-2xl font-bold">{STATUS[s.status]}: order {orderNumber(s.order_id)}{o.kind !== "live" && " (practice)"}</h2>
            <p>{supplierName(s.supplier)}: {itemText(JSON.parse(s.items))}{s.cost_cents !== null && `. Costs you about ${usd(s.cost_cents)}`}</p>
            <Address o={o} />
            {s.note && <p className="text-amber">{s.note}</p>}
            {s.status !== "manual" && !s.supplier_order_id && <form action={shipmentAction}><input type="hidden" name="id" value={s.id} /><button name="do" value="send" className="btn btn-lime">{s.status === "approve" ? "Send to supplier" : "Try again"}</button></form>}
            <form action={shipmentAction} className="grid items-end gap-3 sm:grid-cols-[1fr_1.5fr_1.5fr_auto]">
              <input type="hidden" name="id" value={s.id} />
              <label className="text-sm font-semibold">Carrier<input name="carrier" className="field mt-1" /></label>
              <label className="text-sm font-semibold">Tracking number<input name="tracking" required className="field mt-1" /></label>
              <label className="text-sm font-semibold">Tracking link (optional)<input name="url" type="url" className="field mt-1" /></label>
              <button name="do" value="shipped" className="btn btn-line">Mark shipped</button>
            </form>
          </article>
        );
      })}
      {requests.map((r) => {
        const o = readOrder(r.order_id)!;
        return (
          <article key={`r${r.id}`} className="card grid gap-3 p-5">
            <h2 className="font-display text-2xl font-bold">Wants to {r.kind} order {orderNumber(r.order_id)}{o.kind !== "live" && " (practice)"}</h2>
            <p>{itemText(o.items)}. Paid {usd(o.totalCents)}.</p>
            <Address o={o} />
            {r.note && <p>“{r.note}”</p>}
            <form action={requestAction} className="flex flex-wrap gap-3">
              <input type="hidden" name="id" value={r.id} />
              <button name="do" value="yes" className="btn btn-lime">Refund {usd(o.totalCents)}</button>
              <button name="do" value="no" className="btn btn-line">Decline</button>
            </form>
          </article>
        );
      })}
      {messages.map((m) => (
        <article key={`m${m.id}`} className="card grid gap-3 p-5">
          <h2 className={`font-display text-2xl font-bold ${m.topic.startsWith("Bad") ? "!text-amber" : ""}`}>{m.topic}</h2>
          <p className="text-steel">{m.name}, <a className="link" href={`mailto:${m.email}`}>{m.email}</a>, {when(m.created_at)}</p>
          <p className="whitespace-pre-wrap">{m.body}</p>
          <form action={messageDone}><input type="hidden" name="id" value={m.id} /><button className="btn btn-line">Done, erase it</button></form>
        </article>
      ))}
    </>
  );
}

function Orders() {
  const rows = all<{ id: string }>("SELECT id FROM orders ORDER BY created_at DESC LIMIT 100");
  if (!rows.length) return <p className="text-xl text-steel">No orders yet.</p>;
  return rows.map(({ id }) => {
    const o = readOrder(id)!;
    return (
      <article key={id} className="card grid gap-2 p-5">
        <h2 className="flex flex-wrap justify-between gap-2 font-display text-xl font-bold"><span>{orderNumber(id)}{o.kind !== "live" && " (practice)"}{o.status !== "open" && `, ${o.status}`}</span><span>{usd(o.totalCents)}</span></h2>
        <p className="text-sm text-steel">{when(o.createdAt)}</p>
        <ul>{shipmentsFor(id).map((s) => <li key={s.id}><b>{STATUS[s.status]}</b>, {supplierName(s.supplier)}: {itemText(JSON.parse(s.items))}{s.tracking && `. Tracking ${s.tracking}`}</li>)}</ul>
        <Address o={o} />
      </article>
    );
  });
}

const pct = (n: number | null) => (n === null ? "add cost" : `${Math.round(n * 100)}%`);

function Products() {
  const saved = setups();
  return (
    <>
      <p className="max-w-2xl text-steel">A product can be sold for real only when nothing is missing. &ldquo;Kept&rdquo; is what&apos;s left after the product, shipping and a 2.9% + 30¢ card fee.</p>
      {catalog().map((p) => {
        const s = saved[p.handle] ?? {};
        const gaps = missing(p, s);
        const m = margins(p, s);
        const low = [m.once, m.monthly, m.switched].some((x) => x !== null && x < 0.4);
        const input = (name: string, label: string, value: string | number | undefined, type = "text") => (
          <label className="text-sm font-semibold">{label}<input name={name} defaultValue={value ?? ""} {...(type === "number" && { type, step: "0.01", min: "0" })} className="field mt-1" /></label>
        );
        const area = (name: string, label: string, value?: string) => <label className="text-sm font-semibold sm:col-span-3">{label}<textarea name={name} rows={4} defaultValue={value} className="field mt-1" /></label>;
        return (
          <details key={p.handle} className="card p-5">
            <summary className="cursor-pointer">
              <span className="font-display text-xl font-bold text-white">{fullName(p)}</span>{" "}
              <span>{money(p.price)}. Kept: {pct(m.once)}{m.monthly !== null && `, monthly ${pct(m.monthly)}`}{m.switched !== null && `, switch offer ${pct(m.switched)}`}. {p.live ? <b className="text-lime">Live</b> : "Not live"}</span>
              {low && <span className="block font-semibold text-amber">Keeps less than 40%.</span>}
              {gaps.length > 0 && <span className="block text-sm text-steel">Missing: {gaps.join(", ")}</span>}
            </summary>
            <form action={productSave} className="mt-5 grid gap-4 sm:grid-cols-3">
              <input type="hidden" name="handle" value={p.handle} />
              {input("price", "Our price ($)", p.price, "number")}{input("cost", "Supplier cost ($)", s.cost, "number")}{input("shipCost", "Shipping cost ($)", s.shipCost, "number")}
              {input("supplierRef", `${supplierName(p.supplier)} product ID${p.sizes ? " (S=123, M=456)" : ""}`, s.supplierRef)}{input("madeIn", "Made in", s.madeIn)}
              {p.category === "Supplements" && <>{area("facts", "Supplement Facts, copied from the supplier's panel. One per line: name | amount | % daily value", s.facts)}{area("otherIngredients", "Other ingredients and allergens", s.otherIngredients)}{area("warnings", "Warnings", s.warnings)}</>}
              <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="sampleApproved" defaultChecked={s.sampleApproved} className="h-5 w-5" />I approved a real sample</label>
              {p.brand && <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="brandApproved" defaultChecked={s.brandApproved} className="h-5 w-5" />I have {p.brand}&apos;s OK in writing</label>}
              <label className="flex items-center gap-2 font-semibold"><input type="checkbox" name="live" defaultChecked={s.live} className="h-5 w-5" />Sell this for real</label>
              <button className="btn btn-lime justify-self-start">Save {p.title}</button>
            </form>
          </details>
        );
      })}
    </>
  );
}

function Mail() {
  const rows = all<{ id: number; recipient: string; subject: string; body: string; status: string; created_at: number }>("SELECT * FROM emails ORDER BY id DESC LIMIT 100");
  const failed = one<{ n: number }>("SELECT COUNT(*) n FROM emails WHERE status = 'failed'")!.n;
  const label: Record<string, string> = { inbox: "Not sent, test inbox", queued: "Waiting to send", sent: "Sent", failed: "Failed" };
  return (
    <>
      <p className={emailOn() ? "text-steel" : "text-amber"}>{emailOn() ? "Email is connected. Practice order emails still stay here." : "No email service is connected, so nothing below was really sent."}{failed > 0 && ` ${failed} failed.`}</p>
      {rows.map((m) => (
        <details key={m.id} className="card p-4">
          <summary className="cursor-pointer"><b>{m.subject}</b> to {m.recipient}. {label[m.status]}</summary>
          <pre className="mt-3 whitespace-pre-wrap break-words font-sans">{m.body}</pre>
        </details>
      ))}
    </>
  );
}
