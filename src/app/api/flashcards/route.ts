import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const levelParam = searchParams.get("level") ?? "5";
    const mode = searchParams.get("mode") ?? "random";
    const limitParam = Number(searchParams.get("limit") ?? "0");

    const jlptLevel = Number(levelParam);
    if (!Number.isInteger(jlptLevel) || jlptLevel < 1 || jlptLevel > 5) {
      return NextResponse.json({ error: "Invalid JLPT level." }, { status: 400 });
    }

    const session = await auth();
    const userId = session?.user?.id;

    const kanjis = await prisma.kanji.findMany({
      where: { jlptLevel },
      orderBy: { character: "asc" },
      select: {
        character: true,
        jlptLevel: true,
        meanings: true,
        onyomi: true,
        kunyomi: true,
        strokeCount: true,
        schoolGrade: true,
        unicode: true,
        progress: userId
          ? {
              where: { userId },
              select: { status: true, masteredAt: true, updatedAt: true },
            }
          : false,
      },
    });

    let eligible = kanjis.map((k) => {
      const userProgress = Array.isArray(k.progress) ? k.progress[0] : undefined;
      return {
        character: k.character,
        jlptLevel: k.jlptLevel,
        meanings: Array.isArray(k.meanings) ? k.meanings : [],
        onyomi: Array.isArray(k.onyomi) ? k.onyomi : [],
        kunyomi: Array.isArray(k.kunyomi) ? k.kunyomi : [],
        strokeCount: k.strokeCount,
        schoolGrade: k.schoolGrade,
        unicode: k.unicode,
        status: userProgress?.status ?? "new",
      };
    });

    if (mode === "review") {
      eligible = eligible.filter((k) => k.status !== "mastered");
    }

    if (mode !== "sequential") {
      eligible = shuffle(eligible);
    }

    const cards =
      Number.isInteger(limitParam) && limitParam > 0
        ? eligible.slice(0, limitParam)
        : eligible;

    return NextResponse.json({
      jlptLevel,
      mode,
      totalEligible: eligible.length,
      cards,
    });
  } catch (err) {
    console.error("GET /api/flashcards error:", err);
    return NextResponse.json(
      { error: "Failed to load flashcards." },
      { status: 500 }
    );
  }
}
