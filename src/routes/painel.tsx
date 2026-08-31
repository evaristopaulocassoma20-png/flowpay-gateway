import { createFileRoute } from "@tanstack/react-router";

import { Panel, PanelShell, StatCard, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { formatKz } from "@/lib/demo-session";

export const Route = createFileRoute("/painel")({
  head: () => ({
    meta: [
      { title: "Painel da Loja — Cobranças e Liquidações | KwanzaPay" },
      {
        name: "description",
        content:
          "Acompanhe cobranças Multicaixa Express, referências, saldo liquidado e entregas de webhook da sua loja no KwanzaPay.",
      },
      { property: "og:title", content: "Painel da Loja — KwanzaPay" },
      {
        property: "og:description",
        content: "Cobranças, saldo, liquidações e webhooks da sua loja num só lugar.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ClientePanel,
});

const charges = [
  { id: "ch_9f2a", method: "Multicaixa Express", amount: 145000, status: "LIQUIDADO", date: "31/08 09:12" },
  { id: "ch_8b71", method: "Referência", amount: 62500, status: "PAGO", date: "31/08 08:40" },
  { id: "ch_7c04", method: "UNITEL Money", amount: 18900, status: "PENDENTE", date: "31/08 08:05" },
  { id: "ch_6a93", method: "Débito Direto", amount: 320000, status: "RISK_REVIEW", date: "30/08 19:22" },
  { id: "ch_5d18", method: "Referência", amount: 47000, status: "EXPIRADO", date: "30/08 16:58" },
];

const webhooks = [
  { event: "charge.settled", target: "https://api.loja.ao/hooks/pay", code: 200, at: "09:12:04" },
  { event: "charge.paid", target: "https://api.loja.ao/hooks/pay", code: 200, at: "08:40:51" },
  { event: "charge.created", target: "https://api.loja.ao/hooks/pay", code: 500, at: "08:05:12" },
];

function ClientePanel() {
  const { session, checked } = useDemoGuard("cliente");
  if (!checked || !session) return null;

  return (
    <PanelShell
      session={session}
      title="Painel da Loja"
      subtitle="Cobranças, liquidações e entregas de webhook em tempo real."
      tone="Permissões: cobranças, saldo, webhooks"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saldo liquidado" value={formatKz(2845000)} hint="Disponível para levantamento" />
        <StatCard label="Em liquidação" value={formatKz(410500)} hint="Confirmado pelo LP" />
        <StatCard label="Cobranças hoje" value="128" hint="+18% vs. ontem" />
        <StatCard label="Taxa de sucesso" value="96,4%" hint="Últimos 7 dias" />
      </div>

      <Panel title="Cobranças recentes">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 font-medium">ID</th>
                <th className="pb-2 font-medium">Método</th>
                <th className="pb-2 font-medium">Valor</th>
                <th className="pb-2 font-medium">Estado</th>
                <th className="pb-2 font-medium">Data</th>
              </tr>
            </thead>
            <tbody>
              {charges.map((c) => (
                <tr key={c.id} className="border-t border-border">
                  <td className="py-3 font-mono-code text-xs">{c.id}</td>
                  <td className="py-3">{c.method}</td>
                  <td className="py-3 font-medium">{formatKz(c.amount)}</td>
                  <td className="py-3">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="py-3 text-muted-foreground">{c.date}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Entregas de webhook">
        <ul className="space-y-3">
          {webhooks.map((w) => (
            <li key={w.at} className="flex flex-wrap items-center justify-between gap-2 text-sm">
              <div>
                <p className="font-mono-code text-xs">{w.event}</p>
                <p className="text-xs text-muted-foreground">{w.target}</p>
              </div>
              <div className="flex items-center gap-3">
                <span
                  className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${w.code === 200 ? "bg-primary/10 text-primary" : "bg-destructive/10 text-destructive"}`}
                >
                  HTTP {w.code}
                </span>
                <span className="text-xs text-muted-foreground">{w.at}</span>
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PanelShell>
  );
}
