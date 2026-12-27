import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { FlashcardsView } from "@/components/flashcards/flashcards-view";

export default function FlashcardsPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center text-zinc-400">
          <Loader2 className="h-5 w-5 animate-spin" />
        </div>
      }
    >
      <FlashcardsView />
    </Suspense>
  );
}
