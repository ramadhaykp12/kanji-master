"use client";

import { useMemo } from "react";
import Link from "next/link";
import {
  CheckCircle2,
  Clock,
  Layers,
  Target,
  TrendingUp,
  ArrowRight,
  Calendar,
} from "lucide-react";
import {
  cn,
  formatPercent,
  formatRelativeTime,
  JLPT_ACCENTS,
  JLPT_SLUGS,
} from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted, useKanjiStats } from "@/hooks/use-kanji-stats";
import { KanjiTile } from "@/components/kanji/kanji-tile";

export default function ProgressPage() {
  const mounted = useIsMounted();
  const progress = useKanjiStore((s) => s.progress);
  const sessions = useKanjiStore((s) => s.sessions);
  const language = useKanjiStore((s) => s.settings.language);
  const openDrawer = useKanjiStore((s) => s.openDrawer);
  const stats = useKanjiStats();

  const lang = mounted ? language : "en";
  const t = getText(lang);

  const { recentlyMastered, needsReview } = useMemo(() => {
    const entries = Object.values(progress);
    const mastered = entries
      .filter((e) => e.status === "mastered")
      .sort((a, b) => (b.masteredAt ?? b.updatedAt).localeCompare(a.masteredAt ?? a.updatedAt))
      .slice(0, 18);

    const learning = entries
      .filter((e) => e.status === "learning")
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
      .slice(0, 18);

    return { recentlyMastered: mastered, needsReview: learning };
  }, [progress]);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {t.progress.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{t.progress.subtitle}</p>
        </div>

        <Link
          href="/flashcards?mode=review"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-zinc-800"
        >
          <Layers className="h-4 w-4" />
          <span>{t.progress.reviewNow}</span>
        </Link>
      </div>

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
            <span>{t.dashboard.mastered}</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div
            className="mt-3 text-2xl font-bold text-emerald-700 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? stats.totalMastered : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-amber-700">
            <span>{t.status.learning}</span>
            <Clock className="h-4 w-4 text-amber-500" />
          </div>
          <div
            className="mt-3 text-2xl font-bold text-amber-700 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? stats.totalLearning : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>{t.dashboard.notMastered}</span>
            <Target className="h-4 w-4 text-zinc-400" />
          </div>
          <div
            className="mt-3 text-2xl font-bold text-zinc-900 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? stats.totalNotMastered.toLocaleString() : "—"}
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-500">
            <span>{t.dashboard.overallMastery}</span>
            <TrendingUp className="h-4 w-4 text-zinc-400" />
          </div>
          <div
            className="mt-3 text-2xl font-bold text-zinc-900 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? formatPercent(stats.totalMastered, stats.totalKanji) : "—"}
          </div>
        </div>
      </section>

      {/* Mastery Table + Visual Comparison Chart */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        <section className="lg:col-span-2 overflow-hidden rounded-3xl border border-zinc-200/80 bg-white">
          <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
            <h2 className="text-base font-semibold text-zinc-900">
              {t.progress.tableTitle}
            </h2>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-zinc-100 bg-zinc-50/70 text-[11px] font-semibold uppercase tracking-wider text-zinc-500">
                  <th className="px-5 py-3">{t.progress.colLevel}</th>
                  <th className="px-4 py-3 text-right">{t.progress.colMastered}</th>
                  <th className="px-4 py-3 text-right">{t.progress.colLearning}</th>
                  <th className="px-4 py-3 text-right">{t.progress.colTotal}</th>
                  <th className="px-5 py-3 w-44">{t.progress.colProgress}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {stats.levels.map((lvl) => {
                  const accent = JLPT_ACCENTS[lvl.level];
                  const slug = JLPT_SLUGS[lvl.level];
                  return (
                    <tr key={lvl.level} className="transition-colors hover:bg-zinc-50/60">
                      <td className="px-5 py-3.5">
                        <Link
                          href={`/kanji/${slug}`}
                          className="inline-flex items-center gap-2 font-semibold text-zinc-900 hover:underline"
                        >
                          <span className={cn("rounded-lg px-2 py-0.5 text-xs font-bold", accent.badge)}>
                            N{lvl.level}
                          </span>
                          <span>JLPT N{lvl.level}</span>
                        </Link>
                      </td>
                      <td className="px-4 py-3.5 text-right font-semibold text-emerald-700" suppressHydrationWarning>
                        {mounted ? lvl.mastered : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right font-medium text-amber-600" suppressHydrationWarning>
                        {mounted ? lvl.learning : "—"}
                      </td>
                      <td className="px-4 py-3.5 text-right text-zinc-600">
                        {lvl.total.toLocaleString()}
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-100">
                            <div
                              className={cn("h-full rounded-full transition-all duration-500", accent.bar)}
                              style={{
                                width: mounted
                                  ? `${Math.max(lvl.percentage, lvl.mastered > 0 ? 2 : 0)}%`
                                  : "0%",
                              }}
                            />
                          </div>
                          <span className="w-11 text-right text-xs font-semibold tabular-nums text-zinc-700" suppressHydrationWarning>
                            {mounted ? formatPercent(lvl.mastered, lvl.total) : "—"}
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>

        {/* Visual Bar Chart */}
        <section className="flex flex-col rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-zinc-900">
            {t.progress.chartTitle}
          </h2>
          <div className="mt-6 flex flex-1 items-end justify-around gap-3 pt-4">
            {stats.levels.map((lvl) => {
              const accent = JLPT_ACCENTS[lvl.level];
              const heightPct = mounted
                ? Math.max(lvl.percentage, lvl.mastered > 0 ? 4 : 1)
                : 1;
              return (
                <div key={lvl.level} className="flex flex-1 flex-col items-center gap-2">
                  <span className="text-[11px] font-semibold tabular-nums text-zinc-600" suppressHydrationWarning>
                    {mounted ? formatPercent(lvl.mastered, lvl.total) : "—"}
                  </span>
                  <div className="relative flex h-40 w-full max-w-[44px] items-end overflow-hidden rounded-xl bg-zinc-100">
                    <div
                      className={cn("w-full rounded-xl transition-all duration-500", accent.bar)}
                      style={{ height: `${heightPct}%` }}
                    />
                  </div>
                  <span className="text-xs font-bold text-zinc-800">N{lvl.level}</span>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Recently Mastered & Needs Review */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">
              {t.progress.recentlyMastered}
            </h2>
            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700" suppressHydrationWarning>
              {mounted ? stats.totalMastered : 0}
            </span>
          </div>

          {mounted && recentlyMastered.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {recentlyMastered.map((item) => (
                <KanjiTile
                  key={item.character}
                  character={item.character}
                  status="mastered"
                  size="sm"
                  onClick={() => openDrawer(item.character)}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-zinc-200 py-8 px-4 text-center text-xs text-zinc-500">
              {t.progress.noMasteredYet}
            </p>
          )}
        </section>

        <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-zinc-900">
              {t.progress.needsReview}
            </h2>
            {mounted && needsReview.length > 0 && (
              <Link
                href="/flashcards?mode=review"
                className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 hover:text-amber-800"
              >
                <span>{t.progress.reviewNow}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            )}
          </div>

          {mounted && needsReview.length > 0 ? (
            <div className="mt-4 flex flex-wrap gap-2">
              {needsReview.map((item) => (
                <KanjiTile
                  key={item.character}
                  character={item.character}
                  status="learning"
                  size="sm"
                  onClick={() => openDrawer(item.character)}
                />
              ))}
            </div>
          ) : (
            <p className="mt-4 rounded-2xl border border-dashed border-zinc-200 py-8 px-4 text-center text-xs text-zinc-500">
              {t.progress.noReviewYet}
            </p>
          )}
        </section>
      </div>

      {/* Session History */}
      <section className="overflow-hidden rounded-3xl border border-zinc-200/80 bg-white">
        <div className="border-b border-zinc-100 px-5 py-4 sm:px-6">
          <h2 className="text-base font-semibold text-zinc-900">
            {t.progress.sessionHistory}
          </h2>
        </div>

        {mounted && sessions.length > 0 ? (
          <div className="divide-y divide-zinc-100">
            {sessions.slice(0, 10).map((s) => {
              const rate = s.totalCards > 0 ? Math.round((s.knownCount / s.totalCards) * 100) : 0;
              const accent = JLPT_ACCENTS[s.jlptLevel];
              return (
                <div
                  key={s.id}
                  className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 sm:px-6"
                >
                  <div className="flex items-center gap-3">
                    <span className={cn("rounded-lg px-2 py-1 text-xs font-bold", accent.badge)}>
                      N{s.jlptLevel}
                    </span>
                    <div>
                      <div className="text-sm font-medium capitalize text-zinc-900">
                        {s.mode} session · {s.totalCards} cards
                      </div>
                      <div className="flex items-center gap-1 text-[11px] text-zinc-400" suppressHydrationWarning>
                        <Calendar className="h-3 w-3" />
                        {formatRelativeTime(s.completedAt ?? s.startedAt, lang)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-medium">
                    <span className="text-emerald-700">{s.knownCount} known</span>
                    <span className="text-amber-600">{s.unknownCount} learning</span>
                    <span className="rounded-full bg-zinc-100 px-2.5 py-0.5 font-semibold text-zinc-800">
                      {rate}%
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="px-6 py-10 text-center text-xs text-zinc-500">
            {t.progress.noSessions}
          </p>
        )}
      </section>
    </div>
  );
}
