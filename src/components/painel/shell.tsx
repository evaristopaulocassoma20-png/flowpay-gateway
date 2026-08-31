import { Link, useNavigate } from "@tanstack/react-router";
import { LogOut, ShieldCheck } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import {
  clearSession,
  readSession,
  roleHome,
  roleLabels,
  type DemoSession,
  type Role,
} from "@/lib/demo-session";

export function useDemoGuard(role: Role) {
  const navigate = useNavigate();
  const [session, setSession] = useState<DemoSession | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const current = readSession();
    if (!current) {
      navigate({ to: "/login", replace: true });
      return;
    }
    if (current.role !== role) {
      navigate({ to: roleHome[current.role], replace: true });
      return;
    }
    setSession(current);
    setChecked(true);
  }, [navigate, role]);

  return { session, checked };
}

export function PanelShell({
  session,
  title,
  subtitle,
  tone,
  children,
}: {
  session: DemoSession;
  title: string;
  subtitle: string;
  tone: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-4">
          <Link to="/" className="font-display text-lg font-bold tracking-tight">
            Kwanza<span className="text-lime">Pay</span>
          </Link>
          <div className="flex items-center gap-3">
            <span className="hidden rounded-full border border-ink-foreground/20 px-3 py-1 text-xs sm:inline">
              {roleLabels[session.role]}
            </span>
            <div className="text-right">
              <p className="text-sm font-medium leading-tight">{session.name}</p>
              <p className="text-xs text-ink-foreground/60 leading-tight">{session.email}</p>
            </div>
            <button
              onClick={() => {
                clearSession();
                navigate({ to: "/login", replace: true });
              }}
              className="inline-flex items-center gap-1.5 rounded-md border border-ink-foreground/20 px-3 py-2 text-xs font-medium transition-colors hover:bg-ink-foreground/10"
            >
              <LogOut className="size-3.5" /> Sair
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-6xl px-5 py-10">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
            <ShieldCheck className="size-3.5" /> {tone}
          </span>
        </div>
        <div className="mt-8 space-y-8">{children}</div>
      </div>
    </div>
  );
}

export function StatCard({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="mt-2 font-display text-2xl font-bold text-foreground">{value}</p>
      {hint ? <p className="mt-1 text-xs text-muted-foreground">{hint}</p> : null}
    </div>
  );
}

export function Panel({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-xl border border-border bg-card">
      <h2 className="border-b border-border px-5 py-3 font-display text-sm font-semibold">
        {title}
      </h2>
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatusBadge({ status }: { status: string }) {
  const map: Record<string, string> = {
    PAGO: "bg-primary/10 text-primary",
    LIQUIDADO: "bg-primary/10 text-primary",
    PENDENTE: "bg-amber-500/15 text-amber-700",
    RISK_REVIEW: "bg-destructive/10 text-destructive",
    EXPIRADO: "bg-muted text-muted-foreground",
    ATIVO: "bg-primary/10 text-primary",
    SUSPENSO: "bg-destructive/10 text-destructive",
  };
  return (
    <span
      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${map[status] ?? "bg-muted text-muted-foreground"}`}
    >
      {status}
    </span>
  );
}
