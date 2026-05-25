"use client";

import { useState, useTransition } from "react";
import type { QuoteRecord } from "@/lib/quotes";

type Props = {
  initialHistory: QuoteRecord[];
};

export function QuoteGenerator({ initialHistory }: Props) {
  const [history, setHistory] = useState<QuoteRecord[]>(initialHistory);
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<number | null>(null);

  const activeQuote = history[0] ?? null;
  const quoteCount = history.length;

  async function handleFetchQuote() {
    setError(null);
    const response = await fetch("/api/quotes", {
      method: "GET",
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    const payload = (await response.json()) as
      | { quote: QuoteRecord }
      | { error: string };

    if (!response.ok) {
      throw new Error("error" in payload ? payload.error : "Unable to fetch quote");
    }

    if ("quote" in payload) {
      startTransition(() => {
        setHistory((current) => [payload.quote, ...current].slice(0, 20));
      });
    }
  }

  return (
    <main className="shell">
      <header className="topbar centered intro">
        <span className="eyebrow">Quote Desk</span>
        <h1>Quote Generator</h1>
        <p>Curated quotes. Local history. Quick delete.</p>
      </header>

      <section className="dashboard-grid">
        <section className="quote-panel panel-surface" aria-live="polite">
          <div className="panel-header">
            <span className="saved-pill">{quoteCount} saved</span>
          </div>

          <blockquote className="quote-mark">
            {activeQuote ? activeQuote.content : "Fetch your first quote to begin the history."}
          </blockquote>

          <div className="quote-footer">
            <div>
              <span className="author-label">Author</span>
              <p className="author-name">{activeQuote ? activeQuote.author : "No author yet"}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                startTransition(() => {
                  handleFetchQuote().catch((err: unknown) => {
                    const message = err instanceof Error ? err.message : "Unable to fetch a new quote";
                    setError(message);
                  });
                });
              }}
              disabled={isPending}
            >
              {isPending ? "Fetching..." : "Fetch quote"}
            </button>
          </div>

          {error ? <p className="error-message">{error}</p> : null}
        </section>
      </section>

      <section className="history-section">
        <div className="section-heading">
          <div>
            <p className="section-label">History</p>
            <h2>Saved quotes</h2>
          </div>
          <p>Newest entries stay available after refresh.</p>
        </div>

        <div className="history-list" role="list">
          {history.length === 0 ? (
            <article className="history-empty panel-surface">
              <p>No history yet. Fetch a quote to create the first entry.</p>
            </article>
          ) : (
            history.map((quote) => (
              <article key={quote.id} className="history-item panel-surface" role="listitem">
                <p className="history-quote">{quote.content}</p>
                <div className="history-meta">
                  <span>{quote.author}</span>
                  <time dateTime={quote.createdAt} title={quote.createdAt}>
                    {`${new Date(quote.createdAt).toLocaleDateString("en-US", {
                      month: "numeric",
                      day: "numeric",
                    })} ${new Date(quote.createdAt).toLocaleTimeString("en-US", {
                      hour: "2-digit",
                      minute: "2-digit",
                      hour12: false,
                    })}`}
                  </time>
                  <button
                    className="history-delete-button"
                    type="button"
                    aria-label={`Delete quote ${quote.id}`}
                    onClick={async () => {
                      setError(null);
                      setDeletingId(quote.id);
                      try {
                        const res = await fetch(`/api/quotes/${quote.id}`, {
                          method: 'DELETE',
                          headers: { Accept: 'application/json' },
                          cache: 'no-store',
                        });
                        const body = await res.json().catch(() => ({}));
                        if (!res.ok) throw new Error(body?.error || 'Delete failed');
                        startTransition(() => {
                          setHistory((cur) => cur.filter((q) => q.id !== quote.id));
                        });
                      } catch (err) {
                        const message = err instanceof Error ? err.message : 'Unable to delete quote';
                        setError(message);
                      } finally {
                        setDeletingId(null);
                      }
                    }}
                    disabled={deletingId === quote.id}
                  >
                    {deletingId === quote.id ? 'Deleting...' : 'Delete'}
                  </button>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </main>
  );
}