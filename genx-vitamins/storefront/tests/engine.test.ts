import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { tmpdir } from "node:os";
import path from "node:path";
import { after, before, beforeEach, test } from "node:test";

process.env.DATA_DIR = mkdtempSync(path.join(tmpdir(), "genx-"));
import { checkLogin, totp } from "../lib/admin";
import { catalog, margins, missing, saveSetup } from "../lib/catalog";
import { pricedCart } from "../lib/checkout";
import { all, one, run } from "../lib/db";
import { canStop, markShipped, release, runShipments, shipmentsFor } from "../lib/fulfill";
import { sendQueuedEmails } from "../lib/email";
import { findOrder, saveOrder, type Order } from "../lib/orders";
import { PRODUCTS, canSubscribe, getProduct, notOnSale } from "../lib/products";
import { dates, quote } from "../lib/program";
import { variant } from "../lib/suppliers/printful";
import { confirmToken, findToken, join, leave } from "../lib/waitlist";
import { tick } from "../lib/worker";

let n = 0;
const order = (kind: Order["kind"], handles = ["daily-core-multi", "gen-x-hoodie"], line1 = "1 Test St"): Order => ({
  id: `${kind}_order_${String(++n).padStart(8, "0")}`, kind, createdAt: new Date().toISOString(),
  items: handles.map((h) => ({ handle: h, title: getProduct(h)!.title, size: getProduct(h)!.sizes ? "M" : undefined, subscription: false, quantity: 1, totalCents: 2900 })),
  shippingCents: 0, taxCents: 0, totalCents: 8300,
  customer: { name: "Test Person", email: "Test@Example.com", address: { line1, city: "Phoenix", state: "AZ", postalCode: "85001", country: "US" } },
});

// A stand-in for Printful and the email service.
let server: Server;
const calls: { method: string; url: string; body: string }[] = [];
let printfulDown = false, made: Record<string, { id: number; status: string; shipments: object[] }> = {}, mailStatus = 200;
before(async () => {
  server = createServer((req, res) => {
    let body = "";
    req.on("data", (c) => (body += c)).on("end", () => {
      calls.push({ method: req.method!, url: req.url!, body });
      const send = (code: number, result: unknown) => { res.writeHead(code, { "Content-Type": "application/json" }); res.end(JSON.stringify({ result })); };
      if (req.url === "/emails") return send(mailStatus, {});
      if (printfulDown) return send(503, {});
      const byRef = req.url!.match(/^\/orders\/@(.+)$/);
      if (byRef) return made[byRef[1]] ? send(200, made[byRef[1]]) : send(404, {});
      const confirm = req.url!.match(/^\/orders\/(\d+)\/confirm$/);
      const byId = Object.values(made).find((o) => String(o.id) === (confirm?.[1] ?? req.url!.split("/")[2]));
      if (confirm) { byId!.status = "pending"; return send(200, byId); }
      if (req.method === "POST") { const b = JSON.parse(body); return send(200, (made[b.external_id] = { id: 1000 + Object.keys(made).length, status: "draft", shipments: [] })); }
      send(byId ? 200 : 404, byId ?? {});
    });
  });
  await new Promise<void>((r) => server.listen(0, "127.0.0.1", r));
  const url = `http://127.0.0.1:${(server.address() as { port: number }).port}`;
  process.env.PRINTFUL_URL = process.env.RESEND_URL = url;
});
after(() => server.close());
beforeEach(() => {
  for (const t of ["requests", "shipments", "orders", "emails", "waitlist", "setup"]) run(`DELETE FROM ${t}`);
  for (const k of ["PRINTFUL_API_KEY", "AUTO_SEND_ORDERS", "SUPPLIER_DAILY_LIMIT", "RESEND_API_KEY", "EMAIL_FROM", "OWNER_EMAIL"]) delete process.env[k];
  calls.length = 0; made = {}; printfulDown = false; mailStatus = 200;
});
const hoodie = { cost: 20, shipCost: 5, supplierRef: "S=11, M=22", sampleApproved: true, live: true };

test("a mixed practice order splits, ships and emails once, even when saved twice", async () => {
  const o = order("practice");
  assert.equal(saveOrder(o), true);
  assert.equal(saveOrder(o), false);
  assert.deepEqual(shipmentsFor(o.id).map((s) => s.supplier).sort(), ["printful", "supliful"]);
  const now = Date.now();
  await runShipments(now);
  await runShipments(now + 10_000);
  await runShipments(now + 20_000);
  assert.ok(shipmentsFor(o.id).every((s) => s.status === "shipped" && s.tracking));
  assert.equal(all("SELECT * FROM emails").length, 3);
  assert.equal(calls.length, 0, "practice orders never reach a real supplier");
});

