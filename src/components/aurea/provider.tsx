import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { getHome } from "@/lib/aurea/api";
import { explain } from "@/lib/aurea/format";
import type { HomeData } from "@/lib/aurea/types";

type AureaContextValue = {
  home: HomeData | null;
  loading: boolean;
  error: string | null;
  refresh: () => Promise<void>;
};

const AureaContext = createContext<AureaContextValue | null>(null);

export function AureaProvider({ children }: { children: ReactNode }) {
  const { user, isPending } = useCurrentUserState();
  const [home, setHome] = useState<HomeData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const data = await getHome();
      setHome(data);
      setError(null);
    } catch (caught) {
      setError(explain(caught));
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (isPending) return;
    if (!user) {
      setHome(null);
      setError(null);
      setLoading(false);
      return;
    }
    let cancel = false;
    setLoading(true);
    getHome()
      .then((data) => {
        if (!cancel) {
          setHome(data);
          setError(null);
        }
      })
      .catch((caught) => {
        if (!cancel) setError(explain(caught));
      })
      .finally(() => {
        if (!cancel) setLoading(false);
      });
    return () => {
      cancel = true;
    };
  }, [user?.id, isPending]);

  return <AureaContext.Provider value={{ home, loading, error, refresh }}>{children}</AureaContext.Provider>;
}

export function useAurea() {
  const value = useContext(AureaContext);
  if (!value) throw new Error("Contexte Auréa manquant");
  return value;
}

export function useHome() {
  const { home } = useAurea();
  if (!home) throw new Error("Profil indisponible");
  return home;
}
