import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { JlptLevel, JlptSlug } from "@/types/kanji";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const JLPT_LEVELS: JlptLevel[] = [5, 4, 3, 2, 1];

export const JLPT_SLUGS: Record<JlptLevel, JlptSlug> = {
  5: "n5",
  4: "n4",
  3: "n3",
  2: "n2",
  1: "n1",
};

export const SLUG_TO_LEVEL: Record<string, JlptLevel> = {
  n5: 5,
  n4: 4,
  n3: 3,
  n2: 2,
  n1: 1,
  "5": 5,
  "4": 4,
  "3": 3,
  "2": 2,
  "1": 1,
};

export const JLPT_LABELS: Record<JlptLevel, string> = {
  5: "N5",
  4: "N4",
  3: "N3",
  2: "N2",
  1: "N1",
};

export const JLPT_DESCRIPTIONS: Record<JlptLevel, { en: string; id: string }> = {
  5: { en: "Beginner foundations", id: "Dasar pemula" },
  4: { en: "Elementary everyday kanji", id: "Kanji dasar sehari-hari" },
  3: { en: "Intermediate bridge", id: "Menengah awal" },
  2: { en: "Upper-intermediate fluency", id: "Menengah atas" },
  1: { en: "Advanced literacy", id: "Tingkat mahir" },
};

export const JLPT_ACCENTS: Record<
  JlptLevel,
  { badge: string; bar: string; softBg: string; border: string; text: string }
> = {
  5: {
    badge: "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
    bar: "bg-emerald-500",
    softBg: "bg-emerald-50/70",
    border: "border-emerald-200",
    text: "text-emerald-700",
  },
  4: {
    badge: "bg-teal-50 text-teal-700 ring-1 ring-teal-200",
    bar: "bg-teal-500",
    softBg: "bg-teal-50/70",
    border: "border-teal-200",
    text: "text-teal-700",
  },
  3: {
    badge: "bg-sky-50 text-sky-700 ring-1 ring-sky-200",
    bar: "bg-sky-500",
    softBg: "bg-sky-50/70",
    border: "border-sky-200",
    text: "text-sky-700",
  },
  2: {
    badge: "bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200",
    bar: "bg-indigo-500",
    softBg: "bg-indigo-50/70",
    border: "border-indigo-200",
    text: "text-indigo-700",
  },
  1: {
    badge: "bg-rose-50 text-rose-700 ring-1 ring-rose-200",
    bar: "bg-rose-500",
    softBg: "bg-rose-50/70",
    border: "border-rose-200",
    text: "text-rose-700",
  },
};

export function formatPercent(value: number, total: number): string {
  if (total <= 0) return "0%";
  const pct = (value / total) * 100;
  if (pct === 0) return "0%";
  if (pct === 100) return "100%";
  if (pct < 10) return `${pct.toFixed(1)}%`;
  return `${Math.round(pct * 10) / 10}%`;
}

export function formatRelativeTime(iso: string, lang: "en" | "id" = "en"): string {
  const date = new Date(iso);
  const diffMs = Date.now() - date.getTime();
  const diffMin = Math.floor(diffMs / 60000);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (lang === "id") {
    if (diffMin < 1) return "Baru saja";
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    if (diffHr < 24) return `${diffHr} jam lalu`;
    if (diffDay < 7) return `${diffDay} hari lalu`;
    return date.toLocaleDateString("id-ID", { day: "numeric", month: "short" });
  }

  if (diffMin < 1) return "Just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
}
