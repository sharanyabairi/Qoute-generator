export type QuoteRecord = {
  id: number;
  content: string;
  author: string;
  source: string;
  externalId: string;
  createdAt: string;
};

export type ExternalQuote = {
  id?: number;
  quote: string;
  author: string;
};

export function normalizeQuote(quote: ExternalQuote): Omit<QuoteRecord, "id" | "createdAt"> {
  return {
    content: quote.quote.trim(),
    author: quote.author.trim() || "Unknown",
    source: "dummyjson.com",
    externalId: quote.id ? String(quote.id) : `${quote.quote.trim()}-${quote.author.trim() || "unknown"}`,
  };
}

export async function fetchRandomQuote(): Promise<Omit<QuoteRecord, "id" | "createdAt">> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const response = await fetch("https://dummyjson.com/quotes/random", {
      signal: controller.signal,
      headers: { Accept: "application/json" },
      cache: "no-store",
    });

    if (!response.ok) {
      throw new Error(`Quote API returned ${response.status}`);
    }

    const data = (await response.json()) as ExternalQuote;
    if (!data.quote || !data.author) {
      throw new Error("Quote API response was incomplete");
    }

    return normalizeQuote(data);
  } finally {
    clearTimeout(timeout);
  }
}