import { NextResponse } from "next/server";
import { insertQuote } from "@/lib/db";
import { fetchRandomQuote } from "@/lib/quotes";

export const runtime = "nodejs";

export async function GET() {
  try {
    const quote = await fetchRandomQuote();
    const savedQuote = insertQuote(quote);

    const minimal = {
      id: savedQuote.id,
      content: savedQuote.content,
      author: savedQuote.author,
      createdAt: savedQuote.createdAt,
    };

    return NextResponse.json({ quote: minimal });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to fetch a new quote";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}