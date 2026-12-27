"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  AlertTriangle,
  Check,
  Database,
  Globe,
  Layers,
  LogIn,
  LogOut,
  RotateCcw,
  Trash2,
  User,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted } from "@/hooks/use-kanji-stats";
import type { LanguageCode, StudyMode } from "@/types/kanji";

export default function SettingsPage() {
  const { data: session, update: updateSession } = useSession();
  const mounted = useIsMounted();
  const settings = useKanjiStore((s) => s.settings);
  const isBackendSynced = useKanjiStore((s) => s.isBackendSynced);
  const updateSettings = useKanjiStore((s) => s.updateSettings);
  const resetProgress = useKanjiStore((s) => s.resetProgress);
  const loadSampleProgress = useKanjiStore((s) => s.loadSampleProgress);

  const lang = mounted ? settings.language : "en";
  const t = getText(lang);
  const isAuthenticated = Boolean(session?.user?.id);

  const [nameInput, setNameInput] = useState(settings.displayName);
  const [emailInput, setEmailInput] = useState(settings.email);
  const [savedNotice, setSavedNotice] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [resetting, setResetting] = useState(false);

  useEffect(() => {
    setNameInput(settings.displayName);
    setEmailInput(settings.email);
  }, [settings.displayName, settings.email]);

  const persistPrefs = async (partial: {
    name?: string;
    email?: string;
    language?: LanguageCode;
    defaultMode?: StudyMode;
    defaultSessionSize?: number;
  }) => {
    if (!isAuthenticated) return true;
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(partial),
    });
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      setSaveError(data.error ?? "Failed to save changes.");
      return false;
    }
    return true;
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaveError(null);
    const nextName = nameInput.trim() || "Kenji Learner";
    const nextEmail = emailInput.trim().toLowerCase();

    if (isAuthenticated) {
      const ok = await persistPrefs({ name: nextName, email: nextEmail });
      if (!ok) return;
      await updateSession({ name: nextName, email: nextEmail });
    }

    updateSettings({ displayName: nextName, email: nextEmail });
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await resetProgress();
      setShowResetModal(false);
    } catch {
      setSaveError("Failed to reset progress on server.");
    } finally {
      setResetting(false);
    }
  };

  const handleLogout = async () => {
    updateSettings({ isAuthenticated: false });
    await signOut({ callbackUrl: "/login" });
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
          {t.settings.title}
        </h1>
        <p className="mt-1 text-sm text-zinc-500">{t.settings.subtitle}</p>
      </div>

      {/* User Profile */}
      <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <User className="h-4 w-4 text-zinc-500" />
          <h2 className="text-base font-semibold text-zinc-900">
            {t.settings.profileTitle}
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">{t.settings.profileDesc}</p>

        <form onSubmit={handleSaveProfile} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-zinc-700">
                {t.settings.displayName}
              </label>
              <input
                type="text"
                value={nameInput}
                onChange={(e) => setNameInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/5"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-zinc-700">
                {t.settings.email}
              </label>
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3.5 py-2.5 text-sm text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-zinc-900/5"
              />
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="submit"
              className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
            >
              {t.settings.saveProfile}
            </button>
            {savedNotice && (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                {t.settings.savedToast}
              </span>
            )}
            {saveError && (
              <span className="text-xs font-medium text-rose-600">{saveError}</span>
            )}
          </div>
        </form>
      </section>

      {/* Language */}
      <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <Globe className="h-4 w-4 text-zinc-500" />
          <h2 className="text-base font-semibold text-zinc-900">
            {t.settings.langTitle}
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">{t.settings.langDesc}</p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {(
            [
              { code: "en", label: "English" },
              { code: "id", label: "Bahasa Indonesia" },
            ] as { code: LanguageCode; label: string }[]
          ).map((item) => (
            <button
              key={item.code}
              type="button"
              onClick={() => {
                updateSettings({ language: item.code });
                void persistPrefs({ language: item.code });
              }}
              className={cn(
                "rounded-xl px-4 py-2 text-sm font-medium transition-colors",
                lang === item.code
                  ? "bg-zinc-900 text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
              )}
            >
              {item.label}
            </button>
          ))}
        </div>
      </section>

      {/* Flashcard Preferences */}
      <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <Layers className="h-4 w-4 text-zinc-500" />
          <h2 className="text-base font-semibold text-zinc-900">
            {t.settings.flashcardPrefsTitle}
          </h2>
        </div>

        <div className="mt-5 space-y-5">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="text-xs font-medium text-zinc-700">
                {t.settings.defaultMode}
              </label>
              <select
                value={settings.defaultMode}
                onChange={(e) => {
                  const defaultMode = e.target.value as StudyMode;
                  updateSettings({ defaultMode });
                  void persistPrefs({ defaultMode });
                }}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 py-2.5 text-sm text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none"
              >
                <option value="random">{t.flashcards.modes.random.label}</option>
                <option value="sequential">{t.flashcards.modes.sequential.label}</option>
                <option value="review">{t.flashcards.modes.review.label}</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-700">
                {t.settings.defaultSize}
              </label>
              <select
                value={settings.defaultSessionSize}
                onChange={(e) => {
                  const defaultSessionSize = Number(e.target.value);
                  updateSettings({ defaultSessionSize });
                  void persistPrefs({ defaultSessionSize });
                }}
                className="mt-1.5 w-full rounded-xl border border-zinc-200 bg-zinc-50/50 px-3 py-2.5 text-sm text-zinc-900 focus:border-zinc-400 focus:bg-white focus:outline-none"
              >
                <option value={10}>10 cards</option>
                <option value={20}>20 cards</option>
                <option value={30}>30 cards</option>
                <option value={50}>50 cards</option>
                <option value={0}>{t.flashcards.allCards}</option>
              </select>
            </div>
          </div>

          <div className="space-y-3 border-t border-zinc-100 pt-4">
            {[
              {
                key: "showKeyboardHints" as const,
                label: t.settings.showHints,
                value: settings.showKeyboardHints,
              },
              {
                key: "showExampleVocab" as const,
                label: t.settings.showVocab,
                value: settings.showExampleVocab,
              },
              {
                key: "showStrokeHint" as const,
                label: t.settings.showStrokes,
                value: settings.showStrokeHint,
              },
            ].map((toggle) => (
              <label
                key={toggle.key}
                className="flex cursor-pointer items-center justify-between gap-4 py-1"
              >
                <span className="text-sm text-zinc-700">{toggle.label}</span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={toggle.value}
                  onClick={() => updateSettings({ [toggle.key]: !toggle.value })}
                  className={cn(
                    "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors",
                    toggle.value ? "bg-emerald-600" : "bg-zinc-200"
                  )}
                >
                  <span
                    className={cn(
                      "inline-block h-4 w-4 transform rounded-full bg-white shadow-xs transition-transform",
                      toggle.value ? "translate-x-6" : "translate-x-1"
                    )}
                  />
                </button>
              </label>
            ))}
          </div>
        </div>
      </section>

      {/* Data Management */}
      <section className="rounded-3xl border border-zinc-200/80 bg-white p-5 sm:p-6">
        <div className="flex items-center gap-2.5">
          <Database className="h-4 w-4 text-zinc-500" />
          <h2 className="text-base font-semibold text-zinc-900">
            {t.settings.dataTitle}
          </h2>
        </div>
        <p className="mt-1 text-xs text-zinc-500">
          {mounted && isBackendSynced
            ? "Connected to PostgreSQL (Docker). Progress and sessions are saved per account."
            : "Guest mode — progress is stored locally. Sign in to sync with PostgreSQL."}
        </p>

        <div className="mt-4 flex flex-wrap gap-2.5">
          {!isBackendSynced && (
            <button
              type="button"
              onClick={loadSampleProgress}
              className="inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <RotateCcw className="h-4 w-4" />
              {t.settings.loadSampleBtn}
            </button>
          )}

          <button
            type="button"
            onClick={() => setShowResetModal(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-medium text-rose-700 hover:bg-rose-100"
          >
            <Trash2 className="h-4 w-4" />
            {t.settings.resetBtn}
          </button>

          {mounted && isAuthenticated ? (
            <button
              type="button"
              onClick={handleLogout}
              className="ml-auto inline-flex items-center gap-2 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <LogOut className="h-4 w-4" />
              {t.settings.logoutBtn}
            </button>
          ) : (
            <Link
              href="/login"
              className="ml-auto inline-flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800"
            >
              <LogIn className="h-4 w-4" />
              {t.nav.login}
            </Link>
          )}
        </div>
      </section>

      {/* Confirmation Modal for Reset Progress */}
      {showResetModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div
            className="fixed inset-0 bg-zinc-900/40 backdrop-blur-[2px]"
            onClick={() => setShowResetModal(false)}
          />
          <div className="relative z-10 w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-50 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <h3 className="mt-4 text-lg font-semibold text-zinc-900">
              {t.settings.resetConfirmTitle}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-zinc-500">
              {t.settings.resetConfirmDesc}
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowResetModal(false)}
                className="rounded-xl border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
              >
                {t.settings.cancel}
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleConfirmReset}
                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
              >
                {resetting ? "Resetting..." : t.settings.confirmReset}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
