import jlptListsJson from "@/data/jlpt-lists.json";
import n5DetailsJson from "@/data/n5-details.json";
import type { JlptLevel, KanjiDetail, KanjiWordExample } from "@/types/kanji";

const KANJI_API_BASE = "https://kanjiapi.dev/v1";

const STATIC_LISTS = jlptListsJson as Record<string, string[]>;
const STATIC_N5_DETAILS = n5DetailsJson as Record<string, KanjiDetail>;

// Build reverse lookup map: character -> JlptLevel
const CHARACTER_LEVEL_MAP = new Map<string, JlptLevel>();
([5, 4, 3, 2, 1] as JlptLevel[]).forEach((level) => {
  const chars = STATIC_LISTS[String(level)] ?? [];
  chars.forEach((ch) => {
    if (!CHARACTER_LEVEL_MAP.has(ch)) {
      CHARACTER_LEVEL_MAP.set(ch, level);
    }
  });
});

export function getStaticKanjiList(level: JlptLevel): string[] {
  return STATIC_LISTS[String(level)] ?? [];
}

export function getAllLevelCounts(): Record<JlptLevel, number> {
  return {
    5: getStaticKanjiList(5).length,
    4: getStaticKanjiList(4).length,
    3: getStaticKanjiList(3).length,
    2: getStaticKanjiList(2).length,
    1: getStaticKanjiList(1).length,
  };
}

export function getTotalKanjiCount(): number {
  const counts = getAllLevelCounts();
  return counts[5] + counts[4] + counts[3] + counts[2] + counts[1];
}

export function getKanjiLevel(character: string): JlptLevel | null {
  return CHARACTER_LEVEL_MAP.get(character) ?? null;
}

export function getStaticKanjiDetail(character: string): KanjiDetail | null {
  return STATIC_N5_DETAILS[character] ?? null;
}

export function getAllStaticDetails(): Record<string, KanjiDetail> {
  return STATIC_N5_DETAILS;
}

interface RawKanjiResponse {
  kanji: string;
  meanings?: string[];
  on_readings?: string[];
  kun_readings?: string[];
  stroke_count?: number;
  jlpt?: number | null;
  grade?: number | null;
  unicode?: string | null;
}

function mapKanjiDetail(raw: RawKanjiResponse): KanjiDetail {
  const jlpt =
    raw.jlpt && [1, 2, 3, 4, 5].includes(raw.jlpt)
      ? (raw.jlpt as JlptLevel)
      : getKanjiLevel(raw.kanji);

  return {
    character: raw.kanji,
    meanings: Array.isArray(raw.meanings) ? raw.meanings : [],
    onyomi: Array.isArray(raw.on_readings) ? raw.on_readings : [],
    kunyomi: Array.isArray(raw.kun_readings) ? raw.kun_readings : [],
    strokeCount: typeof raw.stroke_count === "number" ? raw.stroke_count : null,
    jlptLevel: jlpt ?? null,
    schoolGrade: typeof raw.grade === "number" ? raw.grade : null,
    unicode: raw.unicode ?? null,
  };
}

export async function fetchKanjiDetail(character: string): Promise<KanjiDetail> {
  // Return bundled N5 detail immediately if available
  const staticDetail = getStaticKanjiDetail(character);
  if (staticDetail) {
    return staticDetail;
  }

  // First try internal backend API (PostgreSQL-backed cache of KanjiAPI.dev)
  try {
    const internalRes = await fetch(`/api/kanji/${encodeURIComponent(character)}`);
    if (internalRes.ok) {
      const data = (await internalRes.json()) as KanjiDetail;
      if (data && data.character) {
        return data;
      }
    }
  } catch {
    // Fall back to direct KanjiAPI.dev lookup below
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${KANJI_API_BASE}/kanji/${encodeURIComponent(character)}`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      throw new Error(`Failed to load kanji "${character}" (HTTP ${res.status})`);
    }
    const raw = (await res.json()) as RawKanjiResponse;
    return mapKanjiDetail(raw);
  } finally {
    clearTimeout(timeout);
  }
}

interface RawWordEntry {
  variants?: Array<{
    written?: string;
    pronounced?: string;
    priorities?: string[];
  }>;
  meanings?: Array<{
    glosses?: string[];
  }>;
}

export async function fetchKanjiWords(
  character: string,
  limit = 6
): Promise<KanjiWordExample[]> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 8000);

  try {
    const res = await fetch(`${KANJI_API_BASE}/words/${encodeURIComponent(character)}`, {
      signal: controller.signal,
    });
    if (!res.ok) {
      return [];
    }
    const raw = (await res.json()) as RawWordEntry[];
    if (!Array.isArray(raw)) return [];

    const mapped: KanjiWordExample[] = [];
    for (const entry of raw) {
      const variants = entry.variants ?? [];
      if (variants.length === 0) continue;
      // Pick common variant containing the kanji, or first variant
      const preferred =
        variants.find((v) => v.written?.includes(character) && (v.priorities?.length ?? 0) > 0) ??
        variants.find((v) => v.written?.includes(character)) ??
        variants[0];

      const written = preferred.written ?? "";
      const pronounced = preferred.pronounced ?? "";
      const glosses =
        entry.meanings
          ?.flatMap((m) => m.glosses ?? [])
          .filter(Boolean)
          .slice(0, 3) ?? [];

      if (!written || glosses.length === 0) continue;

      mapped.push({
        written,
        pronounced,
        meanings: glosses,
        isCommon: (preferred.priorities?.length ?? 0) > 0,
      });
    }

    // Prioritize common words first, then shorter/simpler written forms
    mapped.sort((a, b) => {
      if (a.isCommon !== b.isCommon) return a.isCommon ? -1 : 1;
      return a.written.length - b.written.length;
    });

    // Deduplicate by written form
    const seen = new Set<string>();
    const unique: KanjiWordExample[] = [];
    for (const item of mapped) {
      if (!seen.has(item.written)) {
        seen.add(item.written);
        unique.push(item);
      }
      if (unique.length >= limit) break;
    }

    return unique;
  } catch {
    return [];
  } finally {
    clearTimeout(timeout);
  }
}
