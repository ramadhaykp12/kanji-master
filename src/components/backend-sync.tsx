"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useKanjiStore } from "@/stores/kanji-store";
import type { StudySession, UserKanjiProgress } from "@/types/kanji";

export function BackendSync() {
  const { data: session, status } = useSession();
  const hydrateFromServer = useKanjiStore((s) => s.hydrateFromServer);
  const setBackendSynced = useKanjiStore((s) => s.setBackendSynced);
  const updateSettings = useKanjiStore((s) => s.updateSettings);
  const lastSyncedUserId = useRef<string | null>(null);

  useEffect(() => {
    if (status === "loading") return;

    if (status === "unauthenticated" || !session?.user?.id) {
      lastSyncedUserId.current = null;
      setBackendSynced(false);
      updateSettings({ isAuthenticated: false });
      return;
    }

    if (lastSyncedUserId.current === session.user.id) return;
    lastSyncedUserId.current = session.user.id;

    let cancelled = false;
    async function syncAll() {
      try {
        const [progRes, sessRes, profileRes] = await Promise.all([
          fetch("/api/kanji/progress"),
          fetch("/api/study-sessions"),
          fetch("/api/user/profile"),
        ]);

        if (cancelled) return;

        if (!progRes.ok || !sessRes.ok) {
          setBackendSynced(false);
          return;
        }

        const progJson = (await progRes.json()) as {
          progress: Record<string, UserKanjiProgress>;
        };
        const sessJson = (await sessRes.json()) as {
          sessions: StudySession[];
        };
        const profileJson = profileRes.ok
          ? ((await profileRes.json()) as {
              user: {
                name: string;
                email: string;
                language: string;
                defaultMode: string;
                defaultSessionSize: number;
              };
            })
          : null;

        hydrateFromServer({
          progress: progJson.progress ?? {},
          sessions: sessJson.sessions ?? [],
          profile: profileJson?.user,
        });
      } catch {
        if (!cancelled) {
          setBackendSynced(false);
        }
      }
    }

    syncAll();
    return () => {
      cancelled = true;
    };
  }, [session?.user?.id, status, hydrateFromServer, setBackendSynced, updateSettings]);

  return null;
}
