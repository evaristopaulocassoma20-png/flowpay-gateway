import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, X } from "lucide-react";
import { useState } from "react";

import { Panel, PanelShell, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { roleLabels, type Role } from "@/lib/demo-session";

export const Route = createFileRoute("/admin/usuarios")({
  head: () => ({
    meta: [
      { title: "Criar utilizadores e permissões | Admin KwanzaPay" },
      {
        name: "description",
        content:
          "Crie contas de cliente, provedor de liquidez ou administrador e atribua permissões individuais com base na matriz RBAC do PAY.",
      },
      { property: "og:title", content: "Gestão de utilizadores e permissões — KwanzaPay" },
      {
        property: "og:description",
        content: "Criação de contas e atribuição de permissões pela matriz RBAC do gateway PAY.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminUsuarios,
});

type PermKey =
  | "criar_cobrancas"
  | "ver_saldo"
  | "reservar_liquidez"
  | "confirmar_pagamento"
  | "ver_tudo"
  | "aprovar_risco"
  | "gerir_chaves"
  | "suspender_contas"
  | "ledger"
  | "arbitrar_disputas";

const permissionCatalog: { key: PermKey; label: string; defaults: Record<Role, boolean> }[] = [
  { key: "criar_cobrancas", label: "Criar cobranças", defaults: { cliente: true, lp: false, admin: true } },
  { key: "ver_saldo", label: "Ver saldo da própria conta", defaults: { cliente: true, lp: true, admin: true } },
  { key: "reservar_liquidez", label: "Reservar liquidez", defaults: { cliente: false, lp: true, admin: true } },
  { key: "confirmar_pagamento", label: "Confirmar pagamento", defaults: { cliente: false, lp: true, admin: true } },
  { key: "ver_tudo", label: "Ver todas as lojas e LPs", defaults: { cliente: false, lp: false, admin: true } },
  { key: "aprovar_risco", label: "Aprovar RISK_REVIEW", defaults: { cliente: false, lp: false, admin: true } },
  { key: "gerir_chaves", label: "Gerir chaves de API", defaults: { cliente: true, lp: true, admin: true } },
  { key: "suspender_contas", label: "Suspender contas", defaults: { cliente: false, lp: false, admin: true } },
  { key: "ledger", label: "Aceder ao ledger completo", defaults: { cliente: false, lp: false, admin: true } },
  { key: "arbitrar_disputas", label: "Arbitrar disputas", defaults: { cliente: false, lp: false, admin: true } },
];

type NewUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  mfa: boolean;
  status: string;
  perms: PermKey[];
};

const initialUsers: NewUser[] = [
  {
    id: "usr_1",
    name: "Loja Kianda",
    email: "financeiro@kianda.ao",
    role: "cliente",
    mfa: false,
    status: "ATIVO",
    perms: ["criar_cobrancas", "ver_saldo", "gerir_chaves"],
  },
  {
    id: "usr_2",
    name: "LP Atlântico",
    email: "ops@lpatlantico.ao",
    role: "lp",
    mfa: true,
    status: "ATIVO",
    perms: ["ver_saldo", "reservar_liquidez", "confirmar_pagamento", "gerir_chaves"],
  },
  {
    id: "usr_3",
    name: "Ana Miguel",
    email: "ana@pay.ao",
    role: "admin",
    mfa: true,
    status: "ATIVO",
    perms: permissionCatalog.map((p) => p.key),
  },
];

function defaultsFor(role: Role) {
  return permissionCatalog.filter((p) => p.defaults[role]).map((p) => p.key);
}

function AdminUsuarios() {
  const { session, checked } = useDemoGuard("admin");
  const [users, setUsers] = useState<NewUser[]>(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("cliente");
  const [mfa, setMfa] = useState(false);
  const [perms, setPerms] = useState<PermKey[]>(defaultsFor("cliente"));
  const [feedback, setFeedback] = useState<string | null>(null);

  if (!checked || !session) return null;

  function changeRole(next: Role) {
    setRole(next);
    setPerms(defaultsFor(next));
  }

  function toggle(key: PermKey) {
    setPerms((prev) => (prev.includes(key) ? prev.filter((p) => p !== key) : [...prev, key]));
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !email.trim()) return;
    if (role === "admin" && !mfa) {
      setFeedback("Contas de administrador exigem MFA activo.");
      return;
    }
    setUsers((prev) => [
      {
        id: `usr_${Math.random().toString(16).slice(2, 6)}`,
        name: name.trim(),
        email: email.trim(),
        role,
        mfa,
        status: "ATIVO",
        perms,
      },
      ...prev,
    ]);
    setFeedback(`Utilizador ${name.trim()} criado com ${perms.length} permissões.`);
    setName("");
    setEmail("");
    setMfa(false);
    setPerms(defaultsFor(role));
  }

  return (
    <PanelShell
      session={session}
      title="Utilizadores e permissões"
      subtitle="Crie contas e atribua permissões individuais com base na matriz RBAC."
      tone="Permissões: gestão total (MFA obrigatório)"
    >
      <Link to="/admin" className="inline-flex text-sm text-muted-foreground hover:text-foreground">
        ← Voltar às estatísticas
      </Link>

      <Panel title="Criar utilizador">
        <form onSubmit={submit} className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Nome / Entidade
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Loja Kianda"
                className="mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="conta@empresa.ao"
                className="mt-1.5 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                Papel
              </label>
              <div className="mt-1.5 grid grid-cols-3 gap-2">
                {(Object.keys(roleLabels) as Role[]).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => changeRole(r)}
                    className={`rounded-md border px-3 py-2 text-xs font-medium transition-colors ${
                      role === r
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    {roleLabels[r]}
                  </button>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={mfa} onChange={(e) => setMfa(e.target.checked)} />
              Exigir autenticação multifactor (MFA)
            </label>
            <button
              type="submit"
              className="w-full rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Criar utilizador
            </button>
            {feedback ? <p className="text-xs text-muted-foreground">{feedback}</p> : null}
          </div>

          <div className="rounded-lg border border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Permissões atribuídas
            </p>
            <ul className="mt-3 space-y-2">
              {permissionCatalog.map((p) => {
                const on = perms.includes(p.key);
                return (
                  <li key={p.key} className="flex items-center justify-between gap-3 text-sm">
                    <span>{p.label}</span>
                    <button
                      type="button"
                      onClick={() => toggle(p.key)}
                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        on ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {on ? <Check className="size-3" /> : <X className="size-3" />}
                      {on ? "Permitido" : "Bloqueado"}
                    </button>
                  </li>
                );
              })}
            </ul>
            <p className="mt-4 text-xs text-muted-foreground">
              Os valores iniciais seguem a matriz de permissões do papel escolhido; pode ajustar
              individualmente antes de criar.
            </p>
          </div>
        </form>
      </Panel>

      <Panel title="Utilizadores existentes">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 font-medium">Utilizador</th>
                <th className="pb-2 font-medium">Papel</th>
                <th className="pb-2 font-medium">MFA</th>
                <th className="pb-2 font-medium">Permissões</th>
                <th className="pb-2 font-medium">Estado</th>
                <th className="pb-2 font-medium">Acção</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-t border-border align-top">
                  <td className="py-3">
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground">{u.email}</p>
                  </td>
                  <td className="py-3 text-muted-foreground">{roleLabels[u.role]}</td>
                  <td className="py-3 text-muted-foreground">{u.mfa ? "Sim" : "Não"}</td>
                  <td className="py-3">
                    <div className="flex max-w-sm flex-wrap gap-1">
                      {u.perms.map((p) => (
                        <span
                          key={p}
                          className="rounded-full bg-muted px-2 py-0.5 text-[11px] text-muted-foreground"
                        >
                          {permissionCatalog.find((c) => c.key === p)?.label}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3">
                    <StatusBadge status={u.status} />
                  </td>
                  <td className="py-3">
                    <button
                      onClick={() =>
                        setUsers((prev) =>
                          prev.map((x) =>
                            x.id === u.id
                              ? { ...x, status: x.status === "ATIVO" ? "SUSPENSO" : "ATIVO" }
                              : x,
                          ),
                        )
                      }
                      className="rounded-md border border-border px-2.5 py-1 text-xs font-medium hover:bg-accent"
                    >
                      {u.status === "ATIVO" ? "Suspender" : "Reactivar"}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
    </PanelShell>
  );
}
