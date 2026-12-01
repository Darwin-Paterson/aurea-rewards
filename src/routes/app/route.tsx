import { Outlet, createFileRoute } from "@tanstack/react-router";
import { RedirectToSignIn } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AppShell, BlockSkeleton } from "@/components/aurea/shell";
import { useAurea } from "@/components/aurea/provider";

export const Route = createFileRoute("/app")({ component: AppLayout });

function AppLayout() {
  const { user, isPending } = useCurrentUserState();
  const { home, loading, error } = useAurea();
  if (isPending || (user && loading && !home)) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-10">
        <BlockSkeleton />
      </main>
    );
  }
  if (!user) return <RedirectToSignIn />;
  return (
    <AppShell>
      {error && !home ? <p className="text-danger">{error}</p> : <Outlet />}
    </AppShell>
  );
}
