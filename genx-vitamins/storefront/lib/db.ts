import { mkdirSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

/** One private file holds orders, packages, emails and the waitlist. Back it up. */
const SCHEMA = `
CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, created_at TEXT NOT NULL, email TEXT NOT NULL,
  total_cents INTEGER NOT NULL, status TEXT NOT NULL DEFAULT 'open', data TEXT NOT NULL);
CREATE INDEX IF NOT EXISTS orders_email ON orders(email);
CREATE TABLE IF NOT EXISTS shipments (
  id INTEGER PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), supplier TEXT NOT NULL,
  items TEXT NOT NULL, cost_cents INTEGER, status TEXT NOT NULL, supplier_order_id TEXT, carrier TEXT, tracking TEXT, tracking_url TEXT,
  note TEXT, attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL DEFAULT 0, sent_at INTEGER,
  UNIQUE(order_id, supplier));
CREATE TABLE IF NOT EXISTS emails (
  id INTEGER PRIMARY KEY, dedupe TEXT NOT NULL UNIQUE, recipient TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL,
  leave_url TEXT, status TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, next_at INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS waitlist (
  email TEXT NOT NULL, list TEXT NOT NULL, token TEXT NOT NULL UNIQUE, confirmed INTEGER NOT NULL DEFAULT 0, created_at INTEGER NOT NULL,
  PRIMARY KEY (email, list));
CREATE TABLE IF NOT EXISTS messages (
  id INTEGER PRIMARY KEY, name TEXT NOT NULL, email TEXT NOT NULL, topic TEXT NOT NULL, body TEXT NOT NULL, created_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS requests (
  id INTEGER PRIMARY KEY, order_id TEXT NOT NULL REFERENCES orders(id), kind TEXT NOT NULL, note TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open', created_at INTEGER NOT NULL);
CREATE UNIQUE INDEX IF NOT EXISTS one_open_request ON requests(order_id) WHERE status = 'open';
CREATE TABLE IF NOT EXISTS setup (handle TEXT PRIMARY KEY, data TEXT NOT NULL);
`;

const g = globalThis as unknown as { __genxDb?: DatabaseSync };

export function db(): DatabaseSync {
  if (!g.__genxDb) {
    const dir = path.resolve(process.env.DATA_DIR || "./data");
    mkdirSync(dir, { recursive: true, mode: 0o700 });
    const d = new DatabaseSync(path.join(dir, "genx.db"));
    d.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON; PRAGMA busy_timeout = 5000;");
    d.exec(SCHEMA);
    g.__genxDb = d;
  }
  return g.__genxDb;
}

/** All of it saves, or none of it does. */
export function inOneStep<T>(work: () => T): T {
  const d = db();
  d.exec("BEGIN IMMEDIATE");
  try {
    const out = work();
    d.exec("COMMIT");
    return out;
  } catch (e) {
    d.exec("ROLLBACK");
    throw e;
  }
}

type Value = string | number | null;
export const all = <T>(sql: string, ...v: Value[]) => db().prepare(sql).all(...v) as T[];
export const one = <T>(sql: string, ...v: Value[]) => db().prepare(sql).get(...v) as T | undefined;
/** Returns how many rows changed. */
export const run = (sql: string, ...v: Value[]) => Number(db().prepare(sql).run(...v).changes);