test("a refused package goes to the problem list; a busy supplier is retried first", async () => {
  const bad = order("practice", ["daily-core-multi"], "Fail Street"), busy = order("practice", ["daily-core-multi"], "Busy Street");
  saveOrder(bad); saveOrder(busy);
  let now = Date.now();
  await runShipments(now);
  assert.equal(shipmentsFor(bad.id)[0].status, "problem");
  assert.equal(shipmentsFor(busy.id)[0].status, "queued");
  for (let i = 0; i < 6; i++) await runShipments((now += 86_400_000));
  assert.equal(shipmentsFor(busy.id)[0].status, "problem");
  assert.equal(shipmentsFor(busy.id)[0].attempts, 4);
});

test("live orders wait for the owner unless auto-send and a daily limit are on", async () => {
  process.env.PRINTFUL_API_KEY = "x";
  saveSetup("gen-x-hoodie", { ...hoodie });
  const a = order("live"); saveOrder(a);
  const by = (o: Order, s: string) => shipmentsFor(o.id).find((x) => x.supplier === s)!;
  assert.equal(by(a, "supliful").status, "manual");
  assert.equal(by(a, "printful").status, "approve");
  await runShipments();
  assert.equal(calls.length, 0);
  process.env.AUTO_SEND_ORDERS = "1";
  const b = order("live", ["gen-x-hoodie"]); saveOrder(b);
  assert.equal(by(b, "printful").status, "approve", "no limit set means no auto-send");
  process.env.SUPPLIER_DAILY_LIMIT = "40";
  const c = order("live", ["gen-x-hoodie"]), d = order("live", ["gen-x-hoodie"]); saveOrder(c); saveOrder(d);
  assert.equal(by(c, "printful").status, "queued");
  assert.equal(by(d, "printful").status, "approve", "the second would go over $40");
  assert.equal(release(by(a, "printful").id), 1);
});

test("Printful: orders once, confirms, then finds tracking", async () => {
  process.env.PRINTFUL_API_KEY = "x";
  saveSetup("gen-x-hoodie", { ...hoodie });
  const o = order("live", ["gen-x-hoodie"]); saveOrder(o);
  release(shipmentsFor(o.id)[0].id);
  let now = Date.now();
  printfulDown = true;
  await runShipments(now);
  assert.equal(shipmentsFor(o.id)[0].status, "queued");
  printfulDown = false;
  await runShipments((now += 600_000));
  assert.equal(shipmentsFor(o.id)[0].status, "sent");
  const sent = calls.filter((c) => c.method === "POST" && c.url === "/orders");
  assert.equal(sent.length, 1);
  assert.deepEqual(JSON.parse(sent[0].body).items, [{ sync_variant_id: 22, quantity: 1 }]);
  assert.ok(JSON.parse(sent[0].body).external_id.length <= 32);
  assert.equal(Object.values(made)[0].status, "pending");
  // Lost answer: same package queued again must not create a second order.
  run("UPDATE shipments SET status='queued', supplier_order_id=NULL, next_at=0");
  await runShipments((now += 600_000));
  assert.equal(calls.filter((c) => c.method === "POST" && c.url === "/orders").length, 1);
  Object.values(made)[0].shipments = [{ carrier: "USPS", tracking_number: "94", tracking_url: "https://usps.example/94" }];
  await runShipments((now += 3_600_000));
  assert.equal(shipmentsFor(o.id)[0].tracking, "94");
  assert.throws(() => variant("S=1", "M"));
});

test("an order can be stopped only before anything goes out", async () => {
  const o = order("live", ["daily-core-multi"]); saveOrder(o);
  assert.equal(canStop(o.id), true);
  markShipped(shipmentsFor(o.id)[0], { carrier: "USPS", tracking: "1", url: "javascript:alert(1)" });
  assert.equal(canStop(o.id), false);
  assert.equal(shipmentsFor(o.id)[0].tracking_url, null);
});

test("finding an order needs the right number and email", () => {
  const o = order("practice"); saveOrder(o);
  assert.ok(findOrder(`#${o.id.slice(-8)}`, " TEST@example.com "));
  assert.equal(findOrder(o.id.slice(-8), "other@example.com"), null);
});

test("a product can't go live with anything missing, and its price comes from the owner area", () => {
  saveSetup("gen-x-hoodie", { ...hoodie, sampleApproved: false });
  assert.match(notOnSale(getProduct("gen-x-hoodie", catalog())!, false)!, /Not on sale/);
  saveSetup("gen-x-hoodie", { ...hoodie, price: 60 });
  const p = getProduct("gen-x-hoodie", catalog())!;
  assert.equal(notOnSale(p, false), null);
  assert.equal("cost" in p, false, "costs never reach the browser");
  assert.ok(Math.abs(margins(p, hoodie).once! - (60 - 25 - 1.74 - 0.3) / 60) < 1e-9);
  assert.equal(pricedCart([{ handle: "gen-x-hoodie", size: "M", quantity: 1, subscription: false, price: 1 }]).total, 60);
  saveSetup("daily-core-multi", { ...hoodie, supplierRef: "1" });
  assert.match(notOnSale(getProduct("daily-core-multi", catalog())!, false)!, /Supplement Facts/);
});

