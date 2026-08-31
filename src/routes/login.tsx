import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Building2, Landmark, Lock, Mail, ShieldCheck } from "lucide-react";
import { useState } from "react";

import {
  nameFromEmail,
  roleHome,
  writeSession,
  type Role,
} from "@/lib/demo-session";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Entrar no PAY — Cliente, LP e Admin | KwanzaPay" },
      {
        name: "description",
        content:
          "Aceda ao painel KwanzaPay: lojas acompanham cobranças, provedores de liquidez gerem reservas e administradores veem estatísticas e permissões.",
      },
      { property: "og:title", content: "Entrar no PAY — KwanzaPay" },
      {
        property: "og:description",
        content: "Login unificado para lojas, provedores de liquidez e administradores.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LoginPage,
});

const roles: { id: Role; label: string; desc: string; icon: typeof Building2 }[] = [
  { id: "cliente", label: "Cliente / Loja", desc: "Cobranças, saldo e webhooks", icon: Building2 },
  { id: "lp", label: "Provedor de Liquidez", desc: "Reservas e confirmações", icon: Landmark },
  { id: "admin", label: "Administrador", desc: "Estatísticas e permissões", icon: ShieldCheck },
];

function LoginPage() {
  const navigate = useNavigate();
  const [role, setRole] = useState<Role>("cliente");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const clean = email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(clean) || clean.length > 255) {
      setError("Introduza um email válido.");
      return;
    }
    if (password.length < 6) {
      setError("A palavra-passe deve ter pelo menos 6 caracteres.");
      return;
    }
    writeSession({ email: clean, name: nameFromEmail(clean), role });
    navigate({ to: roleHome[role], replace: true });
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="hidden flex-col justify-between bg-ink p-12 text-ink-foreground lg:flex">
        <Link to="/" className="font-display text-xl font-bold tracking-tight">
          Kwanza<span className="text-lime">Pay</span>
        </Link>
        <div>
          <h2 className="font-display text-4xl font-bold leading-tight text-balance">
            Um acesso, três realidades do gateway.
          </h2>
          <p className="mt-4 max-w-md text-sm text-ink-foreground/70">
            Lojas acompanham cobranças e liquidações. Provedores de liquidez gerem reservas e
            confirmam pagamentos. Administradores supervisionam estatísticas, risco e permissões.
          </p>
          <ul className="mt-8 space-y-3 text-sm text-ink-foreground/80">
            {["Sessões curtas e revogáveis", "Permissões por papel (RBAC)", "Ledger imutável e auditável"].map(
              (item) => (
                <li key={item} className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-lime" /> {item}
                </li>
              ),
            )}
          </ul>
        </div>
        <p className="text-xs text-ink-foreground/50">Luanda, Angola — valores em AOA</p>
      </div>

      <div className="flex items-center justify-center px-5 py-12">
        <form onSubmit={submit} className="w-full max-w-md">
          <h1 className="font-display text-3xl font-bold tracking-tight">Entrar</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Escolha o tipo de conta e aceda ao seu painel.
          </p>

          <div className="mt-6 grid gap-2">
            {roles.map((r) => {
              const Icon = r.icon;
              const active = role === r.id;
              return (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => setRole(r.id)}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    active
                      ? "border-primary bg-accent"
                      : "border-border bg-card hover:bg-muted"
                  }`}
                >
                  <span
                    className={`grid size-9 place-items-center rounded-lg ${active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}
                  >
                    <Icon className="size-4" />
                  </span>
                  <span>
                    <span className="block text-sm font-semibold">{r.label}</span>
                    <span className="block text-xs text-muted-foreground">{r.desc}</span>
                  </span>
                </button>
              );
            })}
          </div>

          <label className="mt-6 block text-sm font-medium" htmlFor="email">
            Email
          </label>
          <div className="relative mt-1.5">
            <Mail className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="email"
              type="email"
              maxLength={255}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="voce@empresa.ao"
              className="w-full rounded-lg border border-input bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </div>

          <label className="mt-4 block text-sm font-medium" htmlFor="password">
            Palavra-passe
          </label>
          <div className="relative mt-1.5">
            <Lock className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <input
              id="password"
              type="password"
              maxLength={128}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-lg border border-input bg-card py-2.5 pl-9 pr-3 text-sm outline-none focus:border-primary focus:ring-2 focus:ring-ring/30"
            />
          </div>

          {error ? <p className="mt-3 text-sm text-destructive">{error}</p> : null}

          <button
            type="submit"
            className="mt-6 w-full rounded-lg bg-primary py-2.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Entrar no painel
          </button>

          <p className="mt-4 text-xs text-muted-foreground">
            Demonstração de interface: nenhum dado é enviado a um servidor e a sessão fica apenas
            neste navegador.
          </p>
          <Link to="/" className="mt-4 inline-block text-sm text-primary hover:underline">
            ← Voltar ao site
          </Link>
        </form>
      </div>
    </div>
  );
}
