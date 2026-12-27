"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import {
  LayoutDashboard,
  Layers,
  BookOpen,
  BarChart3,
  Settings,
  Menu,
  X,
  LogIn,
  AlertCircle,
  Database,
} from "lucide-react";
import { useSession } from "next-auth/react";
import { cn, formatPercent } from "@/lib/utils";
import { getText } from "@/lib/i18n";
import { useKanjiStore } from "@/stores/kanji-store";
import { useIsMounted, useKanjiStats } from "@/hooks/use-kanji-stats";
import { KanjiDetailDrawer } from "@/components/kanji/kanji-detail-drawer";

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const mounted = useIsMounted();
  const language = useKanjiStore((s) => s.settings.language);
  const { data: session } = useSession();
  const displayName = useKanjiStore((s) => s.settings.displayName);
  const email = useKanjiStore((s) => s.settings.email);
  const isBackendSynced = useKanjiStore((s) => s.isBackendSynced);
  const syncError = useKanjiStore((s) => s.syncError);
  const clearSyncError = useKanjiStore((s) => s.clearSyncError);
  const stats = useKanjiStats();
  const isAuthenticated = Boolean(session?.user?.id);
  const shownName = session?.user?.name ?? displayName;
  const shownEmail = session?.user?.email ?? email;

  const t = getText(mounted ? language : "en");

  const navItems = [
    {
      href: "/",
      label: t.nav.dashboard,
      icon: LayoutDashboard,
      isActive: pathname === "/",
    },
    {
      href: "/flashcards",
      label: t.nav.flashcards,
      icon: Layers,
      isActive: pathname.startsWith("/flashcards"),
    },
    {
      href: "/kanji/n5",
      label: t.nav.library,
      icon: BookOpen,
      isActive: pathname.startsWith("/kanji"),
    },
    {
      href: "/progress",
      label: t.nav.progress,
      icon: BarChart3,
      isActive: pathname.startsWith("/progress"),
    },
    {
      href: "/settings",
      label: t.nav.settings,
      icon: Settings,
      isActive: pathname.startsWith("/settings"),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FAFAFA] text-zinc-900">
      {/* Desktop Sidebar */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 flex-col border-r border-zinc-200/80 bg-white lg:flex">
        {/* Brand */}
        <div className="flex h-16 items-center gap-3 border-b border-zinc-100 px-5">
          <Link href="/" className="flex items-center gap-3 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-zinc-900 text-white font-jp text-lg font-bold shadow-sm transition-transform group-hover:scale-105">
              漢
            </div>
            <div className="leading-tight">
              <div className="text-[15px] font-semibold tracking-tight text-zinc-900">
                Kanji Master
              </div>
              <div className="text-[11px] font-medium text-zinc-500">
                {t.brandSubtitle}
              </div>
            </div>
          </Link>
        </div>

        {/* Navigation */}
        <nav className="flex-1 space-y-1 px-3 py-5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all",
                  item.isActive
                    ? "bg-zinc-900 text-white shadow-sm"
                    : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                )}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mastery Summary Pill */}
        <div className="mx-3 mb-3 rounded-2xl border border-zinc-200/80 bg-zinc-50/80 p-3.5">
          <div className="flex items-center justify-between text-xs font-medium text-zinc-600">
            <span>{t.dashboard.overallMastery}</span>
            <span className="font-semibold text-emerald-700" suppressHydrationWarning>
              {mounted ? formatPercent(stats.totalMastered, stats.totalKanji) : "—"}
            </span>
          </div>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-zinc-200/80">
            <div
              className="h-full rounded-full bg-emerald-500 transition-all duration-500"
              style={{
                width: mounted ? `${Math.max(stats.overallPercentage, stats.totalMastered > 0 ? 2 : 0)}%` : "0%",
              }}
            />
          </div>
          <div className="mt-2 flex items-center justify-between text-[11px] text-zinc-500" suppressHydrationWarning>
            <span>
              {mounted ? `${stats.totalMastered} / ${stats.totalKanji}` : "— / 2211"}
            </span>
            <span
              className={cn(
                "inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium",
                mounted && isBackendSynced
                  ? "bg-emerald-100/80 text-emerald-700"
                  : "bg-zinc-200/80 text-zinc-600"
              )}
            >
              <Database className="h-2.5 w-2.5" />
              {mounted && isBackendSynced ? "Synced" : "Local"}
            </span>
          </div>
        </div>

        {/* User Footer */}
        <div className="border-t border-zinc-100 p-3">
          {mounted && isAuthenticated ? (
            <Link
              href="/settings"
              className="flex items-center gap-3 rounded-xl px-2.5 py-2 transition-colors hover:bg-zinc-100"
            >
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800">
                {shownName.slice(0, 2).toUpperCase()}
              </div>
              <div className="min-w-0 flex-1">
                <div className="truncate text-xs font-semibold text-zinc-900">
                  {shownName}
                </div>
                <div className="truncate text-[11px] text-zinc-500">{shownEmail}</div>
              </div>
            </Link>
          ) : (
            <Link
              href="/login"
              className="flex items-center justify-center gap-2 rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t.nav.login}
            </Link>
          )}
        </div>
      </aside>

      {/* Mobile Top Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-zinc-200/80 bg-white/95 px-4 backdrop-blur lg:hidden">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white font-jp text-base font-bold">
            漢
          </div>
          <span className="text-sm font-semibold tracking-tight text-zinc-900">
            Kanji Master
          </span>
        </Link>
        <button
          type="button"
          onClick={() => setMobileOpen((v) => !v)}
          className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-zinc-900/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="fixed inset-y-0 left-0 flex w-72 flex-col bg-white shadow-xl">
            <div className="flex h-14 items-center justify-between border-b border-zinc-100 px-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-white font-jp text-base font-bold">
                  漢
                </div>
                <span className="text-sm font-semibold">Kanji Master</span>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100"
                aria-label="Close menu"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <nav className="flex-1 space-y-1 p-3">
              {navItems.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={cn(
                      "flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium",
                      item.isActive
                        ? "bg-zinc-900 text-white"
                        : "text-zinc-600 hover:bg-zinc-100"
                    )}
                  >
                    <Icon className="h-[18px] w-[18px]" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
            <div className="border-t border-zinc-100 p-4 text-xs text-zinc-500">
              {t.previewHint}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content */}
      <main className="lg:pl-64 pb-20 lg:pb-10">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          {mounted && syncError && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{syncError}</span>
              </div>
              <button
                type="button"
                onClick={clearSyncError}
                className="rounded-lg p-1 text-rose-600 hover:bg-rose-100"
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav */}
      <nav className="fixed inset-x-0 bottom-0 z-20 flex items-center justify-around border-t border-zinc-200/80 bg-white/95 px-1 py-1.5 backdrop-blur lg:hidden">
        {navItems.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                "flex min-w-0 flex-1 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[10px] font-medium transition-colors",
                item.isActive ? "text-zinc-900" : "text-zinc-400 hover:text-zinc-700"
              )}
            >
              <Icon className={cn("h-5 w-5", item.isActive && "stroke-[2.25]")} />
              <span className="truncate max-w-full px-1">{item.label}</span>
            </Link>
          );
        })}
      </nav>

      {/* Global Kanji Detail Drawer */}
      <KanjiDetailDrawer />
    </div>
  );
}