test("program prices match the roadmap's example", () => {
  const box = [{ price: 29 }, { price: 49 }];
  assert.equal(quote(box, 6, "once").total, 46800);
  assert.equal(quote(box, 6, "monthly").total, 37440);
  assert.equal(quote(box, 6, "prepaid").total, 35100);
  assert.equal(quote([{ price: 29 }], 3, "monthly").total, (2320 + 695) * 3);
  assert.equal(quote([], 6, "monthly").total, 0);
  assert.equal(dates(new Date("2027-01-01"), 6).length, 6);
});

test("switch offer: one of ours at 30% off per brand, never on monthly, never below zero lines", () => {
  const line = (handle: string, quantity = 1, subscription = false) => ({ handle, quantity, subscription });
  assert.equal(pricedCart([line("gen-x-5-htp")]).total, 25.95);
  const c = pricedCart([line("now-5-htp"), line("gen-x-5-htp", 2)]);
  assert.equal(c.subtotal, 42.29);
  assert.equal(pricedCart([line("now-5-htp"), line("gen-x-5-htp", 1, true)]).subtotal, 25.19);
  assert.equal(pricedCart([line("now-omega-3"), line("nordic-ultimate-omega"), line("gen-x-omega-3")]).detailed[2].off, 6.6, "two brands, still one discount");
});

test("every product on the shelf is complete, and brands need written approval", () => {
  assert.equal(new Set(PRODUCTS.map((p) => p.handle)).size, PRODUCTS.length);
  for (const p of PRODUCTS) {
    assert.ok(p.price > 0 && p.goals.length && p.tagline, p.handle);
    if (p.match) assert.ok(getProduct(p.match) && !getProduct(p.match)!.brand, p.handle);
    if (/5-htp/.test(p.handle)) assert.match(p.caution!, /antidepressants/);
  }
  const now = getProduct("now-5-htp")!;
  const full = { cost: 5, shipCost: 2, supplierRef: "1", sampleApproved: true, facts: "x", otherIngredients: "x", warnings: "x" };
  assert.deepEqual(missing(now, full), ["the brand's written approval"]);
  assert.deepEqual(missing(now, { ...full, brandApproved: true }), []);
  assert.equal(canSubscribe(now), false);
});

test("waitlist: confirm, leave erases, unconfirmed expire", async () => {
  join("A@b.com", "fitness"); join("a@b.com", "fitness");
  assert.equal(all("SELECT * FROM emails").length, 1);
  const { token } = one<{ token: string }>("SELECT token FROM waitlist")!;
  confirmToken(token);
  await tick(Date.now() + 8 * 86_400_000);
  assert.equal(findToken(token)!.confirmed, 1);
  leave(token);
  assert.equal(all("SELECT * FROM waitlist").length, 0);
  join("c@d.com", "program");
  await tick(Date.now() + 8 * 86_400_000);
  assert.equal(all("SELECT * FROM waitlist").length, 0);
});

test("emails: real ones send once, practice ones never leave", async () => {
  process.env.RESEND_API_KEY = "k"; process.env.EMAIL_FROM = "Gen X <a@b.com>";
  saveOrder(order("practice"));
  saveOrder(order("live", ["daily-core-multi"]));
  mailStatus = 500;
  await sendQueuedEmails();
  mailStatus = 200;
  await sendQueuedEmails(Date.now() + 600_000);
  await sendQueuedEmails(Date.now() + 9_000_000);
  const mails = calls.filter((c) => c.url === "/emails");
  assert.equal(mails.length, 2);
  assert.match(JSON.parse(mails[1].body).subject, /We got your order/);
});

test("owner sign-in: official code test value, one use per code, real sales need a code", () => {
  const secret = "GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ";
  assert.equal(totp(secret, Math.floor(59 / 30)), "287082");
  process.env.ADMIN_PASSWORD = "a-long-password"; process.env.ADMIN_TOTP_SECRET = secret;
  const now = 1_800_000_000_000, code = totp(secret, Math.floor(now / 30_000));
  assert.equal(checkLogin("wrong", code, now), false);
  assert.equal(checkLogin("a-long-password", "000000", now), false);
  assert.equal(checkLogin("a-long-password", code, now), true);
  assert.equal(checkLogin("a-long-password", code, now), false);
  delete process.env.ADMIN_TOTP_SECRET;
  process.env.STRIPE_SECRET_KEY = "sk_live_x"; process.env.STRIPE_WEBHOOK_SECRET = "w";
  assert.equal(checkLogin("a-long-password", "", now), false);
  delete process.env.STRIPE_SECRET_KEY; delete process.env.STRIPE_WEBHOOK_SECRET;
});
