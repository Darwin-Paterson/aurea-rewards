import { fcfa } from "@/lib/aurea/format";
import type { Plan } from "@/lib/aurea/types";
import { Button, cn } from "@/components/aurea/ui";

export function PlanCards({
  plans,
  currentId,
  onChoose,
}: {
  plans: Plan[];
  currentId?: string | null;
  onChoose?: (plan: Plan) => void;
}) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
      {plans.map((plan) => {
        const current = plan.id === currentId;
        return (
          <article
            key={plan.id}
            className={cn(
              "flex flex-col rounded-3xl border bg-surface p-4",
              current ? "border-navy" : "border-line",
            )}
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-display text-2xl text-ink">{plan.name}</h3>
              {current ? <span className="text-xs font-medium text-muted">En cours</span> : null}
            </div>
            <p className="mt-3 font-display text-3xl tabular-nums text-ink">{fcfa(plan.priceFcfa)}</p>
            <p className="mt-2 text-sm text-muted">
              Récompense{" "}
              <span className="font-medium tabular-nums text-ink">{fcfa(plan.dailyRewardFcfa)}</span> / jour
            </p>
            <div className="flex-1" />
            <p className="mt-3 text-xs text-subtle">{plan.durationDays} jours</p>
            {onChoose ? (
              <Button className="mt-4 w-full" variant={current ? "secondary" : "primary"} onClick={() => onChoose(plan)}>
                {current ? "Renouveler" : "Choisir"}
              </Button>
            ) : null}
          </article>
        );
      })}
    </div>
  );
}
