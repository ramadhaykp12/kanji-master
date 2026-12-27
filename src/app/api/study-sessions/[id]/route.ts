import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateStudySessionSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await context.params;
    const body = await request.json();
    const parsed = updateStudySessionSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid update payload.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    // Enforce ownership
    const existing = await prisma.studySession.findFirst({
      where: { id, userId: session.user.id },
      select: { id: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Study session not found." }, { status: 404 });
    }

    const updated = await prisma.studySession.update({
      where: { id: existing.id },
      data: {
        ...(parsed.data.knownCount !== undefined ? { knownCount: parsed.data.knownCount } : {}),
        ...(parsed.data.unknownCount !== undefined ? { unknownCount: parsed.data.unknownCount } : {}),
        ...(parsed.data.completedAt !== undefined
          ? { completedAt: parsed.data.completedAt ? new Date(parsed.data.completedAt) : null }
          : {}),
      },
    });

    return NextResponse.json({
      session: {
        id: updated.id,
        jlptLevel: updated.jlptLevel,
        mode: updated.mode,
        totalCards: updated.totalCards,
        knownCount: updated.knownCount,
        unknownCount: updated.unknownCount,
        startedAt: updated.startedAt.toISOString(),
        completedAt: updated.completedAt ? updated.completedAt.toISOString() : null,
      },
    });
  } catch (err) {
    console.error("PATCH /api/study-sessions/[id] error:", err);
    return NextResponse.json(
      { error: "Failed to update study session." },
      { status: 500 }
    );
  }
}
