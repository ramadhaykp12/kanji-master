"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Layers,
  Sparkles,
  Target,
  TrendingUp,
} from "lucide-react";
import {
  cn,
  formatPercent,
  formatRelativeTime,
  JLPT_ACCENTS,
  JLPT_DESCRIPTIONS,
  JLPT_SLUGS,
} from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted, useKanjiStats } from "@/hooks/use-kanji-stats";

export default function DashboardPage() {
  const mounted = useIsMounted();
  const language = useKanjiStore((s) => s.settings.language);
  const activities = useKanjiStore((s) => s.activities);
  const loadSampleProgress = useKanjiStore((s) => s.loadSampleProgress);
  const openDrawer = useKanjiStore((s) => s.openDrawer);
  const stats = useKanjiStats();

  const lang = mounted ? language : "en";
  const t = getText(lang);

  // Pick next recommended level (first level with unmastered kanji, starting from N5)
  const continueLevel =
    stats.levels.find((l) => l.mastered < l.total)?.level ?? 5;
  const continueSlug = JLPT_SLUGS[continueLevel];

  const hasAnyProgress = mounted && (stats.totalMastered > 0 || stats.totalLearning > 0);

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {t.dashboard.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{t.dashboard.subtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href={`/kanji/${continueSlug}`}
            className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 shadow-xs transition-colors hover:bg-zinc-50"
          >
            <BookOpen className="h-4 w-4 text-zinc-500" />
            <span>{t.dashboard.continueLearning}</span>
          </Link>
          <Link
            href={`/flashcards?level=${continueSlug}&mode=review`}
            className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-zinc-800"
          >
            <Layers className="h-4 w-4" />
            <span>{t.dashboard.startFlashcards}</span>
          </Link>
        </div>
      </div>

      {/* Empty State Banner when user has zero progress */}
      {mounted && !hasAnyProgress && (
        <div className="rounded-3xl border border-dashed border-emerald-300 bg-emerald-50/50 p-6 sm:p-8">
          <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                <Sparkles className="h-3.5 w-3.5" />
                <span>JLPT N5 → N1</span>
              </div>
              <h2 className="mt-3 text-xl font-semibold text-zinc-900">
                {t.dashboard.emptyTitle}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                {t.dashboard.emptyDesc}
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <Link
                href="/flashcards?level=n5"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-emerald-700"
              >
                <Layers className="h-4 w-4" />
                {t.dashboard.startFlashcards}
              </Link>
              <button
                type="button"
                onClick={loadSampleProgress}
                className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-4 py-2.5 text-sm font-medium text-emerald-800 hover:bg-emerald-50"
              >
                {t.dashboard.loadSample}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KPI Cards */}
      <section className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              {t.dashboard.totalKanji}
            </span>
            <BookOpen className="h-4 w-4 text-zinc-400" />
          </div>
          <div className="mt-3 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {stats.totalKanji.toLocaleString()}
          </div>
          <p className="mt-1 text-xs text-zinc-400">N5 – N1</p>
        </div>

        <div className="rounded-2xl border border-emerald-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-emerald-700">
              {t.dashboard.mastered}
            </span>
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          </div>
          <div
            className="mt-3 text-2xl font-bold tracking-tight text-emerald-700 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? stats.totalMastered.toLocaleString() : "—"}
          </div>
          <p className="mt-1 text-xs text-emerald-600/80" suppressHydrationWarning>
            {mounted ? `${stats.totalLearning} ${t.dashboard.learningCount}` : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              {t.dashboard.notMastered}
            </span>
            <Target className="h-4 w-4 text-amber-500" />
          </div>
          <div
            className="mt-3 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? stats.totalNotMastered.toLocaleString() : "—"}
          </div>
          <p className="mt-1 text-xs text-zinc-400">
            {mounted ? `${stats.totalLearning} ${t.status.learning.toLowerCase()}` : "—"}
          </p>
        </div>

        <div className="rounded-2xl border border-zinc-200/80 bg-white p-4 sm:p-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-500">
              {t.dashboard.overallMastery}
            </span>
            <TrendingUp className="h-4 w-4 text-zinc-400" />
          </div>
          <div
            className="mt-3 text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl"
            suppressHydrationWarning
          >
            {mounted ? formatPercent(stats.totalMastered, stats.totalKanji) : "—"}
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-100">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: mounted
                  ? `${Math.max(stats.overallPercentage, stats.totalMastered > 0 ? 1.5 : 0)}%`
                  : "0%",
              }}
            />
          </div>
        </div>
      </section>

      {/* Main Split: JLPT Progress & Recent Activity */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* JLPT Levels Breakdown */}
        <section className="lg:col-span-2 rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-zinc-900">
                {t.dashboard.levelProgress}
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                {t.dashboard.levelProgressDesc}
              </p>
            </div>
            <Link
              href="/progress"
              className="inline-flex items-center gap-1 text-xs font-medium text-zinc-600 hover:text-zinc-900"
            >
              <span>{t.nav.progress}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-5 space-y-3.5">
            {stats.levels.map((lvl) => {
              const accent = JLPT_ACCENTS[lvl.level];
              const slug = JLPT_SLUGS[lvl.level];
              const pct = mounted ? formatPercent(lvl.mastered, lvl.total) : "0%";
              const barWidth = mounted
                ? Math.max(lvl.percentage, lvl.mastered > 0 ? 2 : 0)
                : 0;

              return (
                <div
                  key={lvl.level}
                  className="group rounded-2xl border border-zinc-200/70 bg-zinc-50/40 p-4 transition-all hover:border-zinc-300 hover:bg-white"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "inline-flex h-9 w-11 items-center justify-center rounded-xl text-sm font-bold",
                          accent.badge
                        )}
                      >
                        N{lvl.level}
                      </span>
                      <div>
                        <div className="text-sm font-semibold text-zinc-900">
                          JLPT N{lvl.level}
                        </div>
                        <div className="text-xs text-zinc-500">
                          {JLPT_DESCRIPTIONS[lvl.level][lang]}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right" suppressHydrationWarning>
                        <div className="text-sm font-semibold text-zinc-900">
                          {mounted ? `${lvl.mastered} / ${lvl.total}` : `— / ${lvl.total}`}
                        </div>
                        <div className="text-xs font-medium text-zinc-500">{pct}</div>
                      </div>

                      <div className="hidden sm:flex items-center gap-1.5">
                        <Link
                          href={`/kanji/${slug}`}
                          className="rounded-lg border border-zinc-200 bg-white px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                        >
                          {t.dashboard.openLibrary}
                        </Link>
                        <Link
                          href={`/flashcards?level=${slug}`}
                          className="rounded-lg bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-zinc-800"
                        >
                          {t.dashboard.studyLevel}
                        </Link>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex items-center gap-2">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-zinc-200/70">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all duration-500",
                          accent.bar
                        )}
                        style={{ width: `${barWidth}%` }}
                      />
                    </div>
                    {mounted && lvl.learning > 0 && (
                      <span className="shrink-0 text-[11px] font-medium text-amber-600">
                        {lvl.learning} {t.status.learning.toLowerCase()}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* Recent Activity */}
        <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
          <h2 className="text-base font-semibold text-zinc-900">
            {t.dashboard.recentActivity}
          </h2>

          {mounted && activities.length > 0 ? (
            <div className="mt-4 divide-y divide-zinc-100">
              {activities.slice(0, 7).map((act) => (
                <div key={act.id} className="flex items-start gap-3 py-3 first:pt-1">
                  {act.type === "status_change" && act.character ? (
                    <button
                      type="button"
                      onClick={() => openDrawer(act.character!)}
                      className={cn(
                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-jp text-lg font-medium transition-colors",
                        act.status === "mastered"
                          ? "border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          : act.status === "learning"
                            ? "border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            : "border-zinc-200 bg-zinc-50 text-zinc-700"
                      )}
                    >
                      {act.character}
                    </button>
                  ) : (
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-zinc-100 text-zinc-600">
                      <Layers className="h-4 w-4" />
                    </div>
                  )}

                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium leading-snug text-zinc-800">
                      {act.type === "status_change" && act.character ? (
                        <>
                          <span className="font-jp font-semibold">{act.character}</span>{" "}
                          {act.status === "mastered"
                            ? "marked as mastered"
                            : act.status === "learning"
                              ? "marked as learning"
                              : "reset to new"}
                          {act.jlptLevel ? ` · N${act.jlptLevel}` : ""}
                        </>
                      ) : (
                        act.summary
                      )}
                    </p>
                    <p className="mt-0.5 flex items-center gap-1 text-[11px] text-zinc-400" suppressHydrationWarning>
                      <Clock className="h-3 w-3" />
                      {formatRelativeTime(act.timestamp, lang)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-6 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-200 px-4 py-10 text-center">
              <Clock className="h-6 w-6 text-zinc-300" />
              <p className="mt-2.5 text-xs leading-relaxed text-zinc-500">
                {t.dashboard.noActivity}
              </p>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
