import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const levelParam = searchParams.get("level");
    let jlptLevel: number | undefined;
    if (levelParam) {
      const parsed = Number(levelParam);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 5) {
        return NextResponse.json({ error: "Invalid JLPT level." }, { status: 400 });
      }
      jlptLevel = parsed;
    }

    const rows = await prisma.userKanjiProgress.findMany({
      where: {
        userId: session.user.id,
        ...(jlptLevel ? { kanji: { jlptLevel } } : {}),
      },
      include: {
        kanji: {
          select: {
            character: true,
            jlptLevel: true,
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    const progressMap: Record<
      string,
      {
        character: string;
        jlptLevel: number;
        status: string;
        masteredAt: string | null;
        updatedAt: string;
      }
    > = {};

    for (const row of rows) {
      progressMap[row.kanji.character] = {
        character: row.kanji.character,
        jlptLevel: row.kanji.jlptLevel,
        status: row.status,
        masteredAt: row.masteredAt ? row.masteredAt.toISOString() : null,
        updatedAt: row.updatedAt.toISOString(),
      };
    }

    return NextResponse.json({ progress: progressMap });
  } catch (err) {
    console.error("GET /api/kanji/progress error:", err);
    return NextResponse.json(
      { error: "Failed to fetch progress." },
      { status: 500 }
    );
  }
}
