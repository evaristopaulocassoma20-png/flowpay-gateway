import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, X } from "lucide-react";

import { Panel, PanelShell, StatCard, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { formatKz } from "@/lib/demo-session";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Admin — Estatísticas e Permissões | KwanzaPay" },
      {
        name: "description",
        content:
          "Painel administrativo do PAY: volume transacionado, risco, saúde dos provedores de liquidez e matriz de permissões por papel.",
      },
      { property: "og:title", content: "Admin — Estatísticas e Permissões | KwanzaPay" },
      {
        property: "og:description",
        content: "Estatísticas globais, gestão de contas e matriz de permissões RBAC do gateway PAY.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminPanel,
});

const accounts = [
  { name: "Loja Kianda", type: "Cliente", volume: 4820000, status: "ATIVO" },
  { name: "TecnoAngola", type: "Cliente", volume: 2310000, status: "ATIVO" },
  { name: "LP Atlântico", type: "LP", volume: 9250000, status: "ATIVO" },
  { name: "LP Cabinda", type: "LP", volume: 1180000, status: "SUSPENSO" },
  { name: "Farmácia Bita", type: "Cliente", volume: 640000, status: "RISK_REVIEW" },
];

const permissions: { area: string; cliente: boolean; lp: boolean; admin: boolean }[] = [
  { area: "Criar cobranças", cliente: true, lp: false, admin: true },
  { area: "Ver saldo da própria loja", cliente: true, lp: false, admin: true },
  { area: "Reservar liquidez", cliente: false, lp: true, admin: true },
  { area: "Confirmar pagamento", cliente: false, lp: true, admin: true },
  { area: "Ver todas as lojas e LPs", cliente: false, lp: false, admin: true },
  { area: "Aprovar RISK_REVIEW", cliente: false, lp: false, admin: true },
  { area: "Gerir chaves de API", cliente: true, lp: true, admin: true },
  { area: "Suspender contas", cliente: false, lp: false, admin: true },
  { area: "Aceder ao ledger completo", cliente: false, lp: false, admin: true },
];

const volumeByDay = [
  { day: "Seg", value: 62 },
  { day: "Ter", value: 74 },
  { day: "Qua", value: 58 },
  { day: "Qui", value: 91 },
  { day: "Sex", value: 100 },
  { day: "Sáb", value: 47 },
  { day: "Dom", value: 33 },
];

function Flag({ on }: { on: boolean }) {
  return on ? (
    <Check className="size-4 text-primary" aria-label="Permitido" />
  ) : (
    <X className="size-4 text-muted-foreground" aria-label="Bloqueado" />
  );
}

function AdminPanel() {
  const { session, checked } = useDemoGuard("admin");
  if (!checked || !session) return null;

  return (
    <PanelShell
      session={session}
      title="Administração do PAY"
      subtitle="Estatísticas globais, saúde dos LPs, risco e permissões por papel."
      tone="Permissões: acesso total (MFA obrigatório)"
    >
      <div className="flex flex-wrap gap-2">
        <Link to="/admin/usuarios" className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground">
          Criar utilizadores e permissões
        </Link>
        <Link to="/admin/disputas" className="rounded-md border border-border px-4 py-2 text-sm font-medium">
          Arbitrar disputas
        </Link>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Volume transacionado (mês)" value={formatKz(184500000)} hint="+22% vs. mês anterior" />
        <StatCard label="Operações hoje" value="3 812" hint="96,1% concluídas" />
        <StatCard label="Em RISK_REVIEW" value="14" hint={formatKz(1240000) + " retidos"} />
        <StatCard label="LPs ativos" value="7 / 8" hint="1 suspenso" />
      </div>

      <Panel title="Volume por dia (últimos 7 dias)">
        <div className="flex h-40 items-end gap-3">
          {volumeByDay.map((d) => (
            <div key={d.day} className="flex flex-1 flex-col items-center gap-2">
              <div
                className="w-full rounded-t-md bg-primary/80"
                style={{ height: `${d.value}%` }}
                title={`${d.day}: ${d.value}%`}
              />
              <span className="text-xs text-muted-foreground">{d.day}</span>
            </div>
          ))}
        </div>
      </Panel>

      <Panel title="Contas">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 font-medium">Conta</th>
                <th className="pb-2 font-medium">Tipo</th>
                <th className="pb-2 font-medium">Volume</th>
                <th className="pb-2 font-medium">Estado</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.name} className="border-t border-border">
                  <td className="py-3 font-medium">{a.name}</td>
                  <td className="py-3 text-muted-foreground">{a.type}</td>
                  <td className="py-3">{formatKz(a.volume)}</td>
                  <td className="py-3">
                    <StatusBadge status={a.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Matriz de permissões (RBAC)">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 font-medium">Ação</th>
                <th className="pb-2 text-center font-medium">Cliente</th>
                <th className="pb-2 text-center font-medium">LP</th>
                <th className="pb-2 text-center font-medium">Admin</th>
              </tr>
            </thead>
            <tbody>
              {permissions.map((p) => (
                <tr key={p.area} className="border-t border-border">
                  <td className="py-3">{p.area}</td>
                  <td className="py-3">
                    <div className="flex justify-center">
                      <Flag on={p.cliente} />
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex justify-center">
                      <Flag on={p.lp} />
                    </div>
                  </td>
                  <td className="py-3">
                    <div className="flex justify-center">
                      <Flag on={p.admin} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Interface de demonstração — as permissões passam a ser aplicadas no servidor quando o
          banco de dados for ligado.
        </p>
      </Panel>
    </PanelShell>
  );
}
