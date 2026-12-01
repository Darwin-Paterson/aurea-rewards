import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSetUser, adminUsers } from "@/lib/aurea/api";
import { explain, fcfa, frDate } from "@/lib/aurea/format";
import { Badge, Button } from "@/components/aurea/ui";
import type { AdminUser } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/users")({ component: UsersAdmin });

function UsersAdmin() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    adminUsers()
      .then((rows) => {
        setUsers(rows);
        setError(null);
      })
      .catch((caught) => setError(explain(caught)));
  }, []);
  useEffect(() => {
    load();
  }, [load]);

  function patch(userId: string, data: { banned?: boolean }) {
    adminSetUser({ data: { userId, ...data } })
      .then(() => load())
      .catch((caught) => toast.error(explain(caught)));
  }

  return (
    <div>
      {error ? <p className="mb-3 text-danger">{error}</p> : null}
      <ul className="space-y-3">
        {users.map((user) => (
          <li key={user.userId} className="rounded-3xl border border-line bg-surface p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <p className="font-medium text-ink">{user.displayName}</p>
                <p className="break-all text-sm text-muted">{user.email}</p>
                <p className="text-sm text-muted">
                  {user.country} · {fcfa(user.balanceFcfa)}
                  {user.planName ? ` · ${user.planName} jusqu'au ${user.planEnds ? frDate(user.planEnds) : ""}` : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge tone={user.role === "admin" ? "gold" : "neutral"}>{user.role === "admin" ? "Admin" : "Membre"}</Badge>
                {user.banned ? <Badge tone="danger">Suspendu</Badge> : null}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="danger" onClick={() => patch(user.userId, { banned: !user.banned })}>
                {user.banned ? "Réactiver" : "Suspendre"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
