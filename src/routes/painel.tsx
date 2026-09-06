import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  Home,
  Loader2,
  MoreHorizontal,
  Star,
  Store,
} from "lucide-react";
import { useState } from "react";

import { useDemoGuard } from "@/components/painel/shell";
import {
  WalletButton,
  WalletCard,
  WalletChip,
  WalletShell,
  walletInput,
} from "@/components/painel/wallet";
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
      { title: "Carteira — Saldo, P2P e cobranças | KwanzaPay" },
      {
        name: "description",
        content:
          "Carteira KwanzaPay: saldo, carregamento, levantamento, negociações P2P com provedores de liquidez, comprovativos, disputas e cobranças da sua loja.",
      },
      { property: "og:title", content: "Carteira — KwanzaPay" },
      {
        property: "og:description",
        content: "Saldo, carregamento P2P, comprovativos, disputas e liquidações da sua loja.",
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
          <Star className={`size-4 ${i <= value ? "fill-lime text-lime" : "text-ink-foreground/30"}`} />
        </button>
      ))}
    </div>
  );
}

function chipFor(status: Negotiation["status"]) {
  if (status === "CONFIRMADA") return <WalletChip tone="ok">Concluído</WalletChip>;
  if (status === "DISPUTA") return <WalletChip tone="bad">Em disputa</WalletChip>;
  if (status === "CANCELADA") return <WalletChip tone="muted">Cancelado</WalletChip>;
  if (status === "COMPROVATIVO_ENVIADO") return <WalletChip tone="warn">A verificar</WalletChip>;
  return <WalletChip tone="warn">Pendente</WalletChip>;
}

