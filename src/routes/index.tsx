import { Link, createFileRoute } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getLanding } from "@/lib/aurea/api";
import { frDate } from "@/lib/aurea/format";
import { ThemeToggle, Wordmark } from "@/components/aurea/brand";
import { PlanCards } from "@/components/aurea/plan-cards";
import { buttonVariants } from "@/components/aurea/ui";

export const Route = createFileRoute("/")({
  loader: () => getLanding(),
  component: Home,
});

function AuthCta({ large = false }: { large?: boolean }) {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <div className={large ? "h-12 w-44 rounded-lg bg-paper-2" : "h-11 w-28 rounded-lg bg-paper-2"} />;
  if (user) {
    return (
      <Link to="/app" className={buttonVariants({ size: large ? "lg" : "md" })}>
        Tableau de bord
      </Link>
    );
  }
  return (
    <Link to="/login" className={buttonVariants({ size: large ? "lg" : "md" })}>
      {large ? "Créer un compte" : "Connexion"}
    </Link>
  );
}

function Home() {
  const data = Route.useLoaderData();
  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4 md:px-8">
        <Wordmark />
        <div className="flex items-center gap-2">
          <a href="#forfaits" className="hidden h-11 items-center px-3 text-sm text-muted hover:text-ink sm:inline-flex">
            Forfaits
          </a>
          <ThemeToggle />
          <AuthCta />
        </div>
      </header>
      <main>
        <section className="mx-auto grid max-w-6xl items-end gap-10 px-4 pb-16 pt-8 md:grid-cols-2 md:px-8 md:pt-16">
          <div>
            <p className="text-sm font-medium text-muted">{frDate(data.today)}</p>
            <h1 className="mt-3 max-w-xl font-display text-5xl tracking-tight text-ink md:text-6xl">
              Quatre notes. Une récompense. Chaque jour.
            </h1>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <AuthCta large />
              <a href="#forfaits" className={buttonVariants({ variant: "secondary", size: "lg" })}>
                Voir les forfaits
              </a>
            </div>
          </div>
          <figure className="overflow-hidden rounded-3xl border border-line bg-surface p-4">
            {data.hotels[0] ? (
              <>
                <img src={data.hotels[0].imageUrl} alt="" className="aspect-[16/10] w-full rounded-lg object-cover" />
                <figcaption className="mt-4">
                  <p className="text-sm text-muted">Au programme aujourd'hui</p>
                  <p className="font-display text-3xl text-ink">{data.hotels[0].name}</p>
                  <p className="mt-1 text-sm text-muted">
                    {data.hotels[0].city}, {data.hotels[0].country}
                  </p>
                </figcaption>
              </>
            ) : (
              <p className="text-muted">La sélection du jour sera bientôt publiée.</p>
            )}
          </figure>
        </section>

        <section id="forfaits" className="mx-auto max-w-6xl px-4 py-16 md:px-8">
          <h2 className="font-display text-4xl text-ink">Forfaits</h2>
          <div className="mt-8">
            <PlanCards plans={data.plans} />
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 md:px-8">
          <h2 className="font-display text-4xl text-ink">La sélection du jour</h2>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {data.hotels.map((hotel) => (
              <article key={hotel.id} className="grid grid-cols-[7.5rem_1fr] gap-4 rounded-3xl border border-line bg-surface p-4 sm:grid-cols-[9rem_1fr]">
                <img src={hotel.imageUrl} alt="" className="aspect-square w-full rounded-lg object-cover" />
                <div>
                  <h3 className="font-display text-2xl text-ink">{hotel.name}</h3>
                  <p className="text-sm text-muted">
                    {hotel.city}, {hotel.country}
                  </p>
                  <p className="mt-2 text-sm text-muted">{hotel.description}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
      <footer className="border-t border-line px-4 py-8 text-sm text-subtle md:px-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
          <Wordmark />
        </div>
      </footer>
    </div>
  );
}
