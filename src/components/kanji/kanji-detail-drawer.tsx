"use client";

import { useEffect } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import {
  X,
  CheckCircle2,
  Clock,
  RotateCcw,
  Layers,
  BookOpen,
  PenTool,
  GraduationCap,
  Loader2,
  AlertCircle,
} from "lucide-react";
import { fetchKanjiDetail, fetchKanjiWords, getKanjiLevel, getStaticKanjiDetail } from "@/lib/kanji-api";
import { cn, formatRelativeTime, JLPT_ACCENTS, JLPT_SLUGS } from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted } from "@/hooks/use-kanji-stats";

export function KanjiDetailDrawer() {
  const mounted = useIsMounted();
  const character = useKanjiStore((s) => s.activeDrawerKanji);
  const closeDrawer = useKanjiStore((s) => s.closeDrawer);
  const progressMap = useKanjiStore((s) => s.progress);
  const setKanjiStatus = useKanjiStore((s) => s.setKanjiStatus);
  const cacheKanjiDetail = useKanjiStore((s) => s.cacheKanjiDetail);
  const detailCache = useKanjiStore((s) => s.detailCache);
  const language = useKanjiStore((s) => s.settings.language);

  const t = getText(mounted ? language : "en");

  // Close on Escape
  useEffect(() => {
    if (!character) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeDrawer();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [character, closeDrawer]);

  // Prevent body scroll when open
  useEffect(() => {
    if (!character) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [character]);

  const initialDetail = character
    ? getStaticKanjiDetail(character) ?? detailCache[character] ?? undefined
    : undefined;

  const {
    data: detail,
    isLoading: loadingDetail,
    isError: detailError,
  } = useQuery({
    queryKey: ["kanji-detail", character],
    queryFn: async () => {
      const d = await fetchKanjiDetail(character!);
      cacheKanjiDetail(d);
      return d;
    },
    enabled: Boolean(character),
    initialData: initialDetail,
  });

  const { data: words, isLoading: loadingWords } = useQuery({
    queryKey: ["kanji-words", character],
    queryFn: () => fetchKanjiWords(character!, 6),
    enabled: Boolean(character),
  });

  if (!character) return null;

  const record = progressMap[character];
  const status = record?.status ?? "new";
  const level = detail?.jlptLevel ?? getKanjiLevel(character) ?? 5;
  const accent = JLPT_ACCENTS[level];
  const levelSlug = JLPT_SLUGS[level];

  return (
    <div className="fixed inset-0 z-50 flex justify-end" role="dialog" aria-modal="true">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-zinc-900/35 backdrop-blur-[2px] transition-opacity"
        onClick={closeDrawer}
      />

      {/* Drawer Panel */}
      <div className="relative z-10 flex h-full w-full max-w-md flex-col bg-white shadow-2xl">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-zinc-100 px-5 py-3.5">
          <div className="flex items-center gap-2">
            <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", accent.badge)}>
              JLPT N{level}
            </span>
            <span
              className={cn(
                "rounded-full px-2.5 py-0.5 text-xs font-medium",
                status === "mastered" && "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200",
                status === "learning" && "bg-amber-50 text-amber-700 ring-1 ring-amber-200",
                status === "new" && "bg-zinc-100 text-zinc-600"
              )}
            >
              {status === "mastered"
                ? t.status.mastered
                : status === "learning"
                  ? t.status.learning
                  : t.status.new}
            </span>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900"
            aria-label="Close detail"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 py-6">
          {/* Hero Character Card */}
          <div
            className={cn(
              "relative flex flex-col items-center justify-center rounded-3xl border py-8",
              status === "mastered" && "border-emerald-200 bg-emerald-50/40",
              status === "learning" && "border-amber-200 bg-amber-50/40",
              status === "new" && "border-zinc-200 bg-zinc-50/60"
            )}
          >
            <span className="font-jp text-8xl font-medium leading-none text-zinc-900 select-all">
              {character}
            </span>

            {record?.masteredAt && status === "mastered" && (
              <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t.drawer.masteredAt} {formatRelativeTime(record.masteredAt, language)}
              </span>
            )}
          </div>

          {/* Detail Content */}
          {loadingDetail && !detail ? (
            <div className="mt-6 flex items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-200 py-8 text-sm text-zinc-500">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>{t.drawer.loadingDetails}</span>
            </div>
          ) : detailError && !detail ? (
            <div className="mt-6 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50/70 p-4 text-sm text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>Unable to fetch details from KanjiAPI.dev right now. You can still update mastery status below.</span>
            </div>
          ) : detail ? (
            <div className="mt-6 space-y-5">
              {/* Meanings */}
              <div>
                <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.drawer.meanings}
                </h3>
                <p className="mt-1.5 text-lg font-semibold capitalize leading-snug text-zinc-900">
                  {detail.meanings.length > 0 ? detail.meanings.join(", ") : t.drawer.none}
                </p>
              </div>

              {/* Readings */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {t.drawer.onyomi}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detail.onyomi.length > 0 ? (
                      detail.onyomi.map((r) => (
                        <span
                          key={r}
                          className="rounded-lg bg-white px-2 py-1 font-jp text-sm font-medium text-zinc-800 ring-1 ring-zinc-200"
                        >
                          {r}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-400">{t.drawer.none}</span>
                    )}
                  </div>
                </div>

                <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/60 p-3.5">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {t.drawer.kunyomi}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {detail.kunyomi.length > 0 ? (
                      detail.kunyomi.map((r) => (
                        <span
                          key={r}
                          className="rounded-lg bg-white px-2 py-1 font-jp text-sm font-medium text-zinc-800 ring-1 ring-zinc-200"
                        >
                          {r}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-zinc-400">{t.drawer.none}</span>
                    )}
                  </div>
                </div>
              </div>

              {/* Metadata chips */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="flex flex-col items-center rounded-xl border border-zinc-200/80 bg-white py-2.5">
                  <PenTool className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="mt-1 text-sm font-semibold text-zinc-900">
                    {detail.strokeCount ?? "—"}
                  </span>
                  <span className="text-[10px] text-zinc-500">{t.drawer.strokes}</span>
                </div>
                <div className="flex flex-col items-center rounded-xl border border-zinc-200/80 bg-white py-2.5">
                  <GraduationCap className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="mt-1 text-sm font-semibold text-zinc-900">
                    {detail.schoolGrade ? `G${detail.schoolGrade}` : "—"}
                  </span>
                  <span className="text-[10px] text-zinc-500">{t.drawer.grade}</span>
                </div>
                <div className="flex flex-col items-center rounded-xl border border-zinc-200/80 bg-white py-2.5">
                  <BookOpen className="h-3.5 w-3.5 text-zinc-400" />
                  <span className="mt-1 text-sm font-semibold text-zinc-900">N{level}</span>
                  <span className="text-[10px] text-zinc-500">{t.drawer.level}</span>
                </div>
              </div>
            </div>
          ) : null}

          {/* Example Vocabulary */}
          <div className="mt-6">
            <h3 className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              {t.drawer.vocabulary}
            </h3>
            {loadingWords ? (
              <div className="mt-2.5 flex items-center gap-2 text-xs text-zinc-500">
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{t.drawer.vocabLoading}</span>
              </div>
            ) : words && words.length > 0 ? (
              <div className="mt-2.5 divide-y divide-zinc-100 rounded-2xl border border-zinc-200/80 bg-white">
                {words.map((word) => (
                  <div key={word.written} className="flex items-start justify-between gap-3 px-3.5 py-2.5">
                    <div className="min-w-0">
                      <div className="flex items-baseline gap-2">
                        <span className="font-jp text-base font-medium text-zinc-900">
                          {word.written}
                        </span>
                        <span className="font-jp text-xs text-zinc-500">
                          {word.pronounced}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-zinc-600">
                        {word.meanings.join("; ")}
                      </p>
                    </div>
                    {word.isCommon && (
                      <span className="shrink-0 rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                        Common
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-2 text-xs text-zinc-400">{t.drawer.vocabEmpty}</p>
            )}
          </div>

          <p className="mt-5 text-[11px] text-zinc-400">{t.drawer.selfAssessmentNote}</p>
        </div>

        {/* Action Footer */}
        <div className="border-t border-zinc-100 bg-zinc-50/70 p-4 space-y-2.5">
          <div className="grid grid-cols-2 gap-2.5">
            {status === "mastered" ? (
              <button
                type="button"
                onClick={() => setKanjiStatus(character, "learning", level)}
                className="flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-sm font-medium text-amber-800 transition-colors hover:bg-amber-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>{t.drawer.markNotMastered}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setKanjiStatus(character, "mastered", level)}
                className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-700"
              >
                <CheckCircle2 className="h-4 w-4" />
                <span>{t.drawer.markMastered}</span>
              </button>
            )}

            {status !== "learning" ? (
              <button
                type="button"
                onClick={() => setKanjiStatus(character, "learning", level)}
                className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-100"
              >
                <Clock className="h-4 w-4 text-amber-500" />
                <span>{t.drawer.markLearning}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setKanjiStatus(character, "new", level)}
                className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm font-medium text-zinc-600 transition-colors hover:bg-zinc-100"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Reset to New</span>
              </button>
            )}
          </div>

          <Link
            href={`/flashcards?level=${levelSlug}&character=${encodeURIComponent(character)}`}
            onClick={closeDrawer}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white transition-colors hover:bg-zinc-800"
          >
            <Layers className="h-4 w-4" />
            <span>{t.drawer.practiceKanji}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
