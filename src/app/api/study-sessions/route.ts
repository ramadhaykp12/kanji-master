import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { createStudySessionSchema } from "@/lib/validators";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const sessions = await prisma.studySession.findMany({
      where: { userId: session.user.id },
      orderBy: { startedAt: "desc" },
      take: 30,
    });

    return NextResponse.json({
      sessions: sessions.map((s) => ({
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
    console.error("GET /api/study-sessions error:", err);
    return NextResponse.json(
      { error: "Failed to load study sessions." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = createStudySessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid study session data.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const created = await prisma.studySession.create({
      data: {
        userId: session.user.id,
        jlptLevel: parsed.data.jlptLevel,
        mode: parsed.data.mode,
        totalCards: parsed.data.totalCards,
        knownCount: parsed.data.knownCount ?? 0,
        unknownCount: parsed.data.unknownCount ?? 0,
        startedAt: parsed.data.startedAt ? new Date(parsed.data.startedAt) : new Date(),
        completedAt: parsed.data.completedAt ? new Date(parsed.data.completedAt) : null,
      },
    });

    return NextResponse.json(
      {
        session: {
          id: created.id,
          jlptLevel: created.jlptLevel,
          mode: created.mode,
          totalCards: created.totalCards,
          knownCount: created.knownCount,
          unknownCount: created.unknownCount,
          startedAt: created.startedAt.toISOString(),
          completedAt: created.completedAt ? created.completedAt.toISOString() : null,
        },
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("POST /api/study-sessions error:", err);
    return NextResponse.json(
      { error: "Failed to create study session." },
      { status: 500 }
    );
  }
}
