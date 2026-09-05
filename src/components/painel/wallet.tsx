import { Link, useNavigate } from "@tanstack/react-router";
import { Bell, Eye, EyeOff, LogOut, type LucideIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { clearSession, roleLabels, type DemoSession } from "@/lib/demo-session";

export type NavItem = { key: string; label: string; icon: LucideIcon };
export type QuickAction = { label: string; icon: LucideIcon; onClick: () => void };

export function WalletShell({
  session,
  balanceLabel,
  balance,
  subline,
  bonus,
  quickActions,
  nav,
  tab,
  onTab,
  children,
}: {
  session: DemoSession;
  balanceLabel: string;
  balance: string;
  subline: string;
  bonus?: string;
  quickActions: QuickAction[];
  nav: NavItem[];
  tab: string;
  onTab: (key: string) => void;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const [hidden, setHidden] = useState(false);

  const initials = session.name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]!.toUpperCase())
    .join("");

  return (
    <div className="min-h-screen bg-ink pb-28 text-ink-foreground">
      {/* Top bar */}
      <header className="mx-auto flex max-w-2xl items-center justify-between gap-3 px-5 pt-6">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-full bg-lime font-display text-sm font-bold text-lime-foreground">
            {initials}
          </span>
          <button
            onClick={() => onTab("inicio")}
            className="flex items-center gap-2 rounded-full bg-ink-foreground/10 px-4 py-2 text-sm font-semibold"
          >
            {hidden ? "••••" : balance}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button
            aria-label={hidden ? "Mostrar saldo" : "Ocultar saldo"}
            onClick={() => setHidden((v) => !v)}
            className="flex size-10 items-center justify-center rounded-full bg-ink-foreground/10 transition-colors hover:bg-ink-foreground/20"
          >
            {hidden ? <EyeOff className="size-5" /> : <Eye className="size-5" />}
          </button>
          <button
            aria-label="Notificações"
            className="relative flex size-10 items-center justify-center rounded-full bg-ink-foreground/10 transition-colors hover:bg-ink-foreground/20"
          >
            <Bell className="size-5" />
            <span className="absolute right-2 top-2 size-2 rounded-full bg-lime" />
          </button>
          <button
            aria-label="Sair"
            onClick={() => {
              clearSession();
              navigate({ to: "/login", replace: true });
            }}
            className="flex size-10 items-center justify-center rounded-full bg-ink-foreground/10 transition-colors hover:bg-ink-foreground/20"
          >
            <LogOut className="size-5" />
          </button>
        </div>
      </header>

      {/* Balance card */}
      <div className="mx-auto mt-5 max-w-2xl px-5">
        <div className="relative overflow-hidden rounded-3xl border border-ink-foreground/10 bg-gradient-to-br from-ink-foreground/10 via-ink to-ink p-6">
          <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-lime/20 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-24 -left-10 size-56 rounded-full bg-lime/10 blur-3xl" />
          <div className="relative">
            <div className="flex items-center justify-between">
              <p className="text-sm text-ink-foreground/70">{balanceLabel}</p>
              <Link to="/" className="font-display text-sm font-bold tracking-tight">
                Kwanza<span className="text-lime">Pay</span>
              </Link>
            </div>
            <p className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">
              {hidden ? "••••" : balance}
            </p>
            <p className="mt-1 text-sm text-ink-foreground/60">
              ≈ {hidden ? "••••" : subline}
            </p>
            {bonus ? (
              <span className="mt-4 inline-flex rounded-lg bg-lime px-3 py-1.5 text-xs font-semibold text-lime-foreground">
                {bonus}
              </span>
            ) : null}
            <p className="mt-3 text-xs text-ink-foreground/50">
              {session.name} · {roleLabels[session.role]}
            </p>
          </div>
        </div>

        {/* Quick actions */}
        <div className="mt-6 flex items-start justify-center gap-8">
          {quickActions.map((a) => (
            <button key={a.label} onClick={a.onClick} className="group flex flex-col items-center gap-2">
              <span className="flex size-14 items-center justify-center rounded-full border border-ink-foreground/20 transition-colors group-hover:border-lime group-hover:bg-lime/10">
                <a.icon className="size-6" />
              </span>
              <span className="text-xs font-medium text-ink-foreground/80">{a.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      <main className="mx-auto mt-6 max-w-2xl space-y-6 px-5">{children}</main>

      {/* Bottom nav */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-ink-foreground/10 bg-ink/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-stretch justify-between px-2">
          {nav.map((item) => {
            const active = tab === item.key;
            return (
              <button
                key={item.key}
                onClick={() => onTab(item.key)}
                className={`flex flex-1 flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? "text-lime" : "text-ink-foreground/60 hover:text-ink-foreground"
                }`}
              >
                <span
                  className={`flex size-9 items-center justify-center rounded-full transition-colors ${
                    active ? "bg-lime/15" : ""
                  }`}
                >
                  <item.icon className="size-5" />
                </span>
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export function WalletCard({ title, action, children }: { title?: string; action?: ReactNode; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5">
      {title ? (
        <div className="flex items-center justify-between border-b border-ink-foreground/10 px-5 py-3.5">
          <h2 className="font-display text-sm font-semibold">{title}</h2>
          {action}
        </div>
      ) : null}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function WalletChip({ tone, children }: { tone: "ok" | "warn" | "bad" | "muted"; children: ReactNode }) {
  const map = {
    ok: "bg-lime/15 text-lime",
    warn: "bg-amber-400/15 text-amber-300",
    bad: "bg-red-400/15 text-red-300",
    muted: "bg-ink-foreground/10 text-ink-foreground/60",
  } as const;
  return (
    <span className={`inline-flex w-fit rounded-full px-3 py-1 text-xs font-semibold ${map[tone]}`}>
      {children}
    </span>
  );
}

export function walletInput() {
  return "w-full rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 px-3.5 py-2.5 text-sm text-ink-foreground placeholder:text-ink-foreground/40 focus:border-lime focus:outline-none";
}

export function WalletButton({
  children,
  onClick,
  variant = "primary",
  disabled,
}: {
  children: ReactNode;
  onClick?: () => void;
  variant?: "primary" | "ghost" | "danger";
  disabled?: boolean;
}) {
  const map = {
    primary: "bg-lime text-lime-foreground hover:brightness-110",
    ghost: "border border-ink-foreground/20 text-ink-foreground hover:bg-ink-foreground/10",
    danger: "border border-red-400/40 text-red-300 hover:bg-red-400/10",
  } as const;
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`rounded-xl px-4 py-2.5 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${map[variant]}`}
    >
      {children}
    </button>
  );
}
