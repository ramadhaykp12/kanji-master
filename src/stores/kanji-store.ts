"use client";

import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";
import type {
  ActivityEntry,
  JlptLevel,
  KanjiDetail,
  ProgressStatus,
  StudySession,
  UserKanjiProgress,
  UserSettings,
} from "@/types/kanji";
import { getKanjiLevel, getStaticKanjiList } from "@/lib/kanji-api";

function makeId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function buildSampleData(): {
  progress: Record<string, UserKanjiProgress>;
  sessions: StudySession[];
  activities: ActivityEntry[];
} {
  const now = Date.now();
  const progress: Record<string, UserKanjiProgress> = {};

  const n5 = getStaticKanjiList(5);
  const n4 = getStaticKanjiList(4);
  const n3 = getStaticKanjiList(3);

  const masteredN5 = n5.slice(0, 12);
  const learningN5 = n5.slice(12, 18);
  const masteredN4 = n4.slice(0, 5);
  const learningN4 = n4.slice(5, 8);
  const masteredN3 = n3.slice(0, 2);

  masteredN5.forEach((ch, idx) => {
    const ts = new Date(now - (idx * 3 + 2) * 3600_000).toISOString();
    progress[ch] = {
      character: ch,
      jlptLevel: 5,
      status: "mastered",
      masteredAt: ts,
      updatedAt: ts,
    };
  });

  learningN5.forEach((ch, idx) => {
    const ts = new Date(now - (idx + 1) * 1800_000).toISOString();
    progress[ch] = {
      character: ch,
      jlptLevel: 5,
      status: "learning",
      masteredAt: null,
      updatedAt: ts,
    };
  });

  masteredN4.forEach((ch, idx) => {
    const ts = new Date(now - (idx * 5 + 24) * 3600_000).toISOString();
    progress[ch] = {
      character: ch,
      jlptLevel: 4,
      status: "mastered",
      masteredAt: ts,
      updatedAt: ts,
    };
  });

  learningN4.forEach((ch, idx) => {
    const ts = new Date(now - (idx + 10) * 3600_000).toISOString();
    progress[ch] = {
      character: ch,
      jlptLevel: 4,
      status: "learning",
      masteredAt: null,
      updatedAt: ts,
    };
  });

  masteredN3.forEach((ch, idx) => {
    const ts = new Date(now - (idx + 48) * 3600_000).toISOString();
    progress[ch] = {
      character: ch,
      jlptLevel: 3,
      status: "mastered",
      masteredAt: ts,
      updatedAt: ts,
    };
  });

  const sessions: StudySession[] = [
    {
      id: "sample-session-1",
      jlptLevel: 5,
      mode: "random",
      totalCards: 15,
      knownCount: 12,
      unknownCount: 3,
      startedAt: new Date(now - 3 * 3600_000).toISOString(),
      completedAt: new Date(now - 2.8 * 3600_000).toISOString(),
    },
  ];

  const activities: ActivityEntry[] = [
    {
      id: "sample-act-1",
      type: "session_completed",
      jlptLevel: 5,
      summary: "Completed N5 random session (12/15 known)",
      timestamp: new Date(now - 2.8 * 3600_000).toISOString(),
    },
    ...masteredN5.slice(0, 3).map((ch, idx) => ({
      id: `sample-act-m-${idx}`,
      type: "status_change" as const,
      character: ch,
      jlptLevel: 5 as JlptLevel,
      status: "mastered" as const,
      timestamp: new Date(now - (idx * 3 + 2) * 3600_000).toISOString(),
    })),
  ];

  return { progress, sessions, activities };
}

const DEFAULT_SETTINGS: UserSettings = {
  displayName: "Guest Learner",
  email: "",
  language: "en",
  defaultMode: "random",
  defaultSessionSize: 20,
  showKeyboardHints: true,
  showExampleVocab: true,
  showStrokeHint: true,
  isAuthenticated: false,
};

interface KanjiStoreState {
  progress: Record<string, UserKanjiProgress>;
  sessions: StudySession[];
  activities: ActivityEntry[];
  settings: UserSettings;
  detailCache: Record<string, KanjiDetail>;
  activeDrawerKanji: string | null;
  hasHydrated: boolean;
  isBackendSynced: boolean;
  syncError: string | null;

  setHasHydrated: (hydrated: boolean) => void;
  setBackendSynced: (synced: boolean) => void;
  clearSyncError: () => void;
  openDrawer: (character: string) => void;
  closeDrawer: () => void;

