import { Link, Outlet, createFileRoute } from "@tanstack/react-router";
import { useHome } from "@/components/aurea/provider";
import { buttonVariants } from "@/components/aurea/ui";

export const Route = createFileRoute("/app/admin")({ component: AdminLayout });

const TABS = [
  { to: "/app/admin", label: "Vue", exact: true },
  { to: "/app/admin/hotels", label: "Hôtels", exact: false },
  { to: "/app/admin/lineup", label: "Du jour", exact: false },
  { to: "/app/admin/users", label: "Membres", exact: false },
  { to: "/app/admin/finance", label: "Flux", exact: false },
  { to: "/app/admin/ratings", label: "Avis", exact: false },
] as const;

function AdminLayout() {
  const home = useHome();
  if (home.profile.role !== "admin") {
    return (
      <div>
        <h1 className="font-display text-4xl">Administration</h1>
        <p className="mt-2 text-muted">Ce compte n'a pas l'accès.</p>
        <Link to="/app" className={`${buttonVariants({ variant: "secondary" })} mt-4`}>
          Retour
        </Link>
      </div>
    );
  }
  return (
    <div>
      <h1 className="font-display text-4xl tracking-tight">Administration</h1>
      <nav className="mt-4 flex gap-2 overflow-x-auto pb-2">
        {TABS.map((tab) => (
          <Link
            key={tab.to}
            to={tab.to}
            activeOptions={{ exact: tab.exact }}
            className="flex h-11 shrink-0 items-center rounded-lg px-3 text-sm"
            activeProps={{ className: "bg-paper-2 text-ink" }}
            inactiveProps={{ className: "text-muted" }}
          >
            {tab.label}
          </Link>
        ))}
      </nav>
      <div className="mt-6">
        <Outlet />
      </div>
    </div>
  );
}
