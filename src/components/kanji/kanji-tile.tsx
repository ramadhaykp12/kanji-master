"use client";

import { Check, Clock } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ProgressStatus } from "@/types/kanji";

interface KanjiTileProps {
  character: string;
  status: ProgressStatus;
  meaning?: string;
  onClick: () => void;
  size?: "sm" | "md";
}

export function KanjiTile({
  character,
  status,
  meaning,
  onClick,
  size = "md",
}: KanjiTileProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group relative flex flex-col items-center justify-center rounded-2xl border bg-white text-center transition-all duration-150 focus:outline-none focus:ring-2 focus:ring-zinc-900/15",
        size === "md" ? "aspect-square p-2" : "h-14 w-14 p-1.5",
        status === "mastered" &&
          "border-emerald-400/90 bg-emerald-50/40 shadow-[0_1px_2px_rgba(16,185,129,0.08)] hover:border-emerald-500 hover:bg-emerald-50/70",
        status === "learning" &&
          "border-amber-300 bg-amber-50/35 hover:border-amber-400 hover:bg-amber-50/70",
        status === "new" &&
          "border-zinc-200/90 hover:border-zinc-400 hover:shadow-sm"
      )}
      aria-label={`Kanji ${character}${meaning ? `, ${meaning}` : ""}, status ${status}`}
    >
      {/* Status Indicator */}
      {status === "mastered" && (
        <span
          className={cn(
            "absolute right-1.5 top-1.5 flex items-center justify-center rounded-full bg-emerald-500 text-white shadow-sm",
            size === "md" ? "h-4 w-4" : "h-3.5 w-3.5 right-1 top-1"
          )}
        >
          <Check className={size === "md" ? "h-2.5 w-2.5 stroke-[3]" : "h-2 w-2 stroke-[3]"} />
        </span>
      )}
      {status === "learning" && (
        <span
          className={cn(
            "absolute right-1.5 top-1.5 flex items-center justify-center rounded-full bg-amber-400 text-white shadow-sm",
            size === "md" ? "h-4 w-4" : "h-3.5 w-3.5 right-1 top-1"
          )}
        >
          <Clock className={size === "md" ? "h-2.5 w-2.5 stroke-[2.75]" : "h-2 w-2 stroke-[2.75]"} />
        </span>
      )}

      {/* Character */}
      <span
        className={cn(
          "font-jp font-medium leading-none text-zinc-900 transition-transform duration-150 group-hover:scale-105",
          size === "md" ? "text-3xl sm:text-[34px]" : "text-2xl"
        )}
      >
        {character}
      </span>

      {/* Optional meaning preview */}
      {size === "md" && meaning && (
        <span className="mt-2 line-clamp-1 max-w-full px-1 text-[10px] font-medium text-zinc-500">
          {meaning}
        </span>
      )}
    </button>
  );
}
