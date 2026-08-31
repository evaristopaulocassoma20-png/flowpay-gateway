import { createFileRoute } from "@tanstack/react-router";

import { Panel, PanelShell, StatCard, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { formatKz } from "@/lib/demo-session";

export const Route = createFileRoute("/lp")({
  head: () => ({
    meta: [
      { title: "Painel do Provedor de Liquidez — Reservas | KwanzaPay" },
      {
        name: "description",
        content:
          "Gerencie liquidez disponível, reservas ativas, confirmações de pagamento e comissões como provedor de liquidez do gateway PAY.",
      },
      { property: "og:title", content: "Painel do Provedor de Liquidez — KwanzaPay" },
      {
        property: "og:description",
        content: "Liquidez, reservas ativas e confirmações de pagamento do LP.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LpPanel,
});

const reservations = [
  { id: "rsv_41ac", store: "Loja Kianda", amount: 145000, method: "Multicaixa Express", status: "PAGO", expires: "expirada" },
  { id: "rsv_40f8", store: "TecnoAngola", amount: 62500, method: "Referência", status: "PENDENTE", expires: "12 min" },
  { id: "rsv_3fd2", store: "Mercado Luanda", amount: 18900, method: "UNITEL Money", status: "PENDENTE", expires: "27 min" },
  { id: "rsv_3e90", store: "Farmácia Bita", amount: 89000, method: "Referência", status: "EXPIRADO", expires: "—" },
];

function LpPanel() {
  const { session, checked } = useDemoGuard("lp");
  if (!checked || !session) return null;

  return (
    <PanelShell
      session={session}
      title="Painel do Provedor de Liquidez"
      subtitle="Reserve liquidez, confirme pagamentos e acompanhe as suas comissões."
      tone="Permissões: liquidez, reservas, confirmações"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Liquidez disponível" value={formatKz(9250000)} hint="Pronta para reservar" />
        <StatCard label="Reservada agora" value={formatKz(315400)} hint="4 operações abertas" />
        <StatCard label="Comissões do mês" value={formatKz(184300)} hint="Taxa média 0,9%" />
        <StatCard label="Tempo médio confirmação" value="42 s" hint="Meta: < 60 s" />
      </div>

      <Panel title="Reservas de liquidez">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 font-medium">Reserva</th>
                <th className="pb-2 font-medium">Loja</th>
                <th className="pb-2 font-medium">Método</th>
                <th className="pb-2 font-medium">Valor</th>
                <th className="pb-2 font-medium">Estado</th>
                <th className="pb-2 font-medium">Expira</th>
              </tr>
            </thead>
            <tbody>
              {reservations.map((r) => (
                <tr key={r.id} className="border-t border-border">
                  <td className="py-3 font-mono-code text-xs">{r.id}</td>
                  <td className="py-3">{r.store}</td>
                  <td className="py-3 text-muted-foreground">{r.method}</td>
                  <td className="py-3 font-medium">{formatKz(r.amount)}</td>
                  <td className="py-3">
                    <StatusBadge status={r.status} />
                  </td>
                  <td className="py-3 text-muted-foreground">{r.expires}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>

      <Panel title="Capacidade por método">
        <ul className="space-y-4">
          {[
            { label: "Multicaixa Express", used: 68 },
            { label: "Referência", used: 41 },
            { label: "UNITEL Money", used: 23 },
            { label: "Débito Direto", used: 12 },
          ].map((m) => (
            <li key={m.label}>
              <div className="flex items-center justify-between text-sm">
                <span>{m.label}</span>
                <span className="text-muted-foreground">{m.used}% utilizado</span>
              </div>
              <div className="mt-1.5 h-2 w-full rounded-full bg-muted">
                <div className="h-2 rounded-full bg-primary" style={{ width: `${m.used}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </Panel>
    </PanelShell>
  );
}
