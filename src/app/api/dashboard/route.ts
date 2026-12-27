import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;

    const [levelTotalsRaw, progressRows, recentSessions] = await Promise.all([
      prisma.kanji.groupBy({
        by: ["jlptLevel"],
        _count: { _all: true },
      }),
      prisma.userKanjiProgress.findMany({
        where: { userId },
        include: {
          kanji: { select: { character: true, jlptLevel: true } },
        },
        orderBy: { updatedAt: "desc" },
      }),
      prisma.studySession.findMany({
        where: { userId },
        orderBy: { startedAt: "desc" },
        take: 15,
      }),
    ]);

    const levelTotals = new Map<number, number>();
    for (const row of levelTotalsRaw) {
      levelTotals.set(row.jlptLevel, row._count._all);
    }

    const masteredByLevel = new Map<number, number>();
    const learningByLevel = new Map<number, number>();

    let totalMastered = 0;
    let totalLearning = 0;

    for (const row of progressRows) {
      const lvl = row.kanji.jlptLevel;
      if (row.status === "mastered") {
        totalMastered += 1;
        masteredByLevel.set(lvl, (masteredByLevel.get(lvl) ?? 0) + 1);
      } else if (row.status === "learning") {
        totalLearning += 1;
        learningByLevel.set(lvl, (learningByLevel.get(lvl) ?? 0) + 1);
      }
    }

    const levels = [5, 4, 3, 2, 1].map((level) => {
      const total = levelTotals.get(level) ?? 0;
      const mastered = masteredByLevel.get(level) ?? 0;
      const learning = learningByLevel.get(level) ?? 0;
      return {
        level,
        total,
        mastered,
        learning,
        notMastered: total - mastered,
        percentage: total > 0 ? (mastered / total) * 100 : 0,
      };
    });

    const totalKanji = levels.reduce((acc, l) => acc + l.total, 0);

    return NextResponse.json({
      totalKanji,
      totalMastered,
      totalLearning,
      totalNotMastered: totalKanji - totalMastered,
      overallPercentage: totalKanji > 0 ? (totalMastered / totalKanji) * 100 : 0,
      levels,
      recentSessions: recentSessions.map((s) => ({
        id: s.id,
        jlptLevel: s.jlptLevel,
        mode: s.mode,
        totalCards: s.totalCards,
        knownCount: s.knownCount,
        unknownCount: s.unknownCount,
        startedAt: s.startedAt.toISOString(),
        completedAt: s.completedAt ? s.completedAt.toISOString() : null,
      })),
    });
  } catch (err) {
    console.error("GET /api/dashboard error:", err);
    return NextResponse.json(
      { error: "Failed to load dashboard data." },
      { status: 500 }
    );
  }
}
