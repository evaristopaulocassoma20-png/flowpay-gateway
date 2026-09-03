import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2, Star } from "lucide-react";
import { useState } from "react";

import { Panel, PanelShell, StatCard, StatusBadge, useDemoGuard } from "@/components/painel/shell";
import { formatKz } from "@/lib/demo-session";
import {
  event,
  formatAgo,
  lpOffers,
  minutesLeft,
  paymentMethods,
  products,
  useNegotiations,
  type LpOffer,
  type Negotiation,
  type ProductKey,
} from "@/lib/p2p";
import { disputeReasons } from "@/lib/rules";

export const Route = createFileRoute("/painel")({
  head: () => ({
    meta: [
      { title: "Painel da Loja — P2P, cobranças e liquidações | KwanzaPay" },
      {
        name: "description",
        content:
          "Negocie com provedores de liquidez, marque pagamentos, envie comprovativos, abra reclamações e acompanhe cobranças e webhooks da sua loja no KwanzaPay.",
      },
      { property: "og:title", content: "Painel da Loja — KwanzaPay" },
      {
        property: "og:description",
        content: "Mercado P2P, negociações, comprovativos, disputas e liquidações da sua loja.",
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

function Stars({ value, onSelect }: { value: number; onSelect?: (v: number) => void }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((i) => (
        <button
          key={i}
          type="button"
          disabled={!onSelect}
          onClick={() => onSelect?.(i)}
          aria-label={`${i} estrelas`}
          className={onSelect ? "transition-transform hover:scale-110" : "cursor-default"}
        >
          <Star
            className={`size-4 ${i <= value ? "fill-primary text-primary" : "text-muted-foreground"}`}
          />
        </button>
      ))}
    </div>
  );
}

function ClientePanel() {
  const { session, checked } = useDemoGuard("cliente");
  const { items, add, update, ready } = useNegotiations();

  const [step, setStep] = useState<"metodo" | "valor" | "procura" | "lp">("metodo");
  const [matched, setMatched] = useState<LpOffer | null>(null);
  const [amount, setAmount] = useState("50000");
  const [product, setProduct] = useState<ProductKey>("payp2p");
  const [method, setMethod] = useState(paymentMethods[0]!);
  const [proofFor, setProofFor] = useState<string | null>(null);
  const [proofRef, setProofRef] = useState("");
  const [proofNote, setProofNote] = useState("");
  const [proofMethod, setProofMethod] = useState(paymentMethods[0]!);
  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState(disputeReasons[0]!);
  const [disputeDetail, setDisputeDetail] = useState("");

  if (!checked || !session) return null;

  const open = items.filter((n) => !["CONFIRMADA", "CANCELADA"].includes(n.status));
  const history = items.filter((n) => ["CONFIRMADA", "CANCELADA"].includes(n.status));

  function depositNumber(id: string, m: string) {
    const digits = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
    if (m.includes("USDT")) return `TRC20 · TJ${digits}kZ9f2ax8QmPd${digits % 97}`;
    if (m.includes("UNITEL") || m.includes("Multicaixa")) return `9${(900000000 + (digits % 89999999)).toString()}`;
    return `AO06 0040 ${digits % 9999} ${(digits * 7) % 9999} ${(digits * 13) % 9999} ${digits % 99}`;
  }

  function searchLp() {
    const value = Number(amount) || 0;
    setStep("procura");
    setMatched(null);
    window.setTimeout(() => {
      const pool = lpOffers.filter(
        (o) => o.online && o.methods.includes(method) && value >= o.min && value <= o.max,
      );
      const offer = (pool.length ? pool : lpOffers.filter((o) => o.online))[
        Math.floor(Math.random() * (pool.length || lpOffers.filter((o) => o.online).length))
      ];
      if (!offer) {
        setStep("valor");
        return;
      }
      const n: Negotiation = {
        id: `neg_${Math.random().toString(16).slice(2, 6)}`,
        client: session!.name,
        lp: offer.lp,
        product,
        amount: value,
        rate: offer.rate,
        method,
        windowMinutes: offer.windowMinutes,
        createdAt: Date.now(),
        status: "AGUARDA_COMPROVATIVO",
        events: [
          event("CLIENTE", `Pedido de ${products.find((p) => p.key === product)?.name} via ${method}.`),
          event("LP", `${offer.lp} aceitou o pedido. Janela de pagamento: ${offer.windowMinutes} minutos.`),
        ],
      };
      add(n);
      setMatched(offer);
      setStep("lp");
    }, 2200);
  }


  function sendProof(id: string) {
    update(id, (n) => ({
      ...n,
      status: "COMPROVATIVO_ENVIADO",
      proof: { method: proofMethod, reference: proofRef, note: proofNote, at: Date.now() },
      events: [
        ...n.events,
        event("CLIENTE", `Marcado como pago via ${proofMethod} (ref. ${proofRef || "s/ referência"}) e comprovativo enviado ao LP.`),
      ],
    }));
    setProofFor(null);
    setProofRef("");
    setProofNote("");
  }

  function openDispute(id: string) {
    update(id, (n) => ({
      ...n,
      status: "DISPUTA",
      dispute: { reason: disputeReason, detail: disputeDetail, at: Date.now() },
      events: [
        ...n.events,
        event("CLIENTE", `Reclamação aberta: ${disputeReason}.`),
        event("PAY", "Valor congelado e caso enviado ao Admin."),
      ],
    }));
    setDisputeFor(null);
    setDisputeDetail("");
  }

  return (
    <PanelShell
      session={session}
      title="Painel da Loja"
      subtitle="Mercado P2P, negociações com LPs, cobranças, liquidações e webhooks."
      tone="Permissões: cobranças, P2P, saldo, webhooks"
    >
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Saldo liquidado" value={formatKz(2845000)} hint="Disponível para levantamento" />
        <StatCard label="Em liquidação" value={formatKz(410500)} hint="Confirmado pelo LP" />
        <StatCard label="Negociações abertas" value={String(open.length)} hint="Com provedores de liquidez" />
        <StatCard label="Taxa de sucesso" value="96,4%" hint="Últimos 7 dias" />
      </div>

      <Panel title="Produtos disponíveis para pagamento">
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {products.map((p) => (
            <button
              key={p.key}
              onClick={() => setProduct(p.key)}
              className={`rounded-lg border p-4 text-left transition-colors ${
                product === p.key ? "border-primary bg-primary/5" : "border-border hover:bg-accent"
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-display text-sm font-semibold">{p.name}</span>
                <span className="rounded-full bg-accent px-2 py-0.5 text-[11px] text-accent-foreground">
                  {p.badge}
                </span>
              </div>
              <p className="mt-1 text-xs text-muted-foreground">{p.tagline}</p>
            </button>
          ))}
        </div>
        <p className="mt-4 text-xs text-muted-foreground">
          Produto seleccionado para novas negociações:{" "}
          <strong className="text-foreground">{products.find((p) => p.key === product)?.name}</strong>.{" "}
          <Link to="/saber-mais" className="underline">
            Saber mais
          </Link>
        </p>
      </Panel>

      <Panel title="Carregar conta / novo pagamento">
        {step === "metodo" ? (
          <div>
            <p className="text-sm text-muted-foreground">
              Escolha o método de carregamento ou pagamento. Se o pagamento partir de uma loja, o
              valor vem já preenchido com o preço do produto.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {paymentMethods.map((m) => (
                <button
                  key={m}
                  onClick={() => {
                    setMethod(m);
                    setStep("valor");
                  }}
                  className="rounded-lg border border-border p-4 text-left text-sm font-medium transition-colors hover:border-primary hover:bg-primary/5"
                >
                  {m}
                </button>
              ))}
            </div>
          </div>
        ) : null}

        {step === "valor" ? (
          <div className="grid gap-3 sm:grid-cols-3">
            <div className="sm:col-span-3 text-sm text-muted-foreground">
              Método seleccionado: <strong className="text-foreground">{method}</strong> ·{" "}
              <button onClick={() => setStep("metodo")} className="underline">
                alterar
              </button>
            </div>
            <div className="sm:col-span-2">
              <label className="text-xs text-muted-foreground">Valor a carregar (Kz)</label>
              <input
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                inputMode="numeric"
                className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-end">
              <button
                onClick={searchLp}
                disabled={!Number(amount)}
                className="w-full rounded-md bg-primary px-3 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-40"
              >
                Continuar
              </button>
            </div>
            <p className="sm:col-span-3 text-xs text-muted-foreground">
              Produto: {products.find((p) => p.key === product)?.name}. Depois de confirmar, o PAY
              procura automaticamente um provedor de liquidez disponível.
            </p>
          </div>
        ) : null}

        {step === "procura" ? (
          <div className="flex flex-col items-center gap-4 py-10 text-center">
            <span className="relative flex size-16 items-center justify-center">
              <span className="absolute inline-flex size-16 animate-ping rounded-full bg-primary/30" />
              <span className="absolute inline-flex size-12 animate-pulse rounded-full bg-primary/20" />
              <Loader2 className="relative size-8 animate-spin text-primary" />
            </span>
            <div>
              <p className="font-display text-sm font-semibold">A procurar provedor de liquidez…</p>
              <p className="mt-1 text-xs text-muted-foreground">
                {formatKz(Number(amount) || 0)} · {method}. Assim que um LP aceitar, receberá os
                dados para pagamento.
              </p>
            </div>
            <button
              onClick={() => setStep("valor")}
              className="rounded-md border border-border px-3 py-1.5 text-xs font-medium hover:bg-accent"
            >
              Cancelar procura
            </button>
          </div>
        ) : null}

        {step === "lp" && matched ? (
          <div className="rounded-lg border border-primary/40 bg-primary/5 p-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-display text-sm font-semibold">LP encontrado — pedido aceite</p>
                <p className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
                  <Stars value={Math.round(matched.rating)} /> {matched.rating.toFixed(1)} ·{" "}
                  {matched.trades} operações · confirma em {matched.avgConfirm}
                </p>
              </div>
              <div className="text-right">
                <p className="font-display text-lg font-bold">{formatKz(Number(amount) || 0)}</p>
                <p className="text-xs text-muted-foreground">
                  Taxa {matched.rate.toFixed(2)}% · janela {matched.windowMinutes} min
                </p>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-md border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">Método</p>
                <p className="text-sm font-medium">{method}</p>
              </div>
              <div className="rounded-md border border-border bg-background p-3">
                <p className="text-xs text-muted-foreground">Número para depósito</p>
                <p className="font-mono-code text-sm font-medium">{depositNumber(matched.id, method)}</p>
              </div>
              <div className="rounded-md border border-border bg-background p-3 sm:col-span-2">
                <p className="text-xs text-muted-foreground">Titular</p>
                <p className="text-sm font-medium">{matched.lp} · KwanzaPay Liquidez</p>
              </div>
            </div>

            <p className="mt-3 text-xs text-muted-foreground">
              Faça o pagamento para este número e marque como pago em “As minhas negociações”. Após a
              verificação do comprovativo, o valor é reflectido na sua conta PAY.
            </p>

            <button
              onClick={() => {
                setStep("metodo");
                setMatched(null);
              }}
              className="mt-4 rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
            >
              Já enviei — ir para a negociação
            </button>
          </div>
        ) : null}
      </Panel>


      <Panel title="As minhas negociações">
        {!ready ? null : open.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem negociações abertas.</p>
        ) : (
          <ul className="space-y-4">
            {open.map((n) => (
              <li key={n.id} className="rounded-lg border border-border p-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-medium">
                      {n.lp} · {formatKz(n.amount)}
                    </p>
                    <p className="font-mono-code text-xs text-muted-foreground">
                      {n.id} · {products.find((p) => p.key === n.product)?.name} · {n.method} · taxa{" "}
                      {n.rate.toFixed(2)}%
                    </p>
                  </div>
                  <div className="text-right">
                    <StatusBadge status={n.status === "AGUARDA_COMPROVATIVO" ? "PENDENTE" : n.status === "DISPUTA" ? "RISK_REVIEW" : "PAGO"} />
                    <p className="mt-1 text-xs text-muted-foreground">
                      {n.status === "AGUARDA_COMPROVATIVO"
                        ? `Faltam ${minutesLeft(n)} min para pagar`
                        : formatAgo(n.createdAt)}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex flex-wrap gap-2">
                  {n.status === "AGUARDA_COMPROVATIVO" ? (
                    <>
                      <button
                        onClick={() => {
                          setProofFor(proofFor === n.id ? null : n.id);
                          setProofMethod(n.method);
                        }}
                        className="rounded-md bg-primary px-3 py-2 text-xs font-semibold text-primary-foreground"
                      >
                        Marcar como pago + comprovativo
                      </button>
                      <button
                        onClick={() =>
                          update(n.id, (x) => ({
                            ...x,
                            status: "CANCELADA",
                            events: [...x.events, event("CLIENTE", "Negociação cancelada pelo cliente antes do pagamento.")],
                          }))
                        }
                        className="rounded-md border border-border px-3 py-2 text-xs font-medium hover:bg-accent"
                      >
                        Cancelar negociação
                      </button>
                    </>
                  ) : null}
                  {n.status === "COMPROVATIVO_ENVIADO" ? (
                    <button
                      onClick={() => setDisputeFor(disputeFor === n.id ? null : n.id)}
                      className="rounded-md border border-destructive/40 px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10"
                    >
                      Reclamar atraso / burla
                    </button>
                  ) : null}
                  {n.status === "DISPUTA" ? (
                    <span className="rounded-md bg-destructive/10 px-3 py-2 text-xs font-medium text-destructive">
                      Em arbitragem do Admin — valor congelado
                    </span>
                  ) : null}
                  {n.status !== "AGUARDA_COMPROVATIVO" ? (
                    <span className="rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
                      Já não é possível cancelar depois de marcar como pago
                    </span>
                  ) : null}
                </div>

                {proofFor === n.id ? (
                  <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                    <div>
                      <label className="text-xs text-muted-foreground">Método utilizado</label>
                      <select
                        value={proofMethod}
                        onChange={(e) => setProofMethod(e.target.value)}
                        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      >
                        {paymentMethods.map((m) => (
                          <option key={m}>{m}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Referência / talão</label>
                      <input
                        value={proofRef}
                        onChange={(e) => setProofRef(e.target.value)}
                        placeholder="Ex.: BAI-9928471"
                        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-muted-foreground">Nota ao LP</label>
                      <input
                        value={proofNote}
                        onChange={(e) => setProofNote(e.target.value)}
                        placeholder="Pago às 09:12"
                        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      />
                    </div>
                    <div className="sm:col-span-3 flex flex-wrap items-center gap-3">
                      <label className="rounded-md border border-dashed border-border px-3 py-2 text-xs text-muted-foreground">
                        Anexar comprovativo (imagem ou PDF)
                        <input type="file" className="ml-2 text-xs" />
                      </label>
                      <button
                        onClick={() => sendProof(n.id)}
                        className="rounded-md bg-primary px-4 py-2 text-xs font-semibold text-primary-foreground"
                      >
                        Enviar ao LP
                      </button>
                    </div>
                  </div>
                ) : null}

                {disputeFor === n.id ? (
                  <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-3">
                    <div>
                      <label className="text-xs text-muted-foreground">Motivo</label>
                      <select
                        value={disputeReason}
                        onChange={(e) => setDisputeReason(e.target.value)}
                        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      >
                        {disputeReasons.map((r) => (
                          <option key={r}>{r}</option>
                        ))}
                      </select>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="text-xs text-muted-foreground">Descrição</label>
                      <input
                        value={disputeDetail}
                        onChange={(e) => setDisputeDetail(e.target.value)}
                        placeholder="O LP não confirmou o pagamento há mais de 30 minutos."
                        className="mt-1 w-full rounded-md border border-border bg-background px-3 py-2 text-sm"
                      />
                    </div>
                    <button
                      onClick={() => openDispute(n.id)}
                      className="rounded-md bg-destructive px-4 py-2 text-xs font-semibold text-destructive-foreground sm:col-span-3 sm:w-fit"
                    >
                      Abrir reclamação
                    </button>
                  </div>
                ) : null}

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

      <Panel title="Histórico e avaliação de LPs">
        {history.length === 0 ? (
          <p className="text-sm text-muted-foreground">Sem operações concluídas.</p>
        ) : (
          <ul className="space-y-3">
            {history.map((n) => (
              <li key={n.id} className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border p-4">
                <div>
                  <p className="text-sm font-medium">
                    {n.lp} · {formatKz(n.amount)}
                  </p>
                  <p className="font-mono-code text-xs text-muted-foreground">
                    {n.id} · {n.status} · {formatAgo(n.createdAt)}
                  </p>
                </div>
                {n.status === "CONFIRMADA" ? (
                  <div className="text-right">
                    <p className="text-xs text-muted-foreground">Desempenho do LP</p>
                    <Stars
                      value={n.rating ?? 0}
                      onSelect={(v) =>
                        update(n.id, (x) => ({
                          ...x,
                          rating: v,
                          events: [...x.events, event("CLIENTE", `Avaliação: ${v} estrelas.`)],
                        }))
                      }
                    />
                  </div>
                ) : (
                  <StatusBadge status="EXPIRADO" />
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>

      <Panel title="Cobranças recentes (API)">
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
