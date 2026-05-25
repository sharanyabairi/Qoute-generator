import { NextResponse } from "next/server";
import { getRecentQuotes } from "@/lib/db";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const limit = Number(searchParams.get("limit") ?? "20");
  const safeLimit = Number.isFinite(limit) && limit > 0 ? Math.min(limit, 50) : 20;

  return NextResponse.json({ history: getRecentQuotes(safeLimit) });
}