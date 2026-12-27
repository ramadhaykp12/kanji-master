import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const levelParam = searchParams.get("level");
    const q = searchParams.get("q")?.trim();

    let jlptLevel: number | undefined;
    if (levelParam) {
      const parsed = Number(levelParam);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        return NextResponse.json(
          { error: "Invalid JLPT level. Must be between 1 and 5." },
          { status: 400 }
        );
      }
      jlptLevel = parsed;
    }

    const kanjis = await prisma.kanji.findMany({
      where: {
        ...(jlptLevel ? { jlptLevel } : {}),
        ...(q ? { character: { contains: q } } : {}),
      },
      orderBy: [{ jlptLevel: "desc" }, { character: "asc" }],
      select: {
        id: true,
        character: true,
        jlptLevel: true,
        meanings: true,
        onyomi: true,
        kunyomi: true,
        strokeCount: true,
        schoolGrade: true,
        unicode: true,
        sourceUpdatedAt: true,
      },
    });

    return NextResponse.json({
      count: kanjis.length,
      items: kanjis,
    });
  } catch (err) {
    console.error("GET /api/kanji error:", err);
    return NextResponse.json(
      { error: "Failed to load kanji list." },
      { status: 500 }
    );
  }
}
