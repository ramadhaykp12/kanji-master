import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

interface RawKanjiApiDetail {
  kanji: string;
  meanings?: string[];
  on_readings?: string[];
  kun_readings?: string[];
  stroke_count?: number;
  grade?: number | null;
  jlpt?: number | null;
  unicode?: string | null;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ character: string }> }
) {
  try {
    const { character: rawChar } = await context.params;
    const character = decodeURIComponent(rawChar);

    if (!character || character.length > 4) {
      return NextResponse.json({ error: "Invalid kanji character." }, { status: 400 });
    }

    let record = await prisma.kanji.findUnique({
      where: { character },
    });

    if (!record) {
      return NextResponse.json({ error: "Kanji not found." }, { status: 404 });
    }

    // Lazily hydrate metadata from KanjiAPI.dev and cache it in PostgreSQL
    if (!record.sourceUpdatedAt) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        const res = await fetch(
          `https://kanjiapi.dev/v1/kanji/${encodeURIComponent(character)}`,
          { signal: controller.signal }
        );
        clearTimeout(timeout);

        if (res.ok) {
          const raw = (await res.json()) as RawKanjiApiDetail;
          record = await prisma.kanji.update({
            where: { id: record.id },
            data: {
              meanings: Array.isArray(raw.meanings) ? raw.meanings : [],
              onyomi: Array.isArray(raw.on_readings) ? raw.on_readings : [],
              kunyomi: Array.isArray(raw.kun_readings) ? raw.kun_readings : [],
              strokeCount: typeof raw.stroke_count === "number" ? raw.stroke_count : null,
              schoolGrade: typeof raw.grade === "number" ? raw.grade : null,
              unicode: raw.unicode ?? null,
              sourceUpdatedAt: new Date(),
            },
          });
        }
      } catch (apiErr) {
        console.warn(`KanjiAPI.dev hydration failed for "${character}":`, apiErr);
      }
    }

    return NextResponse.json({
      character: record.character,
      meanings: Array.isArray(record.meanings) ? record.meanings : [],
      onyomi: Array.isArray(record.onyomi) ? record.onyomi : [],
      kunyomi: Array.isArray(record.kunyomi) ? record.kunyomi : [],
      strokeCount: record.strokeCount,
      jlptLevel: record.jlptLevel,
      schoolGrade: record.schoolGrade,
      unicode: record.unicode,
      sourceUpdatedAt: record.sourceUpdatedAt,
    });
  } catch (err) {
    console.error("GET /api/kanji/[character] error:", err);
    return NextResponse.json(
      { error: "Failed to load kanji detail." },
      { status: 500 }
    );
  }
}
