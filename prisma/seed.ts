import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import fs from "node:fs";
import path from "node:path";

const prisma = new PrismaClient();

interface StaticKanjiDetail {
  character: string;
  meanings: string[];
  onyomi: string[];
  kunyomi: string[];
  strokeCount: number | null;
  jlptLevel: number | null;
  schoolGrade: number | null;
  unicode: string | null;
}

async function main() {
  console.log("Seeding Kanji Master database...");

  const listsPath = path.join(process.cwd(), "src", "data", "jlpt-lists.json");
  const n5Path = path.join(process.cwd(), "src", "data", "n5-details.json");

  const lists = JSON.parse(fs.readFileSync(listsPath, "utf8")) as Record<string, string[]>;
  const n5Details = JSON.parse(fs.readFileSync(n5Path, "utf8")) as Record<string, StaticKanjiDetail>;

  const now = new Date();
  const records: Array<{
    character: string;
    jlptLevel: number;
    meanings: string[];
    onyomi: string[];
    kunyomi: string[];
    strokeCount: number | null;
    schoolGrade: number | null;
    unicode: string | null;
    sourceUpdatedAt: Date | null;
  }> = [];

  for (const level of [5, 4, 3, 2, 1]) {
    const chars = lists[String(level)] ?? [];
    for (const ch of chars) {
      const detail = n5Details[ch];
      records.push({
        character: ch,
        jlptLevel: level,
        meanings: detail?.meanings ?? [],
        onyomi: detail?.onyomi ?? [],
        kunyomi: detail?.kunyomi ?? [],
        strokeCount: detail?.strokeCount ?? null,
        schoolGrade: detail?.schoolGrade ?? null,
        unicode: detail?.unicode ?? null,
        sourceUpdatedAt: detail ? now : null,
      });
    }
  }

  // Upsert / createMany skipping existing characters so progress relations are preserved
  const inserted = await prisma.kanji.createMany({
    data: records,
    skipDuplicates: true,
  });
  console.log(`Inserted ${inserted.count} new kanji records (total source: ${records.length}).`);

  // Ensure N5 details are populated even if rows already existed
  let enriched = 0;
  for (const detail of Object.values(n5Details)) {
    const existing = await prisma.kanji.findUnique({
      where: { character: detail.character },
      select: { id: true, sourceUpdatedAt: true },
    });
    if (existing && !existing.sourceUpdatedAt) {
      await prisma.kanji.update({
        where: { id: existing.id },
        data: {
          meanings: detail.meanings,
          onyomi: detail.onyomi,
          kunyomi: detail.kunyomi,
          strokeCount: detail.strokeCount,
          schoolGrade: detail.schoolGrade,
          unicode: detail.unicode,
          sourceUpdatedAt: now,
        },
      });
      enriched += 1;
    }
  }
  if (enriched > 0) {
    console.log(`Enriched ${enriched} existing N5 kanji records with metadata.`);
  }

  // Seed a demo learner account for easy local testing (idempotent)
  const demoEmail = "demo@kanjimaster.app";
  const demoPasswordHash = await bcrypt.hash("kanji123", 10);

  const demoUser = await prisma.user.upsert({
    where: { email: demoEmail },
    update: {},
    create: {
      name: "Kenji Learner",
      email: demoEmail,
      password: demoPasswordHash,
      language: "en",
      defaultMode: "random",
      defaultSessionSize: 20,
    },
  });

  // Seed modest starter progress only if demo user has zero progress rows
  const existingProgressCount = await prisma.userKanjiProgress.count({
    where: { userId: demoUser.id },
  });

  if (existingProgressCount === 0) {
    const n5Chars = (lists["5"] ?? []).slice(0, 18);
    const n4Chars = (lists["4"] ?? []).slice(0, 8);
    const dbKanjis = await prisma.kanji.findMany({
      where: { character: { in: [...n5Chars, ...n4Chars] } },
      select: { id: true, character: true },
    });
    const byChar = new Map(dbKanjis.map((k) => [k.character, k.id]));

    const progressData = [
      ...n5Chars.slice(0, 12).map((ch, idx) => ({
        userId: demoUser.id,
        kanjiId: byChar.get(ch)!,
        status: "mastered",
        masteredAt: new Date(now.getTime() - (idx * 2 + 1) * 3600_000),
      })),
      ...n5Chars.slice(12, 18).map((ch) => ({
        userId: demoUser.id,
        kanjiId: byChar.get(ch)!,
        status: "learning",
        masteredAt: null,
      })),
      ...n4Chars.slice(0, 5).map((ch, idx) => ({
        userId: demoUser.id,
        kanjiId: byChar.get(ch)!,
        status: "mastered",
        masteredAt: new Date(now.getTime() - (idx + 24) * 3600_000),
      })),
      ...n4Chars.slice(5, 8).map((ch) => ({
        userId: demoUser.id,
        kanjiId: byChar.get(ch)!,
        status: "learning",
        masteredAt: null,
      })),
    ].filter((r) => Boolean(r.kanjiId));

    await prisma.userKanjiProgress.createMany({
      data: progressData,
      skipDuplicates: true,
    });

    await prisma.studySession.createMany({
      data: [
        {
          userId: demoUser.id,
          jlptLevel: 5,
          mode: "random",
          totalCards: 15,
          knownCount: 12,
          unknownCount: 3,
          startedAt: new Date(now.getTime() - 3 * 3600_000),
          completedAt: new Date(now.getTime() - 2.8 * 3600_000),
        },
        {
          userId: demoUser.id,
          jlptLevel: 4,
          mode: "sequential",
          totalCards: 8,
          knownCount: 5,
          unknownCount: 3,
          startedAt: new Date(now.getTime() - 26 * 3600_000),
          completedAt: new Date(now.getTime() - 25.7 * 3600_000),
        },
      ],
    });
    console.log(`Seeded demo account (${demoEmail} / kanji123) with starter progress.`);
  } else {
    console.log(`Demo account (${demoEmail}) already has ${existingProgressCount} progress rows.`);
  }

  console.log("Seed complete.");
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
