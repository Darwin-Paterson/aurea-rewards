import { Moon, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/components/aurea/ui";

export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-2 font-display text-xl tracking-tight text-ink", className)}>
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true" className="text-gold">
        <path fill="currentColor" d="M7 0.8 13.2 7 7 13.2 0.8 7Z" />
      </svg>
      Auréa
    </span>
  );
}

export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  useEffect(() => {
    setDark(document.documentElement.classList.contains("dark"));
  }, []);
  return (
    <button
      type="button"
      aria-label={dark ? "Passer en mode clair" : "Passer en mode sombre"}
      onClick={() => {
        const next = !document.documentElement.classList.contains("dark");
        document.documentElement.classList.toggle("dark", next);
        try {
          localStorage.setItem("aurea-theme", next ? "dark" : "light");
        } catch {
          /* ignore */
        }
        setDark(next);
      }}
      className="grid size-11 place-items-center rounded-lg text-ink hover:bg-paper-2"
    >
      {dark ? <Sun className="size-5" /> : <Moon className="size-5" />}
    </button>
  );
}