  hydrateFromServer: (payload: {
    progress: Record<string, UserKanjiProgress>;
    sessions: StudySession[];
    profile?: {
      name: string;
      email: string;
      language?: string;
      defaultMode?: string;
      defaultSessionSize?: number;
    };
  }) => void;

  getStatus: (character: string) => ProgressStatus;
  setKanjiStatus: (character: string, status: ProgressStatus, jlptLevel?: JlptLevel) => void;
  cacheKanjiDetail: (detail: KanjiDetail) => void;
  recordSession: (session: Omit<StudySession, "id">) => void;

  updateSettings: (partial: Partial<UserSettings>) => void;
  loadSampleProgress: () => void;
  resetProgress: () => Promise<void>;
}

const safeStorage = {
  getItem: (name: string) =>
    typeof window !== "undefined" ? window.localStorage.getItem(name) : null,
  setItem: (name: string, value: string) => {
    if (typeof window !== "undefined") window.localStorage.setItem(name, value);
  },
  removeItem: (name: string) => {
    if (typeof window !== "undefined") window.localStorage.removeItem(name);
  },
};

export const useKanjiStore = create<KanjiStoreState>()(
  persist(
    (set, get) => ({
      progress: {},
      sessions: [],
      activities: [],
      settings: DEFAULT_SETTINGS,
      detailCache: {},
      activeDrawerKanji: null,
      hasHydrated: false,
      isBackendSynced: false,
      syncError: null,

      setHasHydrated: (hydrated) => set({ hasHydrated: hydrated }),
      setBackendSynced: (synced) => set({ isBackendSynced: synced }),
      clearSyncError: () => set({ syncError: null }),

      openDrawer: (character) => set({ activeDrawerKanji: character }),
      closeDrawer: () => set({ activeDrawerKanji: null }),

      hydrateFromServer: ({ progress, sessions, profile }) => {
        const derivedActivities: ActivityEntry[] = [];

        for (const s of sessions.slice(0, 6)) {
          derivedActivities.push({
            id: `srv-sess-${s.id}`,
            type: "session_completed",
            jlptLevel: s.jlptLevel,
            summary: `Completed N${s.jlptLevel} ${s.mode} session (${s.knownCount}/${s.totalCards} known)`,
            timestamp: s.completedAt ?? s.startedAt,
          });
        }

        const recentProgress = Object.values(progress)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
          .slice(0, 8);

        for (const p of recentProgress) {
          derivedActivities.push({
            id: `srv-prog-${p.character}-${p.updatedAt}`,
            type: "status_change",
            character: p.character,
            jlptLevel: p.jlptLevel,
            status: p.status,
            timestamp: p.updatedAt,
          });
        }

        derivedActivities.sort((a, b) => b.timestamp.localeCompare(a.timestamp));

        set((state) => ({
          progress,
          sessions,
          activities: derivedActivities.slice(0, 20),
          isBackendSynced: true,
          syncError: null,
          settings: profile
            ? {
                ...state.settings,
                displayName: profile.name,
                email: profile.email,
                language: profile.language === "id" ? "id" : "en",
                defaultMode:
                  profile.defaultMode === "sequential" || profile.defaultMode === "review"
                    ? profile.defaultMode
                    : "random",
                defaultSessionSize:
                  typeof profile.defaultSessionSize === "number"
                    ? profile.defaultSessionSize
                    : state.settings.defaultSessionSize,
                isAuthenticated: true,
              }
            : { ...state.settings, isAuthenticated: true },
        }));
      },

      getStatus: (character) => {
        return get().progress[character]?.status ?? "new";
      },

      setKanjiStatus: (character, status, explicitLevel) => {
        const level = explicitLevel ?? getKanjiLevel(character) ?? 5;
        const now = new Date().toISOString();
        const prevEntry = get().progress[character];
        const prevActivities = get().activities;
        const shouldSync = get().isBackendSynced;

        // 1. Optimistic UI update
        set((state) => {
          const nextProgress = { ...state.progress };

          if (status === "new") {
            delete nextProgress[character];
          } else {
            nextProgress[character] = {
              character,
              jlptLevel: level,
              status,
              masteredAt: status === "mastered" ? now : null,
              updatedAt: now,
            };
          }

          const shouldLog = prevEntry?.status !== status;
          const nextActivities = shouldLog
            ? [
                {
                  id: makeId("act"),
                  type: "status_change" as const,
                  character,
                  jlptLevel: level,
                  status,
                  timestamp: now,
                },
                ...state.activities,
              ].slice(0, 40)
            : state.activities;

          return {
            progress: nextProgress,
            activities: nextActivities,
            syncError: null,
          };
        });

        // 2. Persist to PostgreSQL backend when authenticated (rollback on failure)
        if (shouldSync) {
          fetch(`/api/kanji/${encodeURIComponent(character)}/progress`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status }),
          })
            .then(async (res) => {
              if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
              }
              const data = (await res.json()) as {
                character: string;
                jlptLevel: JlptLevel;
                status: ProgressStatus;
                masteredAt: string | null;
                updatedAt: string;
              };
              set((state) => {
                const nextProgress = { ...state.progress };
                if (data.status === "new") {
                  delete nextProgress[data.character];
                } else {
                  nextProgress[data.character] = {
                    character: data.character,
                    jlptLevel: data.jlptLevel,
                    status: data.status,
                    masteredAt: data.masteredAt,
                    updatedAt: data.updatedAt,
                  };
                }
                return { progress: nextProgress };
              });
            })
            .catch(() => {
              // Rollback optimistic change on failure
              set((state) => {
                const nextProgress = { ...state.progress };
                if (prevEntry) {
                  nextProgress[character] = prevEntry;
                } else {
                  delete nextProgress[character];
                }
                return {
                  progress: nextProgress,
                  activities: prevActivities,
                  syncError: `Failed to save progress for ${character}. Changes were reverted.`,
                };
              });
            });
        }
      },

      cacheKanjiDetail: (detail) => {
        set((state) => ({
          detailCache: {
            ...state.detailCache,
            [detail.character]: detail,
          },
        }));
      },

      recordSession: (sessionInput) => {
        const tempId = makeId("sess");
        const completedAt = sessionInput.completedAt ?? new Date().toISOString();
        const session: StudySession = {
          ...sessionInput,
          id: tempId,
          completedAt,
        };
        const shouldSync = get().isBackendSynced;

        set((state) => ({
          sessions: [session, ...state.sessions].slice(0, 30),
          activities: [
            {
              id: makeId("act"),
              type: "session_completed" as const,
              jlptLevel: session.jlptLevel,
              summary: `Completed N${session.jlptLevel} ${session.mode} session (${session.knownCount}/${session.totalCards} known)`,
              timestamp: completedAt,
            },
            ...state.activities,
          ].slice(0, 40),
        }));

        if (shouldSync) {
          fetch("/api/study-sessions", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              jlptLevel: session.jlptLevel,
              mode: session.mode,
              totalCards: session.totalCards,
              knownCount: session.knownCount,
              unknownCount: session.unknownCount,
              startedAt: session.startedAt,
              completedAt: session.completedAt,
            }),
          })
            .then(async (res) => {
              if (!res.ok) return;
              const data = (await res.json()) as { session: StudySession };
              if (data.session?.id) {
                set((state) => ({
                  sessions: state.sessions.map((s) =>
                    s.id === tempId ? { ...s, id: data.session.id } : s
                  ),
                }));
              }
            })
            .catch(() => {
              // Keep local session record if network temporarily fails
            });
        }
      },

      updateSettings: (partial) => {
        set((state) => ({
          settings: {
            ...state.settings,
            ...partial,
          },
        }));
      },

      loadSampleProgress: () => {
        const sample = buildSampleData();
        set({
          progress: sample.progress,
          sessions: sample.sessions,
          activities: sample.activities,
        });
      },

      resetProgress: async () => {
        const shouldSync = get().isBackendSynced;
        if (shouldSync) {
          const res = await fetch("/api/progress/reset", { method: "POST" });
          if (!res.ok) {
            set({ syncError: "Failed to reset progress on server." });
            throw new Error("Failed to reset progress on server.");
          }
        }
        set({
          progress: {},
          sessions: [],
          activities: [],
          syncError: null,
        });
      },
    }),
    {
      name: "kanji-master-state-v1",
      storage: createJSONStorage(() => safeStorage),
      partialize: (state) => ({
        progress: state.progress,
        sessions: state.sessions,
        activities: state.activities,
        settings: state.settings,
        detailCache: state.detailCache,
      }),
      onRehydrateStorage: () => (state) => {
        state?.setHasHydrated(true);
      },
    }
  )
);
