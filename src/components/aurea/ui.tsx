import * as Dialog from "@radix-ui/react-dialog";
import { cva, type VariantProps } from "class-variance-authority";
import { clsx, type ClassValue } from "clsx";
import { X } from "lucide-react";
import { useEffect, useId, type ButtonHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes, type InputHTMLAttributes } from "react";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 rounded-lg px-4 text-sm font-medium transition-[opacity,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.98] disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        primary: "bg-navy text-on-navy hover:opacity-90",
        secondary: "border border-line bg-surface text-ink hover:bg-paper-2",
        ghost: "text-ink hover:bg-paper-2",
        danger: "text-danger hover:bg-paper-2",
      },
      size: {
        md: "h-11",
        sm: "h-9 px-3",
        lg: "h-12 px-5",
      },
    },
    defaultVariants: { variant: "primary", size: "md" },
  },
);

export function Button({
  className,
  variant,
  size,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & VariantProps<typeof buttonVariants>) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}

const fieldClass =
  "h-11 w-full rounded-lg border border-line bg-paper px-3 text-ink outline-none";

export function Field({
  label,
  ...props
}: { label: string } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useId();
  return (
    <label className="block space-y-1.5" htmlFor={id}>
      <span className="text-sm font-medium text-muted">{label}</span>
      <input id={id} className={fieldClass} {...props} />
    </label>
  );
}

export function TextArea({
  label,
  ...props
}: { label: string } & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  const id = useId();
  return (
    <label className="block space-y-1.5" htmlFor={id}>
      <span className="text-sm font-medium text-muted">{label}</span>
      <textarea id={id} className="min-h-24 w-full rounded-lg border border-line bg-paper px-3 py-2 text-ink outline-none" {...props} />
    </label>
  );
}

export function SelectField({
  label,
  children,
  ...props
}: { label: string } & SelectHTMLAttributes<HTMLSelectElement>) {
  const id = useId();
  return (
    <label className="block space-y-1.5" htmlFor={id}>
      <span className="text-sm font-medium text-muted">{label}</span>
      <select id={id} className={fieldClass} {...props}>
        {children}
      </select>
    </label>
  );
}

export function Badge({
  children,
  tone = "neutral",
}: {
  children: ReactNode;
  tone?: "neutral" | "gold" | "ok" | "danger";
}) {
  const toneClass = {
    neutral: "text-ink",
    gold: "text-gold-deep",
    ok: "text-ok",
    danger: "text-danger",
  }[tone];
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full bg-paper-2 px-2.5 py-1 text-xs font-medium", toneClass)}>
      {children}
    </span>
  );
}

export function PageHead({
  kicker,
  title,
  lede,
}: {
  kicker?: string;
  title: string;
  lede?: string;
}) {
  return (
    <header className="mb-6">
      {kicker ? <p className="text-sm text-muted">{kicker}</p> : null}
      <h1 className="font-display text-4xl tracking-tight text-ink">{title}</h1>
      {lede ? <p className="mt-2 max-w-xl text-muted">{lede}</p> : null}
    </header>
  );
}

export function Empty({ title, body }: { title: string; body?: string }) {
  return (
    <div className="rounded-3xl border border-dashed border-line px-6 py-10 text-center">
      <p className="font-display text-2xl text-ink">{title}</p>
      {body ? <p className="mt-2 text-sm text-muted">{body}</p> : null}
    </div>
  );
}

export function Modal({
  open,
  onOpenChange,
  title,
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/40" />
        <Dialog.Content className="aurea-modal fixed left-1/2 top-1/2 z-50 max-h-[min(100%-2rem,40rem)] w-[min(100%-2rem,32rem)] -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-4xl border border-line bg-surface p-6 focus:outline-none">
          <div className="mb-4 flex items-start justify-between gap-4">
            <Dialog.Title className="font-display text-2xl text-ink">{title}</Dialog.Title>
            <Dialog.Close className="grid size-11 place-items-center rounded-lg text-muted hover:bg-paper-2" aria-label="Fermer">
              <X className="size-5" />
            </Dialog.Close>
          </div>
          {children}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
