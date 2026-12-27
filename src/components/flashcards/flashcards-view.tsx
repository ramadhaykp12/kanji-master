"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Play,
  RotateCcw,
  Shuffle,
  ListOrdered,
  Filter,
  Sparkles,
  X,
} from "lucide-react";
import {
  fetchKanjiDetail,
  fetchKanjiWords,
  getStaticKanjiDetail,
  getStaticKanjiList,
} from "@/lib/kanji-api";
import {
  cn,
  JLPT_ACCENTS,
  JLPT_LEVELS,
  SLUG_TO_LEVEL,
} from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted } from "@/hooks/use-kanji-stats";
import type { JlptLevel, StudyMode, StudySessionItem } from "@/types/kanji";

type SessionPhase = "setup" | "studying" | "summary";

function shuffleArray<T>(input: T[]): T[] {
  const arr = [...input];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function FlashcardsView() {
  const searchParams = useSearchParams();
  const mounted = useIsMounted();

  const progress = useKanjiStore((s) => s.progress);
  const setKanjiStatus = useKanjiStore((s) => s.setKanjiStatus);
  const recordSession = useKanjiStore((s) => s.recordSession);
  const cacheKanjiDetail = useKanjiStore((s) => s.cacheKanjiDetail);
  const detailCache = useKanjiStore((s) => s.detailCache);
  const settings = useKanjiStore((s) => s.settings);
  const openDrawer = useKanjiStore((s) => s.openDrawer);

  const lang = mounted ? settings.language : "en";
  const t = getText(lang);

  // Setup state
  const [selectedLevel, setSelectedLevel] = useState<JlptLevel>(5);
  const [selectedMode, setSelectedMode] = useState<StudyMode>(settings.defaultMode);
  const [sessionSize, setSessionSize] = useState<number>(settings.defaultSessionSize);

  // Active session state
  const [phase, setPhase] = useState<SessionPhase>("setup");
  const [deck, setDeck] = useState<string[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [results, setResults] = useState<Record<string, "known" | "unknown">>({});
  const [sessionStartedAt, setSessionStartedAt] = useState<string>("");
  const [focusedChar, setFocusedChar] = useState<string | null>(null);
  const [initializedFromParams, setInitializedFromParams] = useState(false);

  // Apply URL query parameters once on mount
  useEffect(() => {
    if (!mounted || initializedFromParams) return;
    setInitializedFromParams(true);

    const levelParam = searchParams.get("level");
    const modeParam = searchParams.get("mode");
    const charParam = searchParams.get("character");

    const parsedLevel = levelParam ? SLUG_TO_LEVEL[levelParam.toLowerCase()] : undefined;
    if (parsedLevel) setSelectedLevel(parsedLevel);

    if (modeParam === "random" || modeParam === "sequential" || modeParam === "review") {
      setSelectedMode(modeParam);
    } else {
      setSelectedMode(settings.defaultMode);
    }

    setSessionSize(settings.defaultSessionSize);

    // Focused single kanji practice launched from Detail Drawer
    if (charParam) {
      setFocusedChar(charParam);
      setDeck([charParam]);
      setCurrentIndex(0);
      setIsFlipped(false);
      setResults({});
      setSessionStartedAt(new Date().toISOString());
      setPhase("studying");
    }
  }, [mounted, initializedFromParams, searchParams, settings.defaultMode, settings.defaultSessionSize]);

  // Compute eligible cards for selected setup level/mode
  const levelStats = useMemo(() => {
    const map = {} as Record<JlptLevel, { total: number; mastered: number; unmastered: number }>;
    for (const lvl of JLPT_LEVELS) {
      const list = getStaticKanjiList(lvl);
      let mastered = 0;
      for (const ch of list) {
        if (progress[ch]?.status === "mastered") mastered += 1;
      }
      map[lvl] = { total: list.length, mastered, unmastered: list.length - mastered };
    }
    return map;
  }, [progress]);

  const startSession = useCallback(
    (overrideCards?: string[], overrideMode?: StudyMode) => {
      const modeToUse = overrideMode ?? selectedMode;
      const baseList = overrideCards
        ? [...overrideCards]
        : getStaticKanjiList(selectedLevel).filter((ch) => {
            if (modeToUse === "review") {
              return progress[ch]?.status !== "mastered";
            }
            return true;
          });

      if (baseList.length === 0) return;

      const ordered = modeToUse === "sequential" ? baseList : shuffleArray(baseList);
      const sliced =
        !overrideCards && sessionSize > 0 ? ordered.slice(0, sessionSize) : ordered;

      setFocusedChar(null);
      setDeck(sliced);
      setCurrentIndex(0);
      setIsFlipped(false);
      setResults({});
      setSessionStartedAt(new Date().toISOString());
      setPhase("studying");
    },
    [selectedLevel, selectedMode, sessionSize, progress]
  );

  const currentChar = deck[currentIndex] ?? null;

  const initialDetail = currentChar
    ? getStaticKanjiDetail(currentChar) ?? detailCache[currentChar] ?? undefined
    : undefined;

  const { data: detail, isLoading: loadingDetail } = useQuery({
    queryKey: ["kanji-detail", currentChar],
    queryFn: async () => {
      const d = await fetchKanjiDetail(currentChar!);
      cacheKanjiDetail(d);
      return d;
    },
    enabled: Boolean(phase === "studying" && currentChar),
    initialData: initialDetail,
  });

  const { data: words, isLoading: loadingWords } = useQuery({
    queryKey: ["kanji-words", currentChar],
    queryFn: () => fetchKanjiWords(currentChar!, 4),
    enabled: Boolean(phase === "studying" && currentChar && settings.showExampleVocab && isFlipped),
  });

  // Prefetch next card detail so transitions feel instantaneous
  const nextChar = deck[currentIndex + 1] ?? null;
  useQuery({
    queryKey: ["kanji-detail", nextChar],
    queryFn: async () => {
      const d = await fetchKanjiDetail(nextChar!);
      cacheKanjiDetail(d);
      return d;
    },
    enabled: Boolean(phase === "studying" && nextChar && !getStaticKanjiDetail(nextChar) && !detailCache[nextChar]),
  });

  const finishSession = useCallback(
    (finalResults: Record<string, "known" | "unknown">) => {
      const items: StudySessionItem[] = deck.map((ch) => ({
        character: ch,
        result: finalResults[ch] ?? "unknown",
      }));
      const knownCount = items.filter((i) => i.result === "known").length;
      const unknownCount = items.filter((i) => i.result === "unknown").length;

      if (!focusedChar && deck.length > 0) {
        recordSession({
          jlptLevel: selectedLevel,
          mode: selectedMode,
          totalCards: deck.length,
          knownCount,
          unknownCount,
          startedAt: sessionStartedAt || new Date().toISOString(),
          completedAt: new Date().toISOString(),
          items,
        });
      }
      setPhase("summary");
    },
    [deck, focusedChar, recordSession, selectedLevel, selectedMode, sessionStartedAt]
  );

  const handleRate = useCallback(
    (rating: "known" | "unknown") => {
      if (!currentChar) return;

      // Update shared progress store (mastered vs learning)
      setKanjiStatus(
        currentChar,
        rating === "known" ? "mastered" : "learning",
        focusedChar ? detail?.jlptLevel ?? undefined : selectedLevel
      );

      const nextResults = { ...results, [currentChar]: rating };
      setResults(nextResults);
      setIsFlipped(false);

      if (currentIndex + 1 < deck.length) {
        setTimeout(() => {
          setCurrentIndex((i) => i + 1);
        }, 120);
      } else {
        setTimeout(() => {
          finishSession(nextResults);
        }, 150);
      }
    },
    [
      currentChar,
      detail?.jlptLevel,
      deck.length,
      currentIndex,
      finishSession,
      focusedChar,
      results,
      selectedLevel,
      setKanjiStatus,
    ]
  );

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      setIsFlipped(false);
      setCurrentIndex((i) => i - 1);
    }
  }, [currentIndex]);

  const goNext = useCallback(() => {
    if (currentIndex + 1 < deck.length) {
      setIsFlipped(false);
      setCurrentIndex((i) => i + 1);
    }
  }, [currentIndex, deck.length]);

  // Keyboard shortcuts during study
  useEffect(() => {
    if (phase !== "studying") return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.code === "Space") {
        e.preventDefault();
        setIsFlipped((f) => !f);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        goPrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        goNext();
      } else if (e.key === "1" && isFlipped) {
        e.preventDefault();
        handleRate("unknown");
      } else if (e.key === "2" && isFlipped) {
        e.preventDefault();
        handleRate("known");
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [phase, isFlipped, goPrev, goNext, handleRate]);

  // --- SETUP VIEW ---
  if (phase === "setup") {
    const eligibleCount =
      selectedMode === "review"
        ? levelStats[selectedLevel].unmastered
        : levelStats[selectedLevel].total;
    const canStart = eligibleCount > 0;

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
            {t.flashcards.title}
          </h1>
          <p className="mt-1 text-sm text-zinc-500">{t.flashcards.subtitle}</p>
        </div>

        <div className="space-y-6 rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-7">
          {/* Step 1: Level */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.flashcards.selectLevel}
            </h2>
            <div className="mt-3 grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {JLPT_LEVELS.map((lvl) => {
                const isSelected = selectedLevel === lvl;
                const info = levelStats[lvl];
                const accent = JLPT_ACCENTS[lvl];
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSelectedLevel(lvl)}
                    className={cn(
                      "flex flex-col items-center rounded-2xl border p-3.5 text-center transition-all",
                      isSelected
                        ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                        : "border-zinc-200 bg-zinc-50/60 text-zinc-800 hover:border-zinc-300 hover:bg-white"
                    )}
                  >
                    <span className="text-lg font-bold">N{lvl}</span>
                    <span
                      className={cn(
                        "mt-1 text-[11px] font-medium",
                        isSelected ? "text-zinc-300" : accent.text
                      )}
                      suppressHydrationWarning
                    >
                      {mounted ? `${info.mastered}/${info.total}` : `${info.total}`}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Study Mode */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.flashcards.selectMode}
            </h2>
            <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {(
                [
                  { id: "random", icon: Shuffle },
                  { id: "sequential", icon: ListOrdered },
                  { id: "review", icon: Filter },
                ] as const
              ).map(({ id, icon: Icon }) => {
                const isSelected = selectedMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSelectedMode(id)}
                    className={cn(
                      "flex flex-col items-start rounded-2xl border p-4 text-left transition-all",
                      isSelected
                        ? "border-zinc-900 bg-zinc-900 text-white shadow-sm"
                        : "border-zinc-200 bg-white text-zinc-800 hover:border-zinc-300"
                    )}
                  >
                    <Icon
                      className={cn(
                        "h-4 w-4",
                        isSelected ? "text-emerald-400" : "text-zinc-500"
                      )}
                    />
                    <span className="mt-2.5 text-sm font-semibold">
                      {t.flashcards.modes[id].label}
                    </span>
                    <span
                      className={cn(
                        "mt-1 text-xs leading-relaxed",
                        isSelected ? "text-zinc-300" : "text-zinc-500"
                      )}
                    >
                      {t.flashcards.modes[id].desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 3: Session Size */}
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {t.flashcards.selectCount}
            </h2>
            <div className="mt-3 flex flex-wrap gap-2">
              {[10, 20, 30, 50, 0].map((size) => {
                const isSelected = sessionSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setSessionSize(size)}
                    className={cn(
                      "rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                      isSelected
                        ? "bg-zinc-900 text-white"
                        : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                    )}
                  >
                    {size === 0 ? `${t.flashcards.allCards} (${eligibleCount})` : `${size} cards`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Start CTA */}
          <div className="border-t border-zinc-100 pt-5">
            {canStart ? (
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-zinc-500" suppressHydrationWarning>
                  {t.flashcards.selfAssessmentTip}
                </p>
                <button
                  type="button"
                  onClick={() => startSession()}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-zinc-900 px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-zinc-800"
                >
                  <Play className="h-4 w-4 fill-current" />
                  <span>{t.flashcards.startSession}</span>
                </button>
              </div>
            ) : (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
                {t.flashcards.noReviewCards}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // --- SUMMARY VIEW ---
  if (phase === "summary") {
    const knownChars = deck.filter((ch) => results[ch] === "known");
    const unknownChars = deck.filter((ch) => results[ch] !== "known");
    const accuracy = deck.length > 0 ? Math.round((knownChars.length / deck.length) * 100) : 0;

    return (
      <div className="mx-auto max-w-2xl space-y-6">
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 text-center sm:p-8">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 ring-1 ring-emerald-200">
            <Sparkles className="h-7 w-7" />
          </div>
          <h1 className="mt-4 text-2xl font-bold tracking-tight text-zinc-900">
            {t.flashcards.sessionComplete}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500">
            {t.flashcards.sessionSummaryDesc}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-emerald-50/70 p-4 ring-1 ring-emerald-100">
              <div className="text-2xl font-bold text-emerald-700">{knownChars.length}</div>
              <div className="mt-0.5 text-xs font-medium text-emerald-800/80">
                {t.flashcards.known}
              </div>
            </div>
            <div className="rounded-2xl bg-amber-50/70 p-4 ring-1 ring-amber-100">
              <div className="text-2xl font-bold text-amber-700">{unknownChars.length}</div>
              <div className="mt-0.5 text-xs font-medium text-amber-800/80">
                {t.flashcards.stillLearning}
              </div>
            </div>
            <div className="rounded-2xl bg-zinc-50 p-4 ring-1 ring-zinc-200/80">
              <div className="text-2xl font-bold text-zinc-900">{accuracy}%</div>
              <div className="mt-0.5 text-xs font-medium text-zinc-500">
                {t.flashcards.accuracy}
              </div>
            </div>
          </div>

          {/* Reviewed cards strip */}
          <div className="mt-6 text-left">
            <div className="flex flex-wrap gap-2">
              {deck.map((ch) => {
                const isKnown = results[ch] === "known";
                return (
                  <button
                    key={ch}
                    type="button"
                    onClick={() => openDrawer(ch)}
                    className={cn(
                      "flex items-center gap-1.5 rounded-xl border px-3 py-1.5 font-jp text-base font-medium transition-colors",
                      isKnown
                        ? "border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                        : "border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100"
                    )}
                  >
                    <span>{ch}</span>
                    {isKnown ? (
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <RotateCcw className="h-3 w-3 text-amber-600" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
            {unknownChars.length > 0 && (
              <button
                type="button"
                onClick={() => startSession(unknownChars, "random")}
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-5 py-2.5 text-sm font-semibold text-white hover:bg-amber-600"
              >
                <RotateCcw className="h-4 w-4" />
                {t.flashcards.reviewMissed} ({unknownChars.length})
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setFocusedChar(null);
                setPhase("setup");
              }}
              className="inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white hover:bg-zinc-800"
            >
              {t.flashcards.newSession}
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              {t.flashcards.backToDashboard}
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // --- STUDYING VIEW ---
  const sessionProgressPct =
    deck.length > 0 ? ((currentIndex + (isFlipped ? 0.5 : 0)) / deck.length) * 100 : 0;
  const activeStatus = currentChar ? progress[currentChar]?.status ?? "new" : "new";
  const accent = JLPT_ACCENTS[detail?.jlptLevel ?? selectedLevel];

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* Top Progress Bar */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => {
            setFocusedChar(null);
            setPhase("setup");
          }}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
        >
          <X className="h-3.5 w-3.5" />
          <span>{t.flashcards.exitSession}</span>
        </button>

        <div className="flex items-center gap-2">
          <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", accent.badge)}>
            {focusedChar ? t.flashcards.singleKanjiLabel : `N${selectedLevel} · ${t.flashcards.modes[selectedMode].label}`}
          </span>
          <span className="text-sm font-semibold tabular-nums text-zinc-900">
            {currentIndex + 1} / {deck.length}
          </span>
        </div>
      </div>

      <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/70">
        <div
          className="h-full rounded-full bg-zinc-900 transition-all duration-300"
          style={{ width: `${Math.min(100, Math.max(4, sessionProgressPct))}%` }}
        />
      </div>

      {/* 3D Flip Card */}
      <div className="perspective-1200">
        <div
          role="button"
          tabIndex={0}
          onClick={() => setIsFlipped((f) => !f)}
          onKeyDown={(e) => {
            if (e.key === "Enter") setIsFlipped((f) => !f);
          }}
          className={cn(
            "relative min-h-[390px] w-full cursor-pointer transition-transform duration-500 preserve-3d sm:min-h-[420px]",
            isFlipped && "rotate-y-180"
          )}
          aria-label="Flashcard — click to flip"
        >
          {/* FRONT SIDE */}
          <div className="backface-hidden absolute inset-0 flex flex-col items-center justify-between rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex w-full items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">
                JLPT N{detail?.jlptLevel ?? selectedLevel}
              </span>
              <span
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-medium",
                  activeStatus === "mastered" && "bg-emerald-50 text-emerald-700",
                  activeStatus === "learning" && "bg-amber-50 text-amber-700",
                  activeStatus === "new" && "bg-zinc-100 text-zinc-500"
                )}
              >
                {activeStatus === "mastered"
                  ? t.status.mastered
                  : activeStatus === "learning"
                    ? t.status.learning
                    : t.status.new}
              </span>
            </div>

            <div className="flex flex-col items-center text-center">
              <span className="font-jp text-[112px] font-medium leading-none text-zinc-900 sm:text-[136px]">
                {currentChar}
              </span>
              <p className="mt-5 text-sm font-medium text-zinc-400">
                {t.flashcards.recallPrompt}
              </p>
            </div>

            <div className="text-xs font-medium text-zinc-400">
              {t.flashcards.tapToFlip}
            </div>
          </div>

          {/* BACK SIDE */}
          <div className="backface-hidden rotate-y-180 absolute inset-0 flex flex-col justify-between overflow-y-auto rounded-3xl border border-zinc-300 bg-white p-6 shadow-md sm:p-7">
            <div className="flex items-start justify-between gap-4 border-b border-zinc-100 pb-4">
              <div className="flex items-center gap-4">
                <span className="font-jp text-5xl font-medium leading-none text-zinc-900 sm:text-6xl">
                  {currentChar}
                </span>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
                    {t.drawer.meanings}
                  </div>
                  <div className="mt-0.5 text-lg font-bold capitalize leading-snug text-zinc-900 sm:text-xl">
                    {loadingDetail && !detail
                      ? t.flashcards.loadingCard
                      : detail?.meanings.join(", ") || "—"}
                  </div>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-semibold", accent.badge)}>
                  N{detail?.jlptLevel ?? selectedLevel}
                </span>
                {settings.showStrokeHint && detail?.strokeCount && (
                  <span className="text-[11px] text-zinc-400">
                    {detail.strokeCount} {t.drawer.strokes.toLowerCase()}
                  </span>
                )}
              </div>
            </div>

            {/* Readings */}
            <div className="my-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-zinc-50 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Onyomi
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {detail?.onyomi && detail.onyomi.length > 0 ? (
                    detail.onyomi.map((r) => (
                      <span
                        key={r}
                        className="rounded-lg bg-white px-2 py-0.5 font-jp text-sm font-medium text-zinc-800 ring-1 ring-zinc-200"
                      >
                        {r}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-400">—</span>
                  )}
                </div>
              </div>
              <div className="rounded-2xl bg-zinc-50 p-3">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Kunyomi
                </div>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {detail?.kunyomi && detail.kunyomi.length > 0 ? (
                    detail.kunyomi.map((r) => (
                      <span
                        key={r}
                        className="rounded-lg bg-white px-2 py-0.5 font-jp text-sm font-medium text-zinc-800 ring-1 ring-zinc-200"
                      >
                        {r}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-zinc-400">—</span>
                  )}
                </div>
              </div>
            </div>

            {/* Example Vocabulary */}
            {settings.showExampleVocab && (
              <div className="mt-auto">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  {t.drawer.vocabulary}
                </div>
                {loadingWords ? (
                  <div className="mt-2 flex items-center gap-1.5 text-xs text-zinc-400">
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>{t.drawer.vocabLoading}</span>
                  </div>
                ) : words && words.length > 0 ? (
                  <div className="mt-2 grid grid-cols-1 gap-1.5 sm:grid-cols-2">
                    {words.slice(0, 4).map((w) => (
                      <div
                        key={w.written}
                        className="rounded-xl border border-zinc-100 bg-zinc-50/70 px-3 py-2"
                      >
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-jp text-sm font-semibold text-zinc-900">
                            {w.written}
                          </span>
                          <span className="font-jp text-[11px] text-zinc-500">
                            {w.pronounced}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-[11px] text-zinc-600">
                          {w.meanings[0]}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="mt-1.5 text-xs text-zinc-400">{t.drawer.vocabEmpty}</p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => handleRate("unknown")}
            className="flex items-center justify-center gap-2 rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3.5 text-sm font-semibold text-amber-800 shadow-xs transition-all hover:bg-amber-100 active:scale-[0.98]"
          >
            <RotateCcw className="h-4 w-4" />
            <span>{t.flashcards.dontKnow}</span>
            {settings.showKeyboardHints && (
              <kbd className="hidden rounded bg-amber-200/70 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 sm:inline">
                1
              </kbd>
            )}
          </button>

          <button
            type="button"
            onClick={() => handleRate("known")}
            className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-emerald-700 active:scale-[0.98]"
          >
            <CheckCircle2 className="h-4 w-4" />
            <span>{t.flashcards.iKnowThis}</span>
            {settings.showKeyboardHints && (
              <kbd className="hidden rounded bg-emerald-500 px-1.5 py-0.5 text-[10px] font-bold text-white sm:inline">
                2
              </kbd>
            )}
          </button>
        </div>

        {/* Prev / Next Navigation (FC-07, FC-08) */}
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={goPrev}
            disabled={currentIndex === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>{t.flashcards.previous}</span>
          </button>

          {settings.showKeyboardHints && (
            <span className="hidden text-[11px] text-zinc-400 sm:inline">
              Space = Flip · ← → = Navigate · 1 / 2 = Rate
            </span>
          )}

          <button
            type="button"
            onClick={goNext}
            disabled={currentIndex + 1 >= deck.length}
            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <span>{t.flashcards.next}</span>
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Quick link helper for icon consistency */}
      {focusedChar && (
        <div className="flex justify-center pt-1">
          <Link
            href={`/kanji/n${detail?.jlptLevel ?? selectedLevel}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 hover:text-zinc-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to Library</span>
          </Link>
        </div>
      )}
    </div>
  );
}
