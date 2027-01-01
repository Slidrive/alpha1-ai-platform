"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { checkLogin, isOwner, signIn, signOut } from "@/lib/admin";
import { saveSetup } from "@/lib/catalog";
import { limit, refundStripe } from "@/lib/checkout";
import { inOneStep, one, run } from "@/lib/db";
import { queueEmail } from "@/lib/email";
import { canStop, markShipped, release, type Shipment } from "@/lib/fulfill";
import { readOrder } from "@/lib/orders";
import { orderNumber } from "@/lib/text";

const text = (f: FormData, k: string) => String(f.get(k) ?? "").trim();
const back = (tab: string, msg: string): never => redirect(`/admin?tab=${tab}&msg=${encodeURIComponent(msg)}`);
async function ownerOnly() {
  if (!(await isOwner())) redirect("/admin");
}

export async function login(f: FormData) {
  try {
    limit({ headers: new Headers(await headers()) }, "owner", 5, 15 * 60_000);
  } catch {
    redirect("/admin?msg=" + encodeURIComponent("Too many tries. Wait 15 minutes."));
  }
  if (!checkLogin(text(f, "password"), text(f, "code"))) redirect("/admin?msg=" + encodeURIComponent("That didn't match. Try again."));
  await signIn();
  redirect("/admin");
}

export async function logout() {
  await signOut();
  redirect("/admin");
}

export async function shipmentAction(f: FormData) {
  await ownerOnly();
  const id = Number(f.get("id"));
  if (f.get("do") === "send") return back("todo", release(id) ? "It's going to the supplier now." : "That one already moved on.");
  const s = one<Shipment>("SELECT * FROM shipments WHERE id = ?", id);
  const tracking = text(f, "tracking");
  if (!s || !tracking) return back("todo", "Add the tracking number first.");
  const url = text(f, "url");
  if (url && !/^https:\/\//.test(url)) return back("todo", "The tracking link must start with https://");
  inOneStep(() => markShipped(s, { carrier: text(f, "carrier") || "Carrier", tracking, url: url || undefined }));
  back("todo", "Marked shipped. The customer gets an email.");
}

export async function requestAction(f: FormData) {
  await ownerOnly();
  const r = one<{ id: number; order_id: string; kind: string }>("SELECT * FROM requests WHERE id = ? AND status = 'open'", Number(f.get("id")));
  const order = r && readOrder(r.order_id);
  if (!r || !order) return back("todo", "That request is already closed.");
  const practice = order.kind !== "live";
  if (f.get("do") === "no") {
    inOneStep(() => {
      run("UPDATE requests SET status = 'declined' WHERE id = ?", r.id);
      queueEmail({ key: `declined:${r.id}`, to: order.customer.email, practice, subject: `About order ${orderNumber(order.id)}`, body: `We couldn't approve your request to ${r.kind} this order. Write to us from the contact page if you have questions.` });
    });
    return back("todo", "Declined. The customer gets an email.");
  }
  if (r.kind === "cancel") {
    // Stop the packages first, so nothing ships after the money goes back.
    const stopped = inOneStep(() => canStop(order.id) && (run("UPDATE shipments SET status = 'canceled' WHERE order_id = ?", order.id), true));
    const already = one("SELECT 1 FROM shipments WHERE order_id = ? AND status != 'canceled'", order.id);
    if (!stopped && already) return back("todo", "Part of this order already went to a supplier. Decline it, and ask the customer to request a return.");
  }
  try {
    if (order.kind !== "practice") await refundStripe(order);
  } catch (e) {
    console.error("refund failed:", order.id, e instanceof Error ? e.message : "unknown error");
    return back("todo", "The refund didn't go through. Nothing is marked refunded. Try again or check Stripe.");
  }
  inOneStep(() => {
    run("UPDATE orders SET status = ? WHERE id = ?", r.kind === "cancel" ? "canceled" : "refunded", order.id);
    run("UPDATE requests SET status = 'approved' WHERE id = ?", r.id);
    queueEmail({ key: `refund:${order.id}`, to: order.customer.email, practice, subject: `Refund for order ${orderNumber(order.id)}`, body: practice ? "Practice refund. No money moved." : "Your refund is on its way to the card you used. Banks can take a few business days to show it." });
  });
  back("todo", practice ? "Practice refund done. No money moved." : "Refunded.");
}

export async function messageDone(f: FormData) {
  await ownerOnly();
  run("DELETE FROM messages WHERE id = ?", Number(f.get("id")));
  back("todo", "Message erased.");
}

export async function productSave(f: FormData) {
  await ownerOnly();
  const num = (k: string) => {
    const v = text(f, k);
    return v === "" ? undefined : Number(v);
  };
  const s = {
    price: num("price"), cost: num("cost"), shipCost: num("shipCost"), supplierRef: text(f, "supplierRef"), facts: text(f, "facts"),
    otherIngredients: text(f, "otherIngredients"), warnings: text(f, "warnings"), madeIn: text(f, "madeIn"),
    sampleApproved: f.get("sampleApproved") === "on", brandApproved: f.get("brandApproved") === "on", live: f.get("live") === "on",
  };
  if ([s.price, s.cost, s.shipCost].some((n) => n !== undefined && !(n >= 0 && n < 10_000)) || s.price === 0) return back("products", "Check the dollar amounts.");
  const wanted = s.live;
  saveSetup(text(f, "handle"), s);
  back("products", wanted && !s.live ? "Saved, but it can't go live yet. See what's missing." : "Saved.");
}
