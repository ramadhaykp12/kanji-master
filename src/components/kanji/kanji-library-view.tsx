"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Search,
  Layers,
  Info,
  X,
  CheckCircle2,
  Clock,
  Circle,
} from "lucide-react";
import {
  getAllLevelCounts,
  getStaticKanjiDetail,
  getStaticKanjiList,
} from "@/lib/kanji-api";
import {
  cn,
  formatPercent,
  JLPT_ACCENTS,
  JLPT_LEVELS,
  JLPT_SLUGS,
} from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted } from "@/hooks/use-kanji-stats";
import { KanjiTile } from "@/components/kanji/kanji-tile";
import type { JlptLevel } from "@/types/kanji";

type FilterOption = "all" | "mastered" | "learning" | "not_mastered";

const PAGE_SIZE = 72;

export function KanjiLibraryView({ level }: { level: JlptLevel }) {
  const mounted = useIsMounted();
  const progress = useKanjiStore((s) => s.progress);
  const detailCache = useKanjiStore((s) => s.detailCache);
  const openDrawer = useKanjiStore((s) => s.openDrawer);
  const language = useKanjiStore((s) => s.settings.language);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<FilterOption>("all");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  // Reset pagination when level, search, or filter changes
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [level, query, statusFilter]);

  const lang = mounted ? language : "en";
  const t = getText(lang);
  const levelCounts = useMemo(() => getAllLevelCounts(), []);
  const chars = useMemo(() => getStaticKanjiList(level), [level]);

  const levelMastered = useMemo(() => {
    let count = 0;
    for (const ch of chars) {
      if (progress[ch]?.status === "mastered") count += 1;
    }
    return count;
  }, [chars, progress]);

  const levelLearning = useMemo(() => {
    let count = 0;
    for (const ch of chars) {
      if (progress[ch]?.status === "learning") count += 1;
    }
    return count;
  }, [chars, progress]);

  const filteredChars = useMemo(() => {
    const q = query.trim().toLowerCase();

    return chars.filter((ch) => {
      const status = progress[ch]?.status ?? "new";

      if (statusFilter === "mastered" && status !== "mastered") return false;
      if (statusFilter === "learning" && status !== "learning") return false;
      if (statusFilter === "not_mastered" && status === "mastered") return false;

      if (!q) return true;
      if (ch.includes(query.trim())) return true;

      const detail = getStaticKanjiDetail(ch) ?? detailCache[ch];
      if (!detail) return false;

      const matchesMeaning = detail.meanings.some((m) =>
        m.toLowerCase().includes(q)
      );
      const matchesOn = detail.onyomi.some((r) => r.toLowerCase().includes(q));
      const matchesKun = detail.kunyomi.some((r) => r.toLowerCase().includes(q));
      return matchesMeaning || matchesOn || matchesKun;
    });
  }, [chars, progress, statusFilter, query, detailCache]);

  const visibleChars = filteredChars.slice(0, visibleCount);
  const hasMore = visibleChars.length < filteredChars.length;
  const accent = JLPT_ACCENTS[level];
  const levelSlug = JLPT_SLUGS[level];
  const pct = chars.length > 0 ? (levelMastered / chars.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {t.library.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{t.library.subtitle}</p>
        </div>

        <Link
          href={`/flashcards?level=${levelSlug}&mode=review`}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-800"
        >
          <Layers className="h-4 w-4" />
          <span>{t.library.practiceLevel} (N{level})</span>
        </Link>
      </div>

      {/* JLPT Level Tabs (KL-01) */}
      <div className="flex gap-2 overflow-x-auto pb-1">
        {JLPT_LEVELS.map((lvl) => {
          const isActive = lvl === level;
          const slug = JLPT_SLUGS[lvl];
          const tabChars = getStaticKanjiList(lvl);
          const tabMastered = tabChars.reduce(
            (acc, ch) => acc + (progress[ch]?.status === "mastered" ? 1 : 0),
            0
          );
          return (
            <Link
              key={lvl}
              href={`/kanji/${slug}`}
              className={cn(
                "flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-sm font-medium transition-all",
                isActive
                  ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                  : "border-zinc-200 bg-white text-zinc-700 hover:border-zinc-300 hover:bg-zinc-50"
              )}
            >
              <span className="font-bold">N{lvl}</span>
              <span
                className={cn(
                  "rounded-full px-2 py-0.5 text-[11px] font-medium",
                  isActive ? "bg-white/15 text-zinc-100" : "bg-zinc-100 text-zinc-500"
                )}
                suppressHydrationWarning
              >
                {mounted ? `${tabMastered}/${levelCounts[lvl]}` : `${levelCounts[lvl]}`}
              </span>
            </Link>
          );
        })}
      </div>

      {/* Level Progress Card (KL-07) */}
      <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className={cn("rounded-xl px-3 py-1.5 text-sm font-bold", accent.badge)}>
              JLPT N{level}
            </span>
            <div>
              <div className="text-sm font-semibold text-zinc-900">
                {t.library.levelMastery}
              </div>
              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-zinc-500" suppressHydrationWarning>
                <span className="inline-flex items-center gap-1 text-emerald-700 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  {mounted ? levelMastered : "—"} {t.status.mastered}
                </span>
                <span className="inline-flex items-center gap-1 text-amber-600 font-medium">
                  <Clock className="h-3.5 w-3.5" />
                  {mounted ? levelLearning : "—"} {t.status.learning}
                </span>
                <span className="inline-flex items-center gap-1 text-zinc-500">
                  <Circle className="h-3 w-3" />
                  {mounted ? chars.length - levelMastered - levelLearning : "—"} {t.status.new}
                </span>
              </div>
            </div>
          </div>

          <div className="text-right" suppressHydrationWarning>
            <div className="text-xl font-bold tracking-tight text-zinc-900">
              {mounted ? formatPercent(levelMastered, chars.length) : "—"}
            </div>
            <div className="text-xs text-zinc-500">
              {mounted ? `${levelMastered} / ${chars.length} ${t.library.kanjiLabel}` : `— / ${chars.length}`}
            </div>
          </div>
        </div>

        <div className="mt-3.5 h-2 w-full overflow-hidden rounded-full bg-zinc-100">
          <div
            className={cn("h-full rounded-full transition-all duration-500", accent.bar)}
            style={{ width: mounted ? `${Math.max(pct, levelMastered > 0 ? 1.5 : 0)}%` : "0%" }}
          />
        </div>
      </div>

      {/* Search & Filter Toolbar (KL-04, KL-05) */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t.library.searchPlaceholder}
            className="w-full rounded-xl border border-zinc-200 bg-white py-2.5 pl-10 pr-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-400 focus:outline-none focus:ring-2 focus:ring-zinc-900/5"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-700"
              aria-label="Clear search"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: "all", label: t.status.all },
              { id: "mastered", label: t.status.mastered },
              { id: "learning", label: t.status.learning },
              { id: "not_mastered", label: t.status.notMastered },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setStatusFilter(f.id)}
              className={cn(
                "rounded-xl px-3 py-1.5 text-xs font-medium transition-colors",
                statusFilter === f.id
                  ? "bg-zinc-900 text-white"
                  : "border border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
              )}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Count summary */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-zinc-500">
        <span suppressHydrationWarning>
          {t.library.showing} <strong className="text-zinc-800">{visibleChars.length}</strong>{" "}
          {t.library.of} <strong className="text-zinc-800">{filteredChars.length}</strong>{" "}
          {t.library.kanjiLabel}
        </span>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-zinc-400">
          <Info className="h-3.5 w-3.5 shrink-0" />
          {t.library.disclaimer}
        </span>
      </div>

      {/* Kanji Grid (KL-02, KL-03) */}
      {visibleChars.length > 0 ? (
        <>
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-9 xl:grid-cols-10">
            {visibleChars.map((ch) => {
              const status = mounted ? (progress[ch]?.status ?? "new") : "new";
              const detail = getStaticKanjiDetail(ch) ?? detailCache[ch];
              const meaning = detail?.meanings?.[0];
              return (
                <KanjiTile
                  key={ch}
                  character={ch}
                  status={status}
                  meaning={meaning}
                  onClick={() => openDrawer(ch)}
                />
              );
            })}
          </div>

          {hasMore && (
            <div className="flex justify-center pt-4">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="rounded-xl border border-zinc-200 bg-white px-6 py-2.5 text-sm font-medium text-zinc-800 shadow-xs transition-colors hover:bg-zinc-50"
              >
                {t.library.loadMore} ({filteredChars.length - visibleChars.length} remaining)
              </button>
            </div>
          )}
        </>
      ) : (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-zinc-200 bg-white py-16 text-center">
          <Search className="h-8 w-8 text-zinc-300" />
          <p className="mt-3 text-sm font-medium text-zinc-700">{t.library.noResults}</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setStatusFilter("all");
            }}
            className="mt-4 rounded-xl border border-zinc-200 bg-zinc-50 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
          >
            {t.library.resetFilters}
          </button>
        </div>
      )}
    </div>
  );
}
