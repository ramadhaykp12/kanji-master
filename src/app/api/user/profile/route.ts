import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { updateProfileSchema } from "@/lib/validators";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        language: true,
        defaultMode: true,
        defaultSessionSize: true,
        createdAt: true,
      },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found." }, { status: 404 });
    }

    return NextResponse.json({ user });
  } catch (err) {
    console.error("GET /api/user/profile error:", err);
    return NextResponse.json(
      { error: "Failed to fetch profile." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const parsed = updateProfileSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid profile data.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    if (parsed.data.email) {
      const email = parsed.data.email.trim().toLowerCase();
      const conflict = await prisma.user.findFirst({
        where: { email, NOT: { id: session.user.id } },
        select: { id: true },
      });
      if (conflict) {
        return NextResponse.json(
          { error: "Email is already used by another account." },
          { status: 409 }
        );
      }
    }

    const updated = await prisma.user.update({
      where: { id: session.user.id },
      data: {
        ...(parsed.data.name ? { name: parsed.data.name } : {}),
        ...(parsed.data.email ? { email: parsed.data.email.trim().toLowerCase() } : {}),
        ...(parsed.data.language ? { language: parsed.data.language } : {}),
        ...(parsed.data.defaultMode ? { defaultMode: parsed.data.defaultMode } : {}),
        ...(parsed.data.defaultSessionSize !== undefined
          ? { defaultSessionSize: parsed.data.defaultSessionSize }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        language: true,
        defaultMode: true,
        defaultSessionSize: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("PATCH /api/user/profile error:", err);
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}