function ClientePanel() {
  const { session, checked } = useDemoGuard("cliente");
  const { items, add, update, ready } = useNegotiations();

  const [tab, setTab] = useState("inicio");
  const [step, setStep] = useState<"forma" | "metodo" | "valor" | "procura" | "lp">("forma");
  const [matched, setMatched] = useState<LpOffer | null>(null);
  const [amount, setAmount] = useState("50000");
  const [product, setProduct] = useState<ProductKey>("payp2p");
  const [method, setMethod] = useState(paymentMethods[0]!);
  const [wStep, setWStep] = useState<"forma" | "destino" | "valor" | "rever" | "feito">("forma");
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState(paymentMethods[1]!);
  const [withdrawDest, setWithdrawDest] = useState("");
  const [moreView, setMoreView] = useState<string | null>(null);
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
  const activity = [...items].sort((a, b) => b.createdAt - a.createdAt).slice(0, 8);

  function depositNumber(id: string, m: string) {
    const digits = Array.from(id).reduce((a, c) => a + c.charCodeAt(0), 0);
    if (m.includes("USDT")) return `TRC20 · TJ${digits}kZ9f2ax8QmPd${digits % 97}`;
    if (m.includes("UNITEL") || m.includes("Multicaixa"))
      return `9${(900000000 + (digits % 89999999)).toString()}`;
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
      const online = lpOffers.filter((o) => o.online);
      const source = pool.length ? pool : online;
      const offer = source[Math.floor(Math.random() * source.length)];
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
        event(
          "CLIENTE",
          `Marcado como pago via ${proofMethod} (ref. ${proofRef || "s/ referência"}) e comprovativo enviado ao LP.`,
        ),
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
    <WalletShell
      session={session}
      balanceLabel="Saldo KwanzaPay"
      balance={formatKz(2845000)}
      subline="≈ 3 050 USD · disponível para levantamento"
      bonus="Bónus de boas-vindas: 5 000 Kz em taxas"
      quickActions={[
        { label: "Adicionar", icon: ArrowDownToLine, onClick: () => setTab("adicionar") },
        { label: "Retirar", icon: ArrowUpFromLine, onClick: () => setTab("retirar") },
        { label: "Converter", icon: ArrowLeftRight, onClick: () => setTab("converter") },
      ]}
      nav={[
        { key: "inicio", label: "Início", icon: Home },
        { key: "adicionar", label: "Adicionar", icon: ArrowDownToLine },
        { key: "retirar", label: "Retirar", icon: ArrowUpFromLine },
        { key: "caixa", label: "Caixa", icon: Store },
        { key: "mais", label: "Mais", icon: MoreHorizontal },
      ]}
      tab={tab}
      onTab={setTab}
    >
      {tab === "inicio" ? (
        <>
          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5 p-4">
              <p className="text-[11px] uppercase tracking-wide text-ink-foreground/50">Em liquidação</p>
              <p className="mt-1 font-display text-sm font-bold">{formatKz(410500)}</p>
            </div>
            <div className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5 p-4">
              <p className="text-[11px] uppercase tracking-wide text-ink-foreground/50">Negociações</p>
              <p className="mt-1 font-display text-sm font-bold">{open.length} abertas</p>
            </div>
            <div className="rounded-2xl border border-ink-foreground/10 bg-ink-foreground/5 p-4">
              <p className="text-[11px] uppercase tracking-wide text-ink-foreground/50">Sucesso 7 dias</p>
              <p className="mt-1 font-display text-sm font-bold">96,4%</p>
            </div>
          </div>

          <WalletCard
            title="Atividade recente"
            action={
              <button onClick={() => setTab("mais")} className="text-xs font-semibold text-lime">
                Ver tudo
              </button>
            }
          >
            {!ready ? null : activity.length === 0 ? (
              <p className="text-sm text-ink-foreground/60">Sem movimentos ainda.</p>
            ) : (
              <ul className="space-y-4">
                {activity.map((n) => (
                  <li key={n.id} className="space-y-1.5">
                    <WalletChip
                      tone={
                        n.status === "CONFIRMADA"
                          ? "ok"
                          : n.status === "DISPUTA"
                            ? "bad"
                            : n.status === "CANCELADA"
                              ? "muted"
                              : "warn"
                      }
                    >
                      {n.status === "CONFIRMADA"
                        ? "Concluído"
                        : n.status === "DISPUTA"
                          ? "Em disputa"
                          : n.status === "CANCELADA"
                            ? "Cancelado"
                            : n.status === "COMPROVATIVO_ENVIADO"
                              ? "A verificar"
                              : "Pendente"}
                    </WalletChip>
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span className="flex size-10 items-center justify-center rounded-full bg-ink-foreground/10 font-display text-xs font-bold text-lime">
                          {n.lp.replace("LP ", "").slice(0, 2).toUpperCase()}
                        </span>
                        <div>
                          <p className="text-sm font-medium">
                            {n.status === "CANCELADA" ? "Negociação cancelada" : `Adicionado com ${n.lp}`}
                          </p>
                          <p className="text-xs text-ink-foreground/50">{n.method}</p>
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

      {tab === "adicionar" ? (
        <>
          <WalletCard title="Escolha o produto">
            <div className="grid gap-2.5 sm:grid-cols-2">
              {products.map((p) => (
                <button
                  key={p.key}
                  onClick={() => setProduct(p.key)}
                  className={`rounded-xl border p-4 text-left transition-colors ${
                    product === p.key
                      ? "border-lime bg-lime/10"
                      : "border-ink-foreground/15 hover:bg-ink-foreground/5"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-display text-sm font-semibold">{p.name}</span>
                    <span className="rounded-full bg-ink-foreground/10 px-2 py-0.5 text-[11px] text-ink-foreground/70">
                      {p.badge}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-ink-foreground/60">{p.tagline}</p>
                </button>
              ))}
            </div>
          </WalletCard>

          <WalletCard title="Carregar conta / pagar">
            {step === "metodo" ? (
              <div>
                <p className="text-sm text-ink-foreground/60">
                  Escolha o método de pagamento. Se o pagamento partir de uma loja, o valor vem já
                  preenchido com o preço do produto.
                </p>
                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  {paymentMethods.map((m) => (
                    <button
                      key={m}
                      onClick={() => {
                        setMethod(m);
                        setStep("valor");
                      }}
                      className="rounded-xl border border-ink-foreground/15 p-4 text-left text-sm font-medium transition-colors hover:border-lime hover:bg-lime/10"
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {step === "valor" ? (
              <div className="space-y-3">
                <p className="text-sm text-ink-foreground/60">
                  Método: <strong className="text-ink-foreground">{method}</strong> ·{" "}
                  <button onClick={() => setStep("metodo")} className="text-lime underline">
                    alterar
                  </button>
                </p>
                <div>
                  <label className="text-xs text-ink-foreground/50">Valor (Kz)</label>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                    inputMode="numeric"
                    className={`mt-1 ${walletInput()}`}
                  />
                </div>
                <WalletButton onClick={searchLp} disabled={!Number(amount)}>
                  Continuar
                </WalletButton>
                <p className="text-xs text-ink-foreground/50">
                  Produto: {products.find((p) => p.key === product)?.name}. O PAY procura
                  automaticamente um provedor de liquidez disponível.
                </p>
              </div>
            ) : null}

            {step === "procura" ? (
              <div className="flex flex-col items-center gap-4 py-10 text-center">
                <span className="relative flex size-16 items-center justify-center">
                  <span className="absolute inline-flex size-16 animate-ping rounded-full bg-lime/30" />
                  <span className="absolute inline-flex size-12 animate-pulse rounded-full bg-lime/20" />
                  <Loader2 className="relative size-8 animate-spin text-lime" />
                </span>
                <div>
                  <p className="font-display text-sm font-semibold">A procurar provedor de liquidez…</p>
                  <p className="mt-1 text-xs text-ink-foreground/50">
                    {formatKz(Number(amount) || 0)} · {method}. Assim que um LP aceitar, receberá os
                    dados para pagamento.
                  </p>
                </div>
                <WalletButton variant="ghost" onClick={() => setStep("valor")}>
                  Cancelar procura
                </WalletButton>
              </div>
            ) : null}

            {step === "lp" && matched ? (
              <div className="rounded-xl border border-lime/40 bg-lime/5 p-5">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="font-display text-sm font-semibold">LP encontrado — pedido aceite</p>
                    <p className="mt-1 flex items-center gap-2 text-xs text-ink-foreground/60">
                      <Stars value={Math.round(matched.rating)} /> {matched.rating.toFixed(1)} ·{" "}
                      {matched.trades} operações · confirma em {matched.avgConfirm}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-bold">{formatKz(Number(amount) || 0)}</p>
                    <p className="text-xs text-ink-foreground/50">
                      Taxa {matched.rate.toFixed(2)}% · janela {matched.windowMinutes} min
                    </p>
                  </div>
                </div>

                <div className="mt-4 grid gap-2.5 sm:grid-cols-2">
                  <div className="rounded-lg border border-ink-foreground/15 bg-ink p-3">
                    <p className="text-xs text-ink-foreground/50">Método</p>
                    <p className="text-sm font-medium">{method}</p>
                  </div>
                  <div className="rounded-lg border border-ink-foreground/15 bg-ink p-3">
                    <p className="text-xs text-ink-foreground/50">Número para depósito</p>
                    <p className="font-mono-code text-sm font-medium">
                      {depositNumber(matched.id, method)}
                    </p>
                  </div>
                  <div className="rounded-lg border border-ink-foreground/15 bg-ink p-3 sm:col-span-2">
                    <p className="text-xs text-ink-foreground/50">Titular</p>
                    <p className="text-sm font-medium">{matched.lp} · KwanzaPay Liquidez</p>
                  </div>
                </div>

                <p className="mt-3 text-xs text-ink-foreground/50">
                  Faça o pagamento para este número e marque como pago no separador Caixa. Após a
                  verificação, o valor é reflectido na sua conta PAY.
                </p>

                <div className="mt-4">
                  <WalletButton
                    onClick={() => {
                      setStep("metodo");
                      setMatched(null);
                      setTab("caixa");
                    }}
                  >
                    Já enviei — ir para a negociação
                  </WalletButton>
                </div>
              </div>
            ) : null}
          </WalletCard>
        </>
      ) : null}

      {tab === "retirar" ? (
        <WalletCard title="Retirar saldo">
          <div className="space-y-3">
            <p className="text-sm text-ink-foreground/60">
              Levante o saldo disponível para a sua conta bancária ou carteira móvel.
            </p>
            <div>
              <label className="text-xs text-ink-foreground/50">Método de levantamento</label>
              <select
                value={withdrawMethod}
                onChange={(e) => setWithdrawMethod(e.target.value)}
                className={`mt-1 ${walletInput()}`}
              >
                {paymentMethods.map((m) => (
                  <option key={m} className="bg-ink">
                    {m}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="text-xs text-ink-foreground/50">Valor (Kz)</label>
              <input
                value={withdrawAmount}
                onChange={(e) => {
                  setWithdrawAmount(e.target.value.replace(/\D/g, ""));
                  setWithdrawDone(null);
                }}
                inputMode="numeric"
                placeholder="Máx. 2 845 000"
                className={`mt-1 ${walletInput()}`}
              />
            </div>
            <WalletButton
              disabled={!Number(withdrawAmount) || Number(withdrawAmount) > 2845000}
              onClick={() =>
                setWithdrawDone(
                  `Pedido de levantamento de ${formatKz(Number(withdrawAmount))} via ${withdrawMethod} registado. Liquidação em até 24 h úteis.`,
                )
              }
            >
              Solicitar levantamento
            </WalletButton>
            {withdrawDone ? <p className="text-xs text-lime">{withdrawDone}</p> : null}
          </div>
        </WalletCard>
      ) : null}

      {tab === "converter" ? (
        <WalletCard title="Converter saldo">
          <div className="space-y-4">
            <p className="text-sm text-ink-foreground/60">
              Converta entre Kwanza e dólar digital ao câmbio informal do dia.
            </p>
            {[
              { from: "Kz AOA", to: "USDT", rate: "1 USDT ≈ 932 Kz" },
              { from: "Kz AOA", to: "USDC", rate: "1 USDC ≈ 930 Kz" },
            ].map((c) => (
              <div
                key={c.to}
                className="flex items-center justify-between rounded-xl border border-ink-foreground/15 p-4"
              >
                <div>
                  <p className="text-sm font-medium">
                    {c.from} → {c.to}
                  </p>
                  <p className="text-xs text-ink-foreground/50">{c.rate} · câmbio informal</p>
                </div>
                <WalletButton
                  variant="ghost"
                  onClick={() => {
                    setProduct("payusd");
                    setTab("adicionar");
                  }}
                >
                  Converter
                </WalletButton>
              </div>
            ))}
            <p className="text-xs text-ink-foreground/50">
              A conversão usa o PayUSD: um LP entrega o dólar digital após o seu pagamento em Kz.
            </p>
          </div>
        </WalletCard>
      ) : null}

      {tab === "caixa" ? (
        <>
          <WalletCard title={`Negociações abertas (${open.length})`}>
            {!ready ? null : open.length === 0 ? (
              <p className="text-sm text-ink-foreground/60">Sem negociações abertas.</p>
            ) : (
              <ul className="space-y-4">
                {open.map((n) => (
                  <li key={n.id} className="rounded-xl border border-ink-foreground/15 p-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <p className="font-medium">
                          {n.lp} · {formatKz(n.amount)}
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
                            ? `Faltam ${minutesLeft(n)} min para pagar`
                            : formatAgo(n.createdAt)}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-2">
                      {n.status === "AGUARDA_COMPROVATIVO" ? (
                        <>
                          <WalletButton
                            onClick={() => {
                              setProofFor(proofFor === n.id ? null : n.id);
                              setProofMethod(n.method);
                            }}
                          >
                            Marcar como pago + comprovativo
                          </WalletButton>
                          <WalletButton
                            variant="ghost"
                            onClick={() =>
                              update(n.id, (x) => ({
                                ...x,
                                status: "CANCELADA",
                                events: [
                                  ...x.events,
                                  event("CLIENTE", "Negociação cancelada pelo cliente antes do pagamento."),
                                ],
                              }))
                            }
                          >
                            Cancelar negociação
                          </WalletButton>
                        </>
                      ) : null}
                      {n.status === "COMPROVATIVO_ENVIADO" ? (
                        <WalletButton
                          variant="danger"
                          onClick={() => setDisputeFor(disputeFor === n.id ? null : n.id)}
                        >
                          Reclamar atraso / burla
                        </WalletButton>
                      ) : null}
                      {n.status === "DISPUTA" ? (
                        <WalletChip tone="bad">Em arbitragem do Admin — valor congelado</WalletChip>
                      ) : null}
                      {n.status !== "AGUARDA_COMPROVATIVO" ? (
                        <span className="self-center text-xs text-ink-foreground/40">
                          Já não é possível cancelar depois de marcar como pago
                        </span>
                      ) : null}
                    </div>

                    {proofFor === n.id ? (
                      <div className="mt-4 grid gap-3 border-t border-ink-foreground/10 pt-4 sm:grid-cols-3">
                        <div>
                          <label className="text-xs text-ink-foreground/50">Método utilizado</label>
                          <select
                            value={proofMethod}
                            onChange={(e) => setProofMethod(e.target.value)}
                            className={`mt-1 ${walletInput()}`}
                          >
                            {paymentMethods.map((m) => (
                              <option key={m} className="bg-ink">
                                {m}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div>
                          <label className="text-xs text-ink-foreground/50">Referência / talão</label>
                          <input
                            value={proofRef}
                            onChange={(e) => setProofRef(e.target.value)}
                            placeholder="Ex.: BAI-9928471"
                            className={`mt-1 ${walletInput()}`}
                          />
                        </div>
                        <div>
                          <label className="text-xs text-ink-foreground/50">Nota ao LP</label>
                          <input
                            value={proofNote}
                            onChange={(e) => setProofNote(e.target.value)}
                            placeholder="Pago às 09:12"
                            className={`mt-1 ${walletInput()}`}
                          />
                        </div>
                        <div className="flex flex-wrap items-center gap-3 sm:col-span-3">
                          <label className="rounded-xl border border-dashed border-ink-foreground/20 px-3 py-2 text-xs text-ink-foreground/50">
                            Anexar comprovativo (imagem ou PDF)
                            <input type="file" className="ml-2 text-xs" />
                          </label>
                          <WalletButton onClick={() => sendProof(n.id)}>Enviar ao LP</WalletButton>
                        </div>
                      </div>
                    ) : null}

                    {disputeFor === n.id ? (
                      <div className="mt-4 grid gap-3 border-t border-ink-foreground/10 pt-4 sm:grid-cols-3">
                        <div>
                          <label className="text-xs text-ink-foreground/50">Motivo</label>
                          <select
                            value={disputeReason}
                            onChange={(e) => setDisputeReason(e.target.value)}
                            className={`mt-1 ${walletInput()}`}
                          >
                            {disputeReasons.map((r) => (
                              <option key={r} className="bg-ink">
                                {r}
                              </option>
                            ))}
                          </select>
                        </div>
                        <div className="sm:col-span-2">
                          <label className="text-xs text-ink-foreground/50">Descrição</label>
                          <input
                            value={disputeDetail}
                            onChange={(e) => setDisputeDetail(e.target.value)}
                            placeholder="O LP não confirmou o pagamento há mais de 30 minutos."
                            className={`mt-1 ${walletInput()}`}
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <WalletButton variant="danger" onClick={() => openDispute(n.id)}>
                            Abrir reclamação
                          </WalletButton>
                        </div>
                      </div>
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

          <WalletCard title="Histórico e avaliação de LPs">
            {history.length === 0 ? (
              <p className="text-sm text-ink-foreground/60">Sem operações concluídas.</p>
            ) : (
              <ul className="space-y-3">
                {history.map((n) => (
                  <li
                    key={n.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-foreground/15 p-4"
                  >
                    <div>
                      <p className="text-sm font-medium">
                        {n.lp} · {formatKz(n.amount)}
                      </p>
                      <p className="font-mono-code text-xs text-ink-foreground/50">
                        {n.id} · {n.status} · {formatAgo(n.createdAt)}
                      </p>
                    </div>
                    {n.status === "CONFIRMADA" ? (
                      <div className="text-right">
                        <p className="text-xs text-ink-foreground/50">Desempenho do LP</p>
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
                      <WalletChip tone="muted">Cancelado</WalletChip>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </WalletCard>
        </>
      ) : null}

      {tab === "mais" ? (
        <>
          <WalletCard title="Cobranças recentes (API)">
            <ul className="space-y-3">
              {charges.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-mono-code text-xs">{c.id}</p>
                    <p className="text-xs text-ink-foreground/50">
                      {c.method} · {c.date}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-medium">{formatKz(c.amount)}</span>
                    <WalletChip
                      tone={
                        c.status === "LIQUIDADO" || c.status === "PAGO"
                          ? "ok"
                          : c.status === "RISK_REVIEW"
                            ? "bad"
                            : c.status === "EXPIRADO"
                              ? "muted"
                              : "warn"
                      }
                    >
                      {c.status}
                    </WalletChip>
                  </div>
                </li>
              ))}
            </ul>
          </WalletCard>

          <WalletCard title="Entregas de webhook">
            <ul className="space-y-3">
              {webhooks.map((w) => (
                <li key={w.at} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                  <div>
                    <p className="font-mono-code text-xs">{w.event}</p>
                    <p className="text-xs text-ink-foreground/50">{w.target}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <WalletChip tone={w.code === 200 ? "ok" : "bad"}>HTTP {w.code}</WalletChip>
                    <span className="text-xs text-ink-foreground/50">{w.at}</span>
                  </div>
                </li>
              ))}
            </ul>
          </WalletCard>

          <WalletCard title="Sobre a sua conta">
            <p className="text-sm text-ink-foreground/60">
              Regras do que clientes, lojas e LPs podem fazer em{" "}
              <Link to="/termos" className="text-lime underline">
                Termos e regras
              </Link>{" "}
              e funcionamento completo em{" "}
              <Link to="/saber-mais" className="text-lime underline">
                Saber mais
              </Link>
              .
            </p>
          </WalletCard>
        </>
      ) : null}
    </WalletShell>
  );
}
