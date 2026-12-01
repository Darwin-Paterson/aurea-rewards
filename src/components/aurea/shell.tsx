import { Link } from "@tanstack/react-router";
import { Bell, History, Hotel, Layers, Shield, UserRound, Wallet } from "lucide-react";
import type { ReactNode } from "react";
import { UserButton } from "@/lib/auth/gates";
import { markNotificationsRead } from "@/lib/aurea/api";
import { fcfa, frDateTime } from "@/lib/aurea/format";
import { ThemeToggle, Wordmark } from "@/components/aurea/brand";
import { useAurea } from "@/components/aurea/provider";

const NAV = [
  { to: "/app", label: "Aujourd'hui", short: "Jour", icon: Hotel, exact: true },
  { to: "/app/history", label: "Historique", short: "Avis", icon: History, exact: false },
  { to: "/app/plans", label: "Forfaits", short: "Forfaits", icon: Layers, exact: false },
  { to: "/app/wallet", label: "Portefeuille", short: "Gains", icon: Wallet, exact: false },
  { to: "/app/profile", label: "Profil", short: "Profil", icon: UserRound, exact: false },
] as const;

export function BlockSkeleton() {
  return (
    <div className="animate-pulse space-y-4">
      <div className="h-8 w-48 rounded-lg bg-paper-2" />
      <div className="h-24 rounded-3xl bg-paper-2" />
      <div className="grid gap-4 md:grid-cols-2">
        <div className="h-80 rounded-3xl bg-paper-2" />
        <div className="h-80 rounded-3xl bg-paper-2" />
      </div>
    </div>
  );
}

function Notices() {
  const { home, refresh } = useAurea();
  if (!home) return <span className="size-11" />;
  return (
    <details className="relative">
      <summary
        className="relative grid size-11 cursor-pointer place-items-center rounded-lg text-ink hover:bg-paper-2"
        aria-label="Notifications"
      >
        <Bell className="size-5" />
        {home.unread > 0 ? <span className="absolute right-2 top-2 size-2 rounded-full bg-gold" /> : null}
      </summary>
      <div className="absolute right-0 z-40 mt-2 w-80 max-w-[calc(100vw-2rem)] rounded-3xl border border-line bg-surface p-3">
        {home.notifications.length === 0 ? (
          <p className="px-2 py-4 text-sm text-muted">Rien de nouveau.</p>
        ) : (
          <ul className="max-h-80 space-y-3 overflow-y-auto">
            {home.notifications.map((note) => (
              <li key={note.id} className="rounded-lg px-2 py-1">
                <p className="text-sm font-medium text-ink">{note.title}</p>
                <p className="text-sm text-muted">{note.body}</p>
                <p className="text-xs text-subtle">{frDateTime(note.createdAt)}</p>
              </li>
            ))}
          </ul>
        )}
        {home.unread > 0 ? (
          <button
            type="button"
            className="mt-2 h-11 w-full rounded-lg text-sm text-ink hover:bg-paper-2"
            onClick={() => {
              void markNotificationsRead().then(() => refresh());
            }}
          >
            Marquer comme lu
          </button>
        ) : null}
      </div>
    </details>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { home } = useAurea();
  return (
    <div className="min-h-screen md:flex">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-line bg-surface px-3 py-6 md:flex">
        <Link to="/" className="px-3">
          <Wordmark />
        </Link>
        <nav className="mt-8 flex flex-1 flex-col gap-1">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: item.exact }}
              className="flex h-11 items-center gap-3 rounded-lg px-3 text-sm"
              activeProps={{ className: "bg-paper-2 text-ink" }}
              inactiveProps={{ className: "text-muted" }}
            >
              <item.icon className="size-5" />
              {item.label}
            </Link>
          ))}
          {home?.profile.role === "admin" ? (
            <Link
              to="/app/admin"
              className="mt-2 flex h-11 items-center gap-3 rounded-lg px-3 text-sm"
              activeProps={{ className: "bg-paper-2 text-ink" }}
              inactiveProps={{ className: "text-muted" }}
            >
              <Shield className="size-5" />
              Administration
            </Link>
          ) : null}
        </nav>
        <div className="border-t border-line px-3 pt-4">
          <UserButton />
        </div>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-line bg-paper px-4 py-2 md:px-8">
          <Link to="/app" className="md:hidden">
            <Wordmark />
          </Link>
          <p className="hidden text-sm text-muted md:block">
            {home?.plan ? `${home.plan.name} · ${home.plan.daysLeft} j` : "Aucun forfait actif"}
          </p>
          <div className="ml-auto flex items-center gap-1">
            <Link to="/app/wallet" className="px-2 text-sm font-medium tabular-nums text-ink">
              {home ? fcfa(home.profile.balanceFcfa) : "—"}
            </Link>
            <Notices />
            <ThemeToggle />
          </div>
        </header>
        <main className="mx-auto w-full max-w-5xl px-4 py-6 pb-28 md:px-8 md:pb-12">{children}</main>
      </div>
      <nav className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] md:hidden">
        {NAV.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            activeOptions={{ exact: item.exact }}
            className="flex h-16 flex-col items-center justify-center gap-1 text-xs"
            activeProps={{ className: "text-ink" }}
            inactiveProps={{ className: "text-muted" }}
          >
            <item.icon className="size-5" />
            {item.short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
