import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProgressSchema } from "@/lib/validators";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ character: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { character: rawChar } = await context.params;
    const character = decodeURIComponent(rawChar);

    const body = await request.json();
    const parsed = updateProgressSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid status value.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    const kanji = await prisma.kanji.findUnique({
      where: { character },
      select: { id: true, character: true, jlptLevel: true },
    });

    if (!kanji) {
      return NextResponse.json({ error: "Kanji not found." }, { status: 404 });
    }

    const { status } = parsed.data;

    if (status === "new") {
      await prisma.userKanjiProgress.deleteMany({
        where: {
          userId: session.user.id,
          kanjiId: kanji.id,
        },
      });

      return NextResponse.json({
        success: true,
        character: kanji.character,
        jlptLevel: kanji.jlptLevel,
        status: "new",
        masteredAt: null,
        updatedAt: new Date().toISOString(),
      });
    }

    const now = new Date();
    const record = await prisma.userKanjiProgress.upsert({
      where: {
        userId_kanjiId: {
          userId: session.user.id,
          kanjiId: kanji.id,
        },
      },
      create: {
        userId: session.user.id,
        kanjiId: kanji.id,
        status,
        masteredAt: status === "mastered" ? now : null,
      },
      update: {
        status,
        masteredAt: status === "mastered" ? now : null,
      },
    });

    return NextResponse.json({
      success: true,
      character: kanji.character,
      jlptLevel: kanji.jlptLevel,
      status: record.status,
      masteredAt: record.masteredAt ? record.masteredAt.toISOString() : null,
      updatedAt: record.updatedAt.toISOString(),
    });
  } catch (err) {
    console.error("PATCH /api/kanji/[character]/progress error:", err);
    return NextResponse.json(
      { error: "Failed to update progress." },
      { status: 500 }
    );
  }
}
