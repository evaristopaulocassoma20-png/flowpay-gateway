import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";

import { Panel, PanelShell, StatCard, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { formatKz } from "@/lib/demo-session";
import {
  MIN_PROOF_MINUTES,
  event,
  formatAgo,
  lpOffers,
  minutesLeft,
  paymentMethods,
  products,
  useNegotiations,
} from "@/lib/p2p";

export const Route = createFileRoute("/lp")({
  head: () => ({
    meta: [
      { title: "Painel do Provedor de Liquidez — Ofertas, taxas e confirmações | KwanzaPay" },
      {
        name: "description",
        content:
          "Configure taxas, limites, métodos e janela de pagamento, valide comprovativos, confirme pagamentos e acompanhe reputação e comissões como LP do PAY.",
      },
      { property: "og:title", content: "Painel do Provedor de Liquidez — KwanzaPay" },
      {
        property: "og:description",
        content: "Ofertas P2P, configuração de taxas, comprovativos, confirmações e disputas.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LpPanel,
});

function LpPanel() {
  const { session, checked } = useDemoGuard("lp");
  const { items, update, ready } = useNegotiations();

  const [rate, setRate] = useState(1.2);
  const [min, setMin] = useState(5000);
  const [max, setMax] = useState(4500000);
  const [windowMinutes, setWindowMinutes] = useState(15);
  const [methods, setMethods] = useState<string[]>(["Multicaixa Express", "Transferência bancária"]);
  const [paused, setPaused] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  if (!checked || !session) return null;

  const queue = items.filter((n) => !["CANCELADA"].includes(n.status));
  const waiting = queue.filter((n) => n.status === "COMPROVATIVO_ENVIADO");
  const reserved = queue
    .filter((n) => ["AGUARDA_COMPROVATIVO", "COMPROVATIVO_ENVIADO", "DISPUTA"].includes(n.status))
    .reduce((s, n) => s + n.amount, 0);

  function toggleMethod(m: string) {
    setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  }

  return (
    <PanelShell
      session={session}
      title="Painel do Provedor de Liquidez"
      subtitle="Configure ofertas e taxas, valide comprovativos e confirme pagamentos."
      tone="Permissões: liquidez, ofertas, confirmações"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Liquidez disponível" value={formatKz(9250000)} hint="Pronta para reservar" />
        <StatCard label="Reservada agora" value={formatKz(reserved)} hint={`${queue.length} operações`} />
        <StatCard label="Comissões do mês" value={formatKz(184300)} hint={`Taxa actual ${rate.toFixed(2)}%`} />
        <StatCard label="Reputação" value="4,9 / 5" hint="1 284 operações concluídas" />
      </div>

      <Panel title="Configuração de oferta e taxas">
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-4">
            <div>
              <label className="flex items-center justify-between text-sm">
                <span>Taxa aplicada</span>
                <strong>{rate.toFixed(2)}%</strong>
              </label>
              <input
                type="range"
                min={0.2}
                max={3}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="mt-2 w-full"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-muted-foreground">Mínimo por operação (Kz)</label>
                <input
                  value={min}
                  onChange={(e) => setMin(Number(e.target.value.replace(/\D/g, "")) || 0)}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground">Máximo por operação (Kz)</label>
                <input
                  value={max}
                  onChange={(e) => setMax(Number(e.target.value.replace(/\D/g, "")) || 0)}
                  className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-muted-foreground">
                Janela de pagamento do cliente (mínimo {MIN_PROOF_MINUTES} minutos)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[5, 10, 15, 20, 30, 45, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => setWindowMinutes(m)}
                    className={`rounded-md border px-3 py-1.5 text-xs font-medium ${
                      windowMinutes === m
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border hover:bg-accent"
                    }`}
                  >
                    {m} min
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                Depois da janela, o cliente tem sempre no mínimo {MIN_PROOF_MINUTES} minutos para
                enviar o comprovativo.
              </p>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={paused} onChange={(e) => setPaused(e.target.checked)} />
              Pausar ofertas (não receber novas negociações)
            </label>
            <button
              onClick={() => setSaved(`Oferta actualizada: ${rate.toFixed(2)}% · janela ${windowMinutes} min · ${methods.length} métodos.`)}
              className="rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground"
            >
              Guardar oferta
            </button>
            {saved ? <p className="text-xs text-muted-foreground">{saved}</p> : null}
          </div>

          <div className="rounded-lg border border-border p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
              Métodos aceites
            </p>
            <div className="mt-3 grid gap-2">
              {paymentMethods.map((m) => (
                <label key={m} className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={methods.includes(m)}
                    onChange={() => toggleMethod(m)}
                  />
                  {m}
                </label>
              ))}
            </div>
            <p className="mt-4 text-xs text-muted-foreground">
              Pré-visualização no mercado: <strong className="text-foreground">{rate.toFixed(2)}%</strong>{" "}
              · {formatKz(min)} – {formatKz(max)} · {paused ? "pausado" : "online"}.
            </p>
          </div>
        </div>
      </Panel>

      <Panel title={`Comprovativos a validar (${waiting.length})`}>
        {!ready ? null : queue.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem negociações abertas.</p>
        ) : (
          <ul className="space-y-4">
            {queue.map((n) => (
              <li key={n.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {n.client} · {formatKz(n.amount)}
                    </p>
                    <p className="font-mono-code text-xs text-muted-foreground">
                      {n.id} · {products.find((p) => p.key === n.product)?.name} · {n.method} · taxa{" "}
                      {n.rate.toFixed(2)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge
                      status={
                        n.status === "AGUARDA_COMPROVATIVO"
                          ? "PENDENTE"
                          : n.status === "DISPUTA"
                            ? "RISK_REVIEW"
                            : n.status === "CONFIRMADA"
                              ? "LIQUIDADO"
                              : "PAGO"
                      }
                    />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {n.status === "AGUARDA_COMPROVATIVO"
                        ? `Cliente tem ${minutesLeft(n)} min`
                        : formatAgo(n.createdAt)}
                    </p>
                  </div>
                </div>

                {n.proof ? (
                  <div className="mt-3 rounded-md bg-muted/50 p-3 text-sm">
                    <p className="text-xs font-semibold uppercase text-muted-foreground">
                      Comprovativo do cliente
                    </p>
                    <p className="mt-1 font-medium">
                      {n.proof.method} · ref. {n.proof.reference || "—"}
                    </p>
                    <p className="text-muted-foreground">{n.proof.note}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{formatAgo(n.proof.at)}</p>
                  </div>
                ) : null}

                <div className="mt-3 flex flex-wrap gap-2">
                  {n.status === "COMPROVATIVO_ENVIADO" ? (
                    <>
                      <button
                        onClick={() =>
                          update(n.id, (x) => ({
                            ...x,
                            status: "CONFIRMADA",
                            events: [
                              ...x.events,
                              event("LP", "Comprovativo validado e pagamento confirmado."),
                              event("PAY", "Valor liquidado no saldo da loja."),
                            ],
                          }))
                        }
                        className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                      >
                        Confirmar pagamento
                      </button>
                      <button
                        onClick={() =>
                          update(n.id, (x) => ({
                            ...x,
                            status: "DISPUTA",
                            dispute: {
                              reason: "Comprovativo recusado pelo LP",
                              detail: "O LP não reconheceu a entrada do valor.",
                              at: Date.now(),
                            },
                            events: [
                              ...x.events,
                              event("LP", "Comprovativo recusado — disputa aberta automaticamente."),
                              event("PAY", "Valor congelado e caso enviado ao Admin."),
                            ],
                          }))
                        }
                        className="rounded-md border border-destructive/40 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10"
                      >
                        Recusar comprovativo
                      </button>
                    </>
                  ) : null}
                  <button
                    disabled
                    title="O LP não pode cancelar uma negociação aberta."
                    className="cursor-not-allowed rounded-md border border-border px-3 py-2 text-xs font-medium text-muted-foreground opacity-60"
                  >
                    Cancelar negociação (não permitido ao LP)
                  </button>
                </div>

                <ul className="mt-4 space-y-1 border-t border-border pt-3 text-xs text-muted-foreground">
                  {n.events.slice(-4).map((e, i) => (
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

      <Panel title="Concorrência no mercado">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-xs uppercase tracking-wide text-muted-foreground">
                <th className="pb-2 font-medium">LP</th>
                <th className="pb-2 font-medium">Taxa</th>
                <th className="pb-2 font-medium">Limites</th>
                <th className="pb-2 font-medium">Janela</th>
                <th className="pb-2 font-medium">Reputação</th>
              </tr>
            </thead>
            <tbody>
              {lpOffers.map((o) => (
                <tr key={o.id} className="border-t border-border">
                  <td className="py-3 font-medium">{o.lp}</td>
                  <td className="py-3">{o.rate.toFixed(2)}%</td>
                  <td className="py-3 text-muted-foreground">
                    {formatKz(o.min)} – {formatKz(o.max)}
                  </td>
                  <td className="py-3 text-muted-foreground">{o.windowMinutes} min</td>
                  <td className="py-3">
                    {o.rating.toFixed(1)} ★ <span className="text-muted-foreground">({o.trades})</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Regras completas do que o LP pode e não pode fazer em{" "}
          <Link to="/termos" className="underline">
            Termos e regras
          </Link>
          .
        </p>
      </Panel>

      <Panel title="Capacidade por método">
        <ul className="space-y-4">
          {[
            { label: "Multicaixa Express", used: 68 },
            { label: "Transferência bancária", used: 41 },
            { label: "UNITEL Money", used: 23 },
            { label: "USDT (TRC20)", used: 12 },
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
