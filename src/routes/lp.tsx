import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BadgeCheck,
  CircleCheckBig,
  HandCoins,
  Home,
  MoreHorizontal,
  PauseCircle,
  Settings2,
} from "lucide-react";
import { useState } from "react";

import { useDemoGuard } from "@/components/painel/shell";
import { NegotiationChat } from "@/components/painel/negotiation-chat";
import {
  WalletButton,
  WalletCard,
  WalletChip,
  WalletShell,
  walletInput,
} from "@/components/painel/wallet";
import { formatKz } from "@/lib/demo-session";
import {
  MIN_PROOF_MINUTES,
  approveNegotiationPayment,
  event,
  formatAgo,
  lpOffers,
  minutesLeft,
  paymentMethods,
  products,
  useNegotiations,
  type Negotiation,
  type NegotiationMessage,
} from "@/lib/p2p";

export const Route = createFileRoute("/lp")({
  head: () => ({
    meta: [
      { title: "Carteira do LP — Ofertas, taxas e confirmações | KwanzaPay" },
      {
        name: "description",
        content:
          "Carteira do Provedor de Liquidez: saldo, reservas, configuração de taxas e limites, validação de comprovativos e confirmação de pagamentos no KwanzaPay.",
      },
      { property: "og:title", content: "Carteira do LP — KwanzaPay" },
      {
        property: "og:description",
        content: "Ofertas P2P, taxas, comprovativos, confirmações e disputas do provedor de liquidez.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: LpPanel,
});

function chipFor(status: Negotiation["status"]) {
  if (status === "CONFIRMADA") return <WalletChip tone="ok">Liquidado</WalletChip>;
  if (status === "DISPUTA") return <WalletChip tone="bad">Em disputa</WalletChip>;
  if (status === "CANCELADA") return <WalletChip tone="muted">Cancelado</WalletChip>;
  if (status === "COMPROVATIVO_ENVIADO") return <WalletChip tone="warn">Comprovativo enviado</WalletChip>;
  return <WalletChip tone="warn">A aguardar pagamento</WalletChip>;
}

function LpPanel() {
  const { session, checked } = useDemoGuard("lp");
  const { items, update, ready } = useNegotiations();

  const [tab, setTab] = useState("inicio");
  const [chatFor, setChatFor] = useState<string | null>(null);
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
  const recent = [...queue].sort((a, b) => b.createdAt - a.createdAt).slice(0, 5);

  function toggleMethod(m: string) {
    setMethods((prev) => (prev.includes(m) ? prev.filter((x) => x !== m) : [...prev, m]));
  }

  return (
    <WalletShell
      session={session}
      balanceLabel="Liquidez disponível"
      balance={formatKz(9250000)}
      subline={`${formatKz(reserved)} reservados em ${queue.length} operações`}
      bonus="Comissões do mês: 184 300 Kz"
      quickActions={[
        { label: "Confirmar", icon: CircleCheckBig, onClick: () => setTab("confirmar") },
        { label: "Oferta", icon: Settings2, onClick: () => setTab("oferta") },
        { label: paused ? "Retomar" : "Pausar", icon: PauseCircle, onClick: () => setPaused((v) => !v) },
      ]}
      nav={[
        { key: "inicio", label: "Início", icon: Home },
        { key: "confirmar", label: "Confirmar", icon: BadgeCheck },
        { key: "oferta", label: "Oferta", icon: Settings2 },
        { key: "ganhos", label: "Ganhos", icon: HandCoins },
        { key: "mais", label: "Mais", icon: MoreHorizontal },
      ]}
      tab={tab}
      onTab={setTab}
      notificationCount={waiting.length}
      onNotifications={() => setTab("confirmar")}
    >
      {paused ? (
        <div className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-5 py-3 text-sm text-amber-300">
          Ofertas pausadas — não está a receber novas negociações.
        </div>
      ) : null}

      {tab === "inicio" ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5 p-4">
              <p className="text-[11px] uppercase tracking-wide text-ink-foreground/50">Reservada</p>
              <p className="mt-1 font-display text-sm font-bold">{formatKz(reserved)}</p>
            </div>
            <div className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5 p-4">
              <p className="text-[11px] uppercase tracking-wide text-ink-foreground/50">A validar</p>
              <p className="mt-1 font-display text-sm font-bold">{waiting.length}</p>
            </div>
            <div className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5 p-4">
              <p className="text-[11px] uppercase tracking-wide text-ink-foreground/50">Reputação</p>
              <p className="mt-1 font-display text-sm font-bold">4,9 ★</p>
            </div>
          </div>

          <WalletCard
            title="Atividade recente"
            action={
              <button onClick={() => setTab("confirmar")} className="text-xs font-semibold text-lime">
                Ver tudo
              </button>
            }
          >
            {!ready ? null : recent.length === 0 ? (
              <p className="text-sm text-ink-foreground/60">Sem operações.</p>
            ) : (
              <ul className="space-y-4">
                {recent.map((n) => (
                  <li key={n.id} className="space-y-1.5">
                    {chipFor(n.status)}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-full bg-ink-foreground/10 font-display text-xs font-bold text-lime">
                          {n.client.slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-medium">{n.client}</p>
                          <p className="text-xs text-ink-foreground/50">
                            {products.find((p) => p.key === n.product)?.name} · {n.method}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold">{formatKz(n.amount)}</p>
                        <p className="text-xs text-ink-foreground/50">{formatAgo(n.createdAt)}</p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </WalletCard>
        </>
      ) : null}

      {tab === "confirmar" ? (
        <WalletCard title={`Comprovativos a validar (${waiting.length})`}>
          {!ready ? null : queue.length === 0 ? (
            <p className="text-sm text-ink-foreground/60">Sem negociações abertas.</p>
          ) : (
            <ul className="space-y-4">
              {queue.map((n) => (
                <li key={n.id} className="rounded-xl border border-ink-foreground/15 p-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <p className="font-medium">
                        {n.client} · {formatKz(n.amount)}
                      </p>
                      <p className="font-mono-code text-xs text-ink-foreground/50">
                        {n.id} · {products.find((p) => p.key === n.product)?.name} · {n.method} · taxa{" "}
                        {n.rate.toFixed(2)}%
                      </p>
                    </div>
                    <div className="text-right">
                      {chipFor(n.status)}
                      <p className="mt-1 text-xs text-ink-foreground/50">
                        {n.status === "AGUARDA_COMPROVATIVO"
                          ? `Cliente tem ${minutesLeft(n)} min`
                          : formatAgo(n.createdAt)}
                      </p>
                    </div>
                  </div>

                  {n.proof ? (
                    <div className="mt-3 rounded-lg bg-ink-foreground/5 p-3 text-sm">
                      <p className="text-xs font-semibold uppercase text-ink-foreground/50">
                        Comprovativo do cliente
                      </p>
                      <p className="mt-1 font-medium">
                        {n.proof.method} · ref. {n.proof.reference || "—"}
                      </p>
                      <p className="text-ink-foreground/60">{n.proof.note}</p>
                      <p className="mt-1 text-xs text-ink-foreground/40">{formatAgo(n.proof.at)}</p>
                    </div>
                  ) : null}

                  <div className="mt-3 flex flex-wrap gap-2">
                    {n.status === "COMPROVATIVO_ENVIADO" ? (
                      <>
                        <WalletButton
                          onClick={() => update(n.id, (x) => approveNegotiationPayment(x))}
                        >
                          Confirmar pagamento
                        </WalletButton>
                        <WalletButton
                          variant="danger"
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
                        >
                          Recusar comprovativo
                        </WalletButton>
                      </>
                    ) : null}
                    <span className="self-center text-xs text-ink-foreground/40">
                      O LP não pode cancelar uma negociação aberta
                    </span>
                  </div>

                  <div className="mt-3">
                    <WalletButton
                      variant="ghost"
                      onClick={() => setChatFor(chatFor === n.id ? null : n.id)}
                    >
                      {chatFor === n.id ? "Fechar chat" : "Abrir chat da negociação"}
                    </WalletButton>
                  </div>

                  {chatFor === n.id ? (
                    <NegotiationChat
                      negotiation={n}
                      role="lp"
                      onSendMessage={(message: NegotiationMessage) =>
                        update(n.id, (x) => ({
                          ...x,
                          messages: [...(x.messages ?? []), message],
                          events: [...x.events, event("LP", `Mensagem no chat: ${message.body}`)],
                        }))
                      }
                      onApprove={() => update(n.id, (x) => approveNegotiationPayment(x))}
                      onReject={() =>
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
                    />
                  ) : null}

                  <ul className="mt-4 space-y-1 border-t border-ink-foreground/10 pt-3 text-xs text-ink-foreground/50">
                    {n.events.slice(-4).map((e, i) => (
                      <li key={i}>
                        <span className="font-medium text-ink-foreground">{e.actor}</span> · {e.text} ·{" "}
                        {formatAgo(e.at)}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          )}
        </WalletCard>
      ) : null}

      {tab === "oferta" ? (
        <WalletCard title="Configuração de oferta e taxas">
          <div className="space-y-5">
            <div>
              <label className="flex items-center justify-between text-sm">
                <span>Taxa aplicada</span>
                <strong className="text-lime">{rate.toFixed(2)}%</strong>
              </label>
              <input
                type="range"
                min={0.2}
                max={3}
                step={0.1}
                value={rate}
                onChange={(e) => setRate(Number(e.target.value))}
                className="mt-2 w-full accent-[oklch(0.87_0.2_130)]"
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-ink-foreground/50">Mínimo por operação (Kz)</label>
                <input
                  value={min}
                  onChange={(e) => setMin(Number(e.target.value.replace(/\D/g, "")) || 0)}
                  className={`mt-1 ${walletInput()}`}
                />
              </div>
              <div>
                <label className="text-xs text-ink-foreground/50">Máximo por operação (Kz)</label>
                <input
                  value={max}
                  onChange={(e) => setMax(Number(e.target.value.replace(/\D/g, "")) || 0)}
                  className={`mt-1 ${walletInput()}`}
                />
              </div>
            </div>
            <div>
              <label className="text-xs text-ink-foreground/50">
                Janela de pagamento do cliente (mínimo {MIN_PROOF_MINUTES} minutos)
              </label>
              <div className="mt-2 flex flex-wrap gap-2">
                {[5, 10, 15, 20, 30, 45, 60].map((m) => (
                  <button
                    key={m}
                    onClick={() => setWindowMinutes(m)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                      windowMinutes === m
                        ? "border-lime bg-lime/10 text-lime"
                        : "border-ink-foreground/20 hover:bg-ink-foreground/10"
                    }`}
                  >
                    {m} min
                  </button>
                ))}
              </div>
              <p className="mt-2 text-xs text-ink-foreground/50">
                Depois da janela, o cliente tem sempre no mínimo {MIN_PROOF_MINUTES} minutos para enviar o
                comprovativo.
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-ink-foreground/50">
                Métodos aceites
              </p>
              <div className="mt-2 grid gap-2 sm:grid-cols-2">
                {paymentMethods.map((m) => (
                  <label key={m} className="flex items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={methods.includes(m)}
                      onChange={() => toggleMethod(m)}
                      className="accent-[oklch(0.87_0.2_130)]"
                    />
                    {m}
                  </label>
                ))}
              </div>
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={paused}
                onChange={(e) => setPaused(e.target.checked)}
                className="accent-[oklch(0.87_0.2_130)]"
              />
              Pausar ofertas (não receber novas negociações)
            </label>
            <WalletButton
              onClick={() =>
                setSaved(
                  `Oferta actualizada: ${rate.toFixed(2)}% · janela ${windowMinutes} min · ${methods.length} métodos.`,
                )
              }
            >
              Guardar oferta
            </WalletButton>
            {saved ? <p className="text-xs text-lime">{saved}</p> : null}
            <p className="text-xs text-ink-foreground/50">
              Pré-visualização no mercado:{" "}
              <strong className="text-ink-foreground">{rate.toFixed(2)}%</strong> · {formatKz(min)} –{" "}
              {formatKz(max)} · {paused ? "pausado" : "online"}.
            </p>
          </div>
        </WalletCard>
      ) : null}

      {tab === "ganhos" ? (
        <WalletCard title="Capacidade por método">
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
                  <span className="text-ink-foreground/50">{m.used}% utilizado</span>
                </div>
                <div className="mt-1.5 h-2 w-full rounded-full bg-ink-foreground/10">
                  <div className="h-2 rounded-full bg-lime" style={{ width: `${m.used}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </WalletCard>
      ) : null}

      {tab === "mais" ? (
        <>
          <WalletCard title="Concorrência no mercado">
            <ul className="space-y-3">
              {lpOffers.map((o) => (
                <li
                  key={o.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-ink-foreground/15 p-4 text-sm"
                >
                  <div>
                    <p className="font-medium">{o.lp}</p>
                    <p className="text-xs text-ink-foreground/50">
                      {formatKz(o.min)} – {formatKz(o.max)} · {o.windowMinutes} min
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-lime">{o.rate.toFixed(2)}%</p>
                    <p className="text-xs text-ink-foreground/50">
                      {o.rating.toFixed(1)} ★ ({o.trades})
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </WalletCard>

          <WalletCard title="Regras do LP">
            <p className="text-sm text-ink-foreground/60">
              Regras completas do que o LP pode e não pode fazer em{" "}
              <Link to="/termos" className="text-lime underline">
                Termos e regras
              </Link>
              .
            </p>
          </WalletCard>
        </>
      ) : null}
    </WalletShell>
  );
}
