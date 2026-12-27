import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const kanjiCount = await prisma.kanji.count();
    return NextResponse.json({ status: "ok", database: "connected", kanjiCount });
  } catch (err) {
    console.error("Health check error:", err);
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 500 }
    );
  }
}
