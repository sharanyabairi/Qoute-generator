import { NextResponse } from "next/server";
import { deleteQuoteById, getQuoteById } from "@/lib/db";

export const runtime = "nodejs";

export async function DELETE(req: Request, { params }: { params: any }) {
  const p = await params;
  const id = Number(p.id);
  if (Number.isNaN(id)) {
    return NextResponse.json({ error: "Invalid id" }, { status: 400 });
  }

  const existing = getQuoteById(id);
  if (!existing) {
    return NextResponse.json({ success: true, alreadyDeleted: true });
  }
  const ok = deleteQuoteById(id);
  if (!ok) {
    return NextResponse.json({ error: "Unable to delete" }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
