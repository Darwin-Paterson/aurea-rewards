import { Link, Navigate, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { attachReferral, validateReferralCode } from "@/lib/aurea/api";
import { GROK_PROVIDERS, authClient, authEnabled, signIn } from "@/lib/auth/client";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { ThemeToggle, Wordmark } from "@/components/aurea/brand";
import { Button, Field } from "@/components/aurea/ui";

export const Route = createFileRoute("/login")({ component: LoginPage });

function LoginPage() {
  const { user, isPending } = useCurrentUserState();
  const navigate = useNavigate();
  const [mode, setMode] = useState<"in" | "up">("in");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [referralCode, setReferralCode] = useState("");
  const [localPasswordLogin, setLocalPasswordLogin] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setLocalPasswordLogin(["localhost", "127.0.0.1", "[::1]", "::1"].includes(window.location.hostname.toLowerCase()));
    const code = new URLSearchParams(window.location.search).get("ref")?.trim().toUpperCase();
    if (code) {
      setReferralCode(code);
      setMode("up");
    }
  }, []);

  if (isPending) return <main className="min-h-screen bg-paper" />;
  if (user) return <Navigate to="/app" />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "up") {
        if (name.trim().length < 2) {
          setError("Indiquez votre nom.");
          setBusy(false);
          return;
        }
        const code = referralCode.trim().toUpperCase();
        if (code) {
          const checked = await validateReferralCode({ data: { code } });
          if (!checked.valid) throw new Error("Ce code de parrainage n'existe pas.");
        }
        const result = await authClient.signUp.email({
          email: email.trim(),
          password,
          name: name.trim(),
          callbackURL: "/app",
        });
        if (result.error) throw new Error(mapAuthError(result.error.message));
        if (code) await attachReferral({ data: { code } });
      } else {
        const result = await authClient.signIn.email({
          email: email.trim(),
          password,
          callbackURL: "/app",
        });
        if (result.error) throw new Error(mapAuthError(result.error.message));
      }
      await navigate({ to: "/app" });
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Connexion impossible.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen lg:grid-cols-2">
      <section className="hidden flex-col justify-between bg-navy px-12 py-10 text-on-navy lg:flex">
        <Link to="/">
          <Wordmark className="text-on-navy" />
        </Link>
        <div>
          <p className="font-display text-5xl">La journée se joue en quatre avis.</p>
        </div>
        <span aria-hidden="true" />
      </section>
      <section className="flex flex-col px-4 py-6 md:px-10">
        <div className="flex items-center justify-between">
          <Link to="/" className="lg:hidden">
            <Wordmark />
          </Link>
          <ThemeToggle />
        </div>
        <div className="mx-auto mt-10 w-full max-w-sm flex-1">
          <h1 className="font-display text-4xl text-ink">{mode === "up" ? "Créer un compte" : "Connexion"}</h1>
          <div className="mt-6 grid grid-cols-2 rounded-lg bg-paper-2 p-1">
            <button
              type="button"
              className={mode === "up" ? "h-10 rounded-lg bg-surface text-sm font-medium" : "h-10 text-sm text-muted"}
              onClick={() => setMode("up")}
            >
              Inscription
            </button>
            <button
              type="button"
              className={mode === "in" ? "h-10 rounded-lg bg-surface text-sm font-medium" : "h-10 text-sm text-muted"}
              onClick={() => setMode("in")}
            >
              Connexion
            </button>
          </div>
          {authEnabled ? (
            <form className="mt-6 space-y-4" onSubmit={submit}>
              {mode === "up" ? (
                <>
                  <Field label="Nom" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
                  <Field
                    label="Code de parrainage (facultatif)"
                    value={referralCode}
                    onChange={(event) => setReferralCode(event.target.value.toUpperCase())}
                    maxLength={12}
                    autoCapitalize="characters"
                  />
                </>
              ) : null}
              <Field
                label="E-mail"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
              />
              <Field
                label="Mot de passe"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete={mode === "up" ? "new-password" : "current-password"}
                required
                minLength={8}
              />
              {error ? <p className="text-sm text-danger">{error}</p> : null}
              <Button type="submit" className="w-full" disabled={busy}>
                {busy ? "Patientez…" : mode === "up" ? "Créer mon compte" : "Entrer"}
              </Button>
            </form>
          ) : (
            <p className="mt-6 text-sm text-muted">La connexion est désactivée.</p>
          )}
          {!localPasswordLogin ? (
            <>
              <div className="my-6 flex items-center gap-3 text-xs text-subtle">
                <span className="h-px flex-1 bg-line" />
                ou
                <span className="h-px flex-1 bg-line" />
              </div>
              <div className="space-y-2">
                {GROK_PROVIDERS.map((provider) => (
                  <Button
                    key={provider.providerId}
                    type="button"
                    variant="secondary"
                    className="w-full"
                    onClick={() => {
                      void signIn(provider.providerId, { callbackURL: "/app" });
                    }}
                  >
                    Continuer avec {provider.label}
                  </Button>
                ))}
              </div>
            </>
          ) : null}
        </div>
      </section>
    </main>
  );
}

function mapAuthError(message: string | undefined): string {
  const text = message ?? "Action impossible.";
  if (/already|exist/i.test(text)) return "Un compte existe déjà avec cet e-mail.";
  if (/invalid email/i.test(text)) return "E-mail invalide.";
  if (/password/i.test(text)) return "E-mail ou mot de passe incorrect.";
  if (/invalid origin/i.test(text)) return "Origine non autorisée pour la connexion.";
  return text;
}
