import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = session.user.id;
    await prisma.$transaction([
      prisma.userKanjiProgress.deleteMany({ where: { userId } }),
      prisma.studySession.deleteMany({ where: { userId } }),
    ]);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("POST /api/progress/reset error:", err);
    return NextResponse.json(
      { error: "Failed to reset learning progress." },
      { status: 500 }
    );
  }
}
