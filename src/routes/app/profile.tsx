import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { UserButton } from "@/lib/auth/gates";
import { getReferralSummary, updateProfile } from "@/lib/aurea/api";
import type { ReferralSummary } from "@/lib/aurea/types";
import { COUNTRIES, explain, fcfa } from "@/lib/aurea/format";
import { useAurea, useHome } from "@/components/aurea/provider";
import { Badge, Button, Field, PageHead, SelectField, buttonVariants } from "@/components/aurea/ui";

export const Route = createFileRoute("/app/profile")({ component: ProfilePage });

function ProfilePage() {
  const home = useHome();
  const { refresh } = useAurea();
  const [displayName, setDisplayName] = useState(home.profile.displayName);
  const [country, setCountry] = useState(home.profile.country);
  const [photoUrl, setPhotoUrl] = useState(home.profile.photoUrl ?? "");
  const [busy, setBusy] = useState(false);
  const [referral, setReferral] = useState<ReferralSummary | null>(null);
  const [referralBusy, setReferralBusy] = useState(false);
  const countries = COUNTRIES.includes(country) ? COUNTRIES : [country, ...COUNTRIES];

  useEffect(() => {
    getReferralSummary().then(setReferral).catch((error) => toast.error(explain(error)));
  }, []);

  return (
    <div>
      <PageHead title="Profil" />
      <div className="grid gap-4 lg:grid-cols-[1.2fr_0.8fr]">
        <form
          className="space-y-4 rounded-3xl border border-line bg-surface p-4"
          onSubmit={(event) => {
            event.preventDefault();
            setBusy(true);
            updateProfile({ data: { displayName, country, photoUrl } })
              .then(async () => {
                await refresh();
                toast.success("Profil mis à jour");
              })
              .catch((error) => toast.error(explain(error)))
              .finally(() => setBusy(false));
          }}
        >
          <div className="flex items-center gap-3">
            {home.profile.photoUrl ? (
              <img src={home.profile.photoUrl} alt="" className="size-14 rounded-full object-cover" />
            ) : (
              <span className="grid size-14 place-items-center rounded-full bg-paper-2 font-display text-xl">
                {home.profile.displayName.slice(0, 1)}
              </span>
            )}
            <div>
              <p className="font-medium text-ink">{home.profile.email}</p>
              <p className="text-sm text-muted">{home.profile.role === "admin" ? "Administrateur" : "Membre"}</p>
            </div>
          </div>
          <Field label="Nom" value={displayName} onChange={(event) => setDisplayName(event.target.value)} required minLength={2} />
          <SelectField label="Pays" value={country} onChange={(event) => setCountry(event.target.value)}>
            {countries.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </SelectField>
          <Field
            label="Photo (lien https)"
            value={photoUrl}
            onChange={(event) => setPhotoUrl(event.target.value)}
            placeholder="https://"
          />
          <Button type="submit" disabled={busy}>
            {busy ? "Enregistrement…" : "Enregistrer"}
          </Button>
        </form>
        <aside className="space-y-4">
          <div className="rounded-3xl border border-line bg-surface p-4">
            <p className="text-sm text-muted">Solde</p>
            <p className="font-display text-3xl tabular-nums">{fcfa(home.profile.balanceFcfa)}</p>
            <p className="mt-3 text-sm text-muted">{home.totals.ratings} avis · {fcfa(home.totals.earnedFcfa)} gagnés</p>
            <p className="text-sm text-muted">Série actuelle : {home.streak} jour{home.streak > 1 ? "s" : ""}</p>
          </div>
          <div className="rounded-3xl border border-line bg-surface p-4">
            <h2 className="font-display text-2xl">Parrainage</h2>
            <p className="mt-3 text-sm text-muted">Votre code</p>
            <p className="font-display text-2xl tracking-widest text-ink">{referral?.code ?? "…"}</p>
            <div className="mt-3 flex items-center justify-between gap-3 text-sm">
              <span>{referral?.referredCount ?? 0} filleul{referral?.referredCount === 1 ? "" : "s"}</span>
              <span className="font-medium tabular-nums">{fcfa(referral?.earnedFcfa ?? 0)} gagnés</span>
            </div>
            <Button
              type="button"
              variant="secondary"
              className="mt-4 w-full"
              disabled={!referral || referralBusy}
              onClick={async () => {
                if (!referral) return;
                setReferralBusy(true);
                try {
                  await navigator.clipboard.writeText(`${window.location.origin}/login?ref=${encodeURIComponent(referral.code)}`);
                  toast.success("Lien de parrainage copié");
                } catch {
                  toast.error("Impossible de copier le lien. Vous pouvez partager votre code manuellement.");
                } finally {
                  setReferralBusy(false);
                }
              }}
            >
              {referralBusy ? "Copie…" : "Copier mon lien de parrainage"}
            </Button>
          </div>
          <div className="rounded-3xl border border-line bg-surface p-4">
            <h2 className="font-display text-2xl">Distinctions</h2>
            <ul className="mt-3 space-y-3">
              {home.badges.map((badge) => (
                <li key={badge.id} className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-medium text-ink">{badge.name}</p>
                    <p className="text-sm text-muted">{badge.detail}</p>
                  </div>
                  <Badge tone={badge.earned ? "ok" : "neutral"}>{badge.earned ? "Obtenu" : "À venir"}</Badge>
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-3xl border border-line bg-surface p-4">
            <UserButton />
            {home.profile.role === "admin" ? (
              <Link to="/app/admin" className={`${buttonVariants({ variant: "secondary" })} mt-4 w-full`}>
                Administration
              </Link>
            ) : null}
          </div>
        </aside>
      </div>
    </div>
  );
}
