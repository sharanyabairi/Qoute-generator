import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";
import type { QuoteRecord } from "@/lib/quotes";

const dataDir = path.join(process.cwd(), ".data");
const dbPath = path.join(dataDir, "quotes.db");

let database: Database.Database | null = null;

function getDatabase() {
  if (!database) {
    fs.mkdirSync(dataDir, { recursive: true });
    database = new Database(dbPath);
    database.pragma("journal_mode = WAL");
    database.exec(`
      CREATE TABLE IF NOT EXISTS quotes (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        content TEXT NOT NULL,
        author TEXT NOT NULL,
        source TEXT NOT NULL,
        external_id TEXT NOT NULL,
        created_at TEXT NOT NULL DEFAULT (datetime('now'))
      )
    `);
  }

  return database;
}

export function insertQuote(quote: Omit<QuoteRecord, "id" | "createdAt">) {
  const db = getDatabase();
  const statement = db.prepare(
    "INSERT INTO quotes (content, author, source, external_id) VALUES (?, ?, ?, ?)"
  );
  const result = statement.run(quote.content, quote.author, quote.source, quote.externalId);
  return getQuoteById(Number(result.lastInsertRowid));
}

export function getQuoteById(id: number): QuoteRecord | null {
  const db = getDatabase();
  const row = db
    .prepare(
      `SELECT id, content, author, source, external_id as externalId, created_at as createdAt
       FROM quotes
       WHERE id = ?`
    )
    .get(id) as any | undefined;

  if (!row) return null;

  const raw = String(row.createdAt ?? "");
  const iso = new Date(raw.replace(" ", "T") + "Z").toISOString();

  return {
    id: row.id,
    content: row.content,
    author: row.author,
    source: row.source,
    externalId: row.externalId,
    createdAt: iso,
  } as QuoteRecord;
}

export function getRecentQuotes(limit = 20): QuoteRecord[] {
  const db = getDatabase();
  const rows = db
    .prepare(
      `SELECT id, content, author, source, external_id as externalId, created_at as createdAt
       FROM quotes
       ORDER BY id DESC
       LIMIT ?`
    )
    .all(limit) as any[];

  return rows.map((row) => {
    const raw = String(row.createdAt ?? "");
    const iso = new Date(raw.replace(" ", "T") + "Z").toISOString();
    return {
      id: row.id,
      content: row.content,
      author: row.author,
      source: row.source,
      externalId: row.externalId,
      createdAt: iso,
    } as QuoteRecord;
  });
}

export function getQuoteCount() {
  const db = getDatabase();
  const row = db.prepare("SELECT COUNT(*) as total FROM quotes").get() as { total: number };
  return row.total;
}

export function deleteQuoteById(id: number) {
  const db = getDatabase();
  const stmt = db.prepare("DELETE FROM quotes WHERE id = ?");
  const result = stmt.run(id);
  return result.changes > 0;
}