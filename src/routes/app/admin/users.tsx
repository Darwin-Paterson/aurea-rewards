import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { adminSetUser, adminUsers } from "@/lib/aurea/api";
import { explain, fcfa, frDate } from "@/lib/aurea/format";
import { Badge, Button, Field, Modal } from "@/components/aurea/ui";
import type { AdminUser } from "@/lib/aurea/types";

export const Route = createFileRoute("/app/admin/users")({ component: UsersAdmin });

function UsersAdmin() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState<AdminUser | null>(null);
  const [balanceInput, setBalanceInput] = useState("");
  const [balanceReason, setBalanceReason] = useState("");
  const [savingBalance, setSavingBalance] = useState(false);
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

  function openBalanceEditor(user: AdminUser) {
    setEditing(user);
    setBalanceInput(String(user.balanceFcfa));
    setBalanceReason("");
  }

  function saveBalance(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!editing) return;
    const balanceFcfa = Number(balanceInput);
    if (!Number.isSafeInteger(balanceFcfa) || balanceFcfa < 0 || balanceFcfa > 2_000_000_000) {
      toast.error("Saisissez un solde entier entre 0 et 2 000 000 000 FCFA.");
      return;
    }
    setSavingBalance(true);
    adminSetUser({ data: { userId: editing.userId, balanceFcfa, balanceReason } })
      .then(() => {
        toast.success("Solde mis à jour et modification enregistrée.");
        setEditing(null);
        load();
      })
      .catch((caught) => toast.error(explain(caught)))
      .finally(() => setSavingBalance(false));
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
                  {user.planName
                    ? ` · ${user.planName} jusqu'au ${user.planEnds ? frDate(user.planEnds) : ""}`
                    : ""}
                </p>
              </div>
              <div className="flex gap-2">
                <Badge tone={user.role === "admin" ? "gold" : "neutral"}>
                  {user.role === "admin" ? "Admin" : "Membre"}
                </Badge>
                {user.banned ? <Badge tone="danger">Suspendu</Badge> : null}
              </div>
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              <Button size="sm" variant="secondary" onClick={() => openBalanceEditor(user)}>
                Modifier le solde
              </Button>
              <Button
                size="sm"
                variant="danger"
                onClick={() => patch(user.userId, { banned: !user.banned })}
              >
                {user.banned ? "Réactiver" : "Suspendre"}
              </Button>
            </div>
          </li>
        ))}
      </ul>
      <Modal
        open={editing !== null}
        onOpenChange={(open) => !open && !savingBalance && setEditing(null)}
        title="Modifier le solde"
      >
        {editing ? (
          <form className="space-y-4" onSubmit={saveBalance}>
            <p className="text-sm text-muted">
              {editing.displayName} · {editing.email}
            </p>
            <p className="text-sm text-muted">Solde actuel : {fcfa(editing.balanceFcfa)}</p>
            <Field
              label="Nouveau solde (FCFA)"
              type="number"
              min="0"
              max="2000000000"
              step="1"
              required
              value={balanceInput}
              onChange={(event) => setBalanceInput(event.target.value)}
            />
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-muted">Motif (obligatoire)</span>
              <textarea
                className="min-h-24 w-full rounded-lg border border-line bg-paper px-3 py-2 text-ink outline-none"
                required
                minLength={3}
                maxLength={300}
                value={balanceReason}
                onChange={(event) => setBalanceReason(event.target.value)}
                placeholder="Ex. correction après vérification d’un paiement"
              />
            </label>
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                onClick={() => setEditing(null)}
                disabled={savingBalance}
              >
                Annuler
              </Button>
              <Button type="submit" disabled={savingBalance}>
                {savingBalance ? "Enregistrement…" : "Enregistrer"}
              </Button>
            </div>
          </form>
        ) : null}
      </Modal>
    </div>
  );
}
