"use client";

import { useEffect, useMemo, useState } from "react";
import { getAllLevelCounts, getStaticKanjiList } from "@/lib/kanji-api";
import { JLPT_LEVELS } from "@/lib/utils";
import { useKanjiStore } from "@/stores/kanji-store";
import type { JlptLevel } from "@/types/kanji";

export function useIsMounted() {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
  }, []);
  return mounted;
}

export interface LevelStats {
  level: JlptLevel;
  total: number;
  mastered: number;
  learning: number;
  notMastered: number;
  percentage: number;
}

export function useKanjiStats() {
  const progress = useKanjiStore((s) => s.progress);

  return useMemo(() => {
    const counts = getAllLevelCounts();
    let totalKanji = 0;
    let totalMastered = 0;
    let totalLearning = 0;

    const byLevel = {} as Record<JlptLevel, LevelStats>;

    for (const level of JLPT_LEVELS) {
      const chars = getStaticKanjiList(level);
      const total = counts[level];
      let mastered = 0;
      let learning = 0;

      for (const ch of chars) {
        const status = progress[ch]?.status;
        if (status === "mastered") mastered += 1;
        else if (status === "learning") learning += 1;
      }

      totalKanji += total;
      totalMastered += mastered;
      totalLearning += learning;

      byLevel[level] = {
        level,
        total,
        mastered,
        learning,
        notMastered: total - mastered,
        percentage: total > 0 ? (mastered / total) * 100 : 0,
      };
    }

    const totalNotMastered = totalKanji - totalMastered;
    const overallPercentage = totalKanji > 0 ? (totalMastered / totalKanji) * 100 : 0;

    return {
      totalKanji,
      totalMastered,
      totalLearning,
      totalNotMastered,
      overallPercentage,
      byLevel,
      levels: JLPT_LEVELS.map((lvl) => byLevel[lvl]),
    };
  }, [progress]);
}
