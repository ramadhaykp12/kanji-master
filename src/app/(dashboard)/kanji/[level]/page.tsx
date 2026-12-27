import { notFound } from "next/navigation";
import { SLUG_TO_LEVEL } from "@/lib/utils";
import { KanjiLibraryView } from "@/components/kanji/kanji-library-view";

export function generateStaticParams() {
  return [
    { level: "n5" },
    { level: "n4" },
    { level: "n3" },
    { level: "n2" },
    { level: "n1" },
  ];
}

export default async function KanjiLevelPage({
  params,
}: {
  params: Promise<{ level: string }>;
}) {
  const { level } = await params;
  const numericLevel = SLUG_TO_LEVEL[level.toLowerCase()];

  if (!numericLevel) {
    notFound();
  }

  return <KanjiLibraryView level={numericLevel} />;
}
