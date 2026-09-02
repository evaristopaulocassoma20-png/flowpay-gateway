import { createFileRoute, Link } from "@tanstack/react-router";

import { Panel, PanelShell, StatCard, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { formatKz } from "@/lib/demo-session";
import { event, formatAgo, useNegotiations } from "@/lib/p2p";

export const Route = createFileRoute("/admin/disputas")({
  head: () => ({
    meta: [
      { title: "Arbitragem de disputas | Admin KwanzaPay" },
      {
        name: "description",
        content:
          "Arbitre disputas do PAY: analise comprovativos, atrasos e suspeitas de burla e liberte o valor ao cliente ou ao provedor de liquidez.",
      },
      { property: "og:title", content: "Arbitragem de disputas — KwanzaPay" },
      {
        property: "og:description",
        content: "Decisões sobre valores congelados, comprovativos e reclamações de atraso.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AdminDisputas,
});

function AdminDisputas() {
  const { session, checked } = useDemoGuard("admin");
  const { items, update, ready } = useNegotiations();

  if (!checked || !session) return null;

  const disputes = items.filter((n) => n.status === "DISPUTA");
  const frozen = disputes.reduce((s, n) => s + n.amount, 0);

  return (
    <PanelShell
      session={session}
      title="Arbitragem de disputas"
      subtitle="Valores congelados até decisão. Cada decisão gera lançamento no ledger imutável."
      tone="Permissões: arbitrar, congelar, suspender"
    >
      <Link to="/admin" className="inline-flex text-sm text-muted-foreground hover:text-foreground">
        ← Voltar às estatísticas
      </Link>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard label="Disputas abertas" value={String(disputes.length)} hint="A aguardar decisão" />
        <StatCard label="Valor congelado" value={formatKz(frozen)} hint="Indisponível para ambas as partes" />
        <StatCard label="Prazo de decisão" value="24 h" hint="SLA interno" />
      </div>

      <Panel title="Casos">
        {!ready ? null : disputes.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem disputas abertas.</p>
        ) : (
          <ul className="space-y-4">
            {disputes.map((n) => (
              <li key={n.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {n.client} <span className="text-muted-foreground">vs.</span> {n.lp}
                    </p>
                    <p className="font-mono-code text-xs text-muted-foreground">
                      {n.id} · {formatKz(n.amount)} · {n.method}
                    </p>
                  </div>
                  <StatusBadge status="RISK_REVIEW" />
                </div>

                <div className="mt-3 grid gap-3 md:grid-cols-2">
                  <div className="rounded-md bg-muted/50 p-3 text-sm">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Reclamação</p>
                    <p className="mt-1 font-medium">{n.dispute?.reason}</p>
                    <p className="text-muted-foreground">{n.dispute?.detail}</p>
                    <p className="mt-1 text-xs text-muted-foreground">
                      {n.dispute ? formatAgo(n.dispute.at) : ""}
                    </p>
                  </div>
                  <div className="rounded-md bg-muted/50 p-3 text-sm">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">Comprovativo</p>
                    {n.proof ? (
                      <>
                        <p className="mt-1 font-medium">
                          {n.proof.method} · {n.proof.reference}
                        </p>
                        <p className="text-muted-foreground">{n.proof.note}</p>
                        <p className="mt-1 text-xs text-muted-foreground">{formatAgo(n.proof.at)}</p>
                      </>
                    ) : (
                      <p className="mt-1 text-muted-foreground">Nenhum comprovativo enviado.</p>
                    )}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2">
                  <button
                    onClick={() =>
                      update(n.id, (x) => ({
                        ...x,
                        status: "CONFIRMADA",
                        events: [...x.events, event("PAY", "Admin decidiu a favor do cliente: valor liquidado.")],
                      }))
                    }
                    className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                  >
                    Libertar valor ao cliente
                  </button>
                  <button
                    onClick={() =>
                      update(n.id, (x) => ({
                        ...x,
                        status: "CANCELADA",
                        events: [...x.events, event("PAY", "Admin decidiu a favor do LP: operação anulada.")],
                      }))
                    }
                    className="rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-accent"
                  >
                    Devolver ao LP
                  </button>
                  <button
                    onClick={() =>
                      update(n.id, (x) => ({
                        ...x,
                        events: [...x.events, event("PAY", "Admin pediu mais informação às partes.")],
                      }))
                    }
                    className="rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-accent"
                  >
                    Pedir mais informação
                  </button>
                </div>

                <ul className="mt-4 space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                  {n.events.map((e, i) => (
                    <li key={i}>
                      <span className="font-medium text-foreground">{e.actor}</span> · {e.text} ·{" "}
                      {formatAgo(e.at)}
                    </li>
                  ))}
                </ul>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </PanelShell>
  );
}
