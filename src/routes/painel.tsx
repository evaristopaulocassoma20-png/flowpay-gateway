import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeftRight,
  ArrowDownToLine,
  ArrowUpFromLine,
  CheckCircle2,
  Home,
  Loader2,
  MoreHorizontal,
  Star,
  Store,
} from "lucide-react";
import { useState } from "react";

import { useDemoGuard } from "@/components/painel/shell";
import { NegotiationChat, type PaymentProofDraft } from "@/components/painel/negotiation-chat";
import {
  InfoRow,
  OptionRow,
  StepFlow,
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
  type NegotiationMessage,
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

const withdrawKinds = [
  {
    key: "banco",
    title: "Conta bancária",
    desc: "Transferência para IBAN em Angola.",
    eta: "até 24 h",
    methods: ["Transferência bancária", "Multicaixa Express"],
  },
  {
    key: "movel",
    title: "Carteira móvel",
    desc: "Envio directo para número de telemóvel.",
    eta: "1–10 min",
    methods: ["UNITEL Money", "Multicaixa Express"],
  },
  {
    key: "cripto",
    title: "Dólar digital",
    desc: "Levantamento em USDT ou USDC (PayUSD).",
    eta: "5–30 min",
    methods: ["USDT (TRC20)", "USDC (TRC20)"],
  },
];

const moreTitles: Record<string, string> = {
  perfil: "Perfil",
  verificacao: "Verificação da conta",
  seguranca: "Segurança",
  api: "Conectividade e API",
  config: "Configurações",
  ajuda: "Ajuda e regras",
};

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
  const [matchedNegotiationId, setMatchedNegotiationId] = useState<string | null>(null);
  const [chatFor, setChatFor] = useState<string | null>(null);
  const [amount, setAmount] = useState("50000");
  const [product, setProduct] = useState<ProductKey>("payp2p");
  const [method, setMethod] = useState(paymentMethods[0]!);
  const [wStep, setWStep] = useState<"forma" | "destino" | "valor" | "rever" | "feito">("forma");
  const [withdrawKind, setWithdrawKind] = useState(withdrawKinds[0]!.key);
  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawMethod, setWithdrawMethod] = useState(withdrawKinds[0]!.methods[0]!);
  const [withdrawDest, setWithdrawDest] = useState("");
  const [moreView, setMoreView] = useState<string | null>(null);
  const [disputeFor, setDisputeFor] = useState<string | null>(null);
  const [disputeReason, setDisputeReason] = useState(disputeReasons[0]!);
  const [disputeDetail, setDisputeDetail] = useState("");

  if (!checked || !session) return null;

  const balanceKz =
    2845000 +
    items.reduce(
      (total, negotiation) =>
        total +
        (negotiation.client === session.name && negotiation.creditedAt ? negotiation.amount : 0),
      0,
    );
  const depositIndex = ["forma", "metodo", "valor", "procura", "lp"].indexOf(step);
  const withdrawIndex = ["forma", "destino", "valor", "rever", "feito"].indexOf(wStep);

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
      setMatchedNegotiationId(n.id);
      add(n);
      setMatched(offer);
      setStep("lp");
    }, 2200);
  }

  function sendChatMessage(id: string, message: NegotiationMessage) {
    update(id, (n) => ({
      ...n,
      messages: [...(n.messages ?? []), message],
      events: [...n.events, event(message.author, `Mensagem no chat: ${message.body}`)],
    }));
  }

  function sendPaymentProof(id: string, draft: PaymentProofDraft) {
    update(id, (n) => {
      if (n.status !== "AGUARDA_COMPROVATIVO") return n;
      const at = Date.now();
      const message: NegotiationMessage = {
        id: `msg_${at}_${Math.random().toString(16).slice(2, 6)}`,
        author: "CLIENTE",
        body: "Pagamento realizado. Enviei os dados para o LP verificar.",
        at,
        ...(draft.attachment ? { attachment: draft.attachment } : {}),
      };
      return {
        ...n,
        status: "COMPROVATIVO_ENVIADO",
        proof: {
          method: n.method,
          reference: draft.reference,
          note: draft.note,
          at,
          ...(draft.attachment ? { attachment: draft.attachment } : {}),
        },
        messages: [...(n.messages ?? []), message],
        events: [
          ...n.events,
          event("CLIENTE", "Pagamento marcado como realizado; o LP foi notificado para verificar o comprovativo."),
        ],
      };
    });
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
      balance={formatKz(balanceKz)}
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
        <WalletCard title="Depositar">
          <StepFlow
            steps={["Forma de depósito", "Método de pagamento", "Valor", "Procura de LP", "Dados para pagar"]}
            current={depositIndex}
            onBack={
              step === "forma" || step === "lp"
                ? undefined
                : () => setStep(step === "metodo" ? "forma" : step === "valor" ? "metodo" : "valor")
            }
          >
            {step === "forma" ? (
              <div className="space-y-2.5">
                <p className="text-sm text-ink-foreground/60">
                  Primeiro escolha como quer depositar. Só depois aparecem as opções seguintes.
                </p>
                {products.map((p) => (
                  <OptionRow
                    key={p.key}
                    title={p.name}
                    desc={p.tagline}
                    badge={p.badge}
                    selected={product === p.key}
                    onClick={() => {
                      setProduct(p.key);
                      setStep("metodo");
                    }}
                  />
                ))}
              </div>
            ) : null}

            {step === "metodo" ? (
              <div className="space-y-2.5">
                <p className="text-sm text-ink-foreground/60">
                  {products.find((p) => p.key === product)?.name} · escolha o método de pagamento que
                  vai utilizar.
                </p>
                {paymentMethods.map((m) => (
                  <OptionRow
                    key={m}
                    title={m}
                    selected={method === m}
                    onClick={() => {
                      setMethod(m);
                      setStep("valor");
                    }}
                  />
                ))}
              </div>
            ) : null}

            {step === "valor" ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 p-4">
                  <InfoRow label="Forma" value={products.find((p) => p.key === product)?.name ?? ""} />
                  <InfoRow label="Método" value={method} />
                </div>
                <div>
                  <label className="text-xs text-ink-foreground/50">Valor a depositar (Kz)</label>
                  <input
                    value={amount}
                    onChange={(e) => setAmount(e.target.value.replace(/\D/g, ""))}
                    inputMode="numeric"
                    className={`mt-1 ${walletInput()}`}
                  />
                  <p className="mt-2 text-xs text-ink-foreground/50">
                    Se o pagamento partir de uma loja, este valor já vem preenchido com o preço do
                    produto.
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  {[10000, 25000, 50000, 100000].map((v) => (
                    <button
                      key={v}
                      onClick={() => setAmount(String(v))}
                      className="rounded-full border border-ink-foreground/20 px-3 py-1.5 text-xs transition-colors hover:border-lime hover:text-lime"
                    >
                      {formatKz(v)}
                    </button>
                  ))}
                </div>
                <WalletButton onClick={searchLp} disabled={!Number(amount)}>
                  Procurar provedor
                </WalletButton>
              </div>
            ) : null}

            {step === "procura" ? (
              <div className="flex flex-col items-center gap-5 py-10 text-center">
                <span className="relative flex size-20 items-center justify-center">
                  <span className="absolute size-16 rounded-full bg-lime/25 animate-radar" />
                  <span
                    className="absolute size-16 rounded-full bg-lime/20 animate-radar"
                    style={{ animationDelay: "0.6s" }}
                  />
                  <span
                    className="absolute size-16 rounded-full bg-lime/15 animate-radar"
                    style={{ animationDelay: "1.2s" }}
                  />
                  <span className="relative flex size-14 items-center justify-center rounded-full bg-lime/15">
                    <Loader2 className="size-7 animate-spin text-lime" />
                  </span>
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
                  <div className="min-w-0">
                    <p className="font-display text-sm font-semibold">LP encontrado — pedido aceite</p>
                    <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-ink-foreground/60">
                      <Stars value={Math.round(matched.rating)} /> {matched.rating.toFixed(1)} ·{" "}
                      {matched.trades} operações · confirma em {matched.avgConfirm}
                    </p>
                  <div className="mt-2">
                    <WalletChip tone={matched.online ? "ok" : "muted"}>
                      {matched.online ? "LP online agora" : "LP offline"}
                    </WalletChip>
                  </div>
                  </div>
                  <div className="text-right">
                    <p className="font-display text-lg font-bold">{formatKz(Number(amount) || 0)}</p>
                    <p className="text-xs text-ink-foreground/50">
                      Taxa {matched.rate.toFixed(2)}% · janela {matched.windowMinutes} min
                    </p>
                  </div>
                </div>

                <div className="mt-4 rounded-lg border border-ink-foreground/15 bg-ink px-4">
                  <InfoRow label="Método" value={method} />
                  <InfoRow
                    label="Número para depósito"
                    value={<span className="font-mono-code">{depositNumber(matched.id, method)}</span>}
                  />
                  <InfoRow label="Titular" value={`${matched.lp} · KwanzaPay Liquidez`} />
                </div>

                <p className="mt-3 text-xs text-ink-foreground/50">
                  Faça o pagamento para este número e marque como pago no separador Caixa. Após a
                  verificação, o valor é reflectido na sua conta PAY.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  <WalletButton
                    onClick={() => {
                      setStep("forma");
                      setChatFor(matchedNegotiationId);
                      setTab("caixa");
                    }}
                  >
                    Já enviei — ir para a negociação
                  </WalletButton>
                  <WalletButton
                    variant="ghost"
                    onClick={() => {
                      setStep("forma");
                      setMatched(null);
                      setMatchedNegotiationId(null);
                    }}
                  >
                    Novo depósito
                  </WalletButton>
                </div>
              </div>
            ) : null}
          </StepFlow>
        </WalletCard>
      ) : null}

      {tab === "retirar" ? (
        <WalletCard title="Levantar">
          <StepFlow
            steps={["Forma", "Destino", "Valor", "Rever", "Concluído"]}
            current={withdrawIndex}
            onBack={
              wStep === "forma" || wStep === "feito"
                ? undefined
                : () => setWStep(wStep === "destino" ? "forma" : wStep === "valor" ? "destino" : "valor")
            }
          >
            {wStep === "forma" ? (
              <div className="space-y-2.5">
                <p className="text-sm text-ink-foreground/60">
                  Escolha primeiro para onde quer levantar o saldo.
                </p>
                {withdrawKinds.map((k) => (
                  <OptionRow
                    key={k.key}
                    title={k.title}
                    desc={k.desc}
                    badge={k.eta}
                    selected={withdrawKind === k.key}
                    onClick={() => {
                      setWithdrawKind(k.key);
                      setWithdrawMethod(k.methods[0]!);
                      setWStep("destino");
                    }}
                  />
                ))}
              </div>
            ) : null}

            {wStep === "destino" ? (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  {(withdrawKinds.find((k) => k.key === withdrawKind)?.methods ?? []).map((m) => (
                    <OptionRow
                      key={m}
                      title={m}
                      selected={withdrawMethod === m}
                      onClick={() => setWithdrawMethod(m)}
                    />
                  ))}
                </div>
                <div>
                  <label className="text-xs text-ink-foreground/50">
                    {withdrawKind === "cripto" ? "Endereço da carteira" : "IBAN / número de telefone"}
                  </label>
                  <input
                    value={withdrawDest}
                    onChange={(e) => setWithdrawDest(e.target.value)}
                    placeholder={withdrawKind === "cripto" ? "TR7NHq…" : "AO06 0040 0000 …"}
                    className={`mt-1 ${walletInput()}`}
                  />
                </div>
                <WalletButton disabled={withdrawDest.trim().length < 6} onClick={() => setWStep("valor")}>
                  Continuar
                </WalletButton>
              </div>
            ) : null}

            {wStep === "valor" ? (
              <div className="space-y-4">
                <div>
                  <label className="text-xs text-ink-foreground/50">Valor (Kz)</label>
                  <input
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value.replace(/\D/g, ""))}
                    inputMode="numeric"
                    placeholder="Máx. 2 845 000"
                    className={`mt-1 ${walletInput()}`}
                  />
                  {Number(withdrawAmount) > balanceKz ? (
                    <p className="mt-2 text-xs text-red-300">Saldo insuficiente para este valor.</p>
                  ) : null}
                </div>
                <button
                  onClick={() => setWithdrawAmount(String(balanceKz))}
                  className="rounded-full border border-ink-foreground/20 px-3 py-1.5 text-xs transition-colors hover:border-lime hover:text-lime"
                >
                  Usar saldo total
                </button>
                <WalletButton
                  disabled={!Number(withdrawAmount) || Number(withdrawAmount) > balanceKz}
                  onClick={() => setWStep("rever")}
                >
                  Rever pedido
                </WalletButton>
              </div>
            ) : null}

            {wStep === "rever" ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 px-4">
                  <InfoRow label="Destino" value={withdrawMethod} />
                  <InfoRow label="Conta" value={withdrawDest} />
                  <InfoRow label="Valor" value={formatKz(Number(withdrawAmount))} />
                  <InfoRow label="Taxa" value={formatKz(Math.round(Number(withdrawAmount) * 0.01))} />
                  <InfoRow
                    label="Recebe"
                    value={formatKz(Number(withdrawAmount) - Math.round(Number(withdrawAmount) * 0.01))}
                  />
                </div>
                <WalletButton onClick={() => setWStep("feito")}>Confirmar levantamento</WalletButton>
              </div>
            ) : null}

            {wStep === "feito" ? (
              <div className="flex flex-col items-center gap-3 py-8 text-center">
                <span className="flex size-16 items-center justify-center rounded-full bg-lime/15">
                  <CheckCircle2 className="size-8 text-lime" />
                </span>
                <p className="font-display text-sm font-semibold">Pedido registado</p>
                <p className="text-xs text-ink-foreground/60">
                  {formatKz(Number(withdrawAmount))} para {withdrawMethod}. Liquidação em até 24 h úteis.
                </p>
                <WalletButton
                  variant="ghost"
                  onClick={() => {
                    setWStep("forma");
                    setWithdrawAmount("");
                    setWithdrawDest("");
                  }}
                >
                  Novo levantamento
                </WalletButton>
              </div>
            ) : null}
          </StepFlow>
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
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-ink-foreground/15 p-4"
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
                    setStep("metodo");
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
                      <WalletButton
                        variant="ghost"
                        onClick={() => setChatFor(chatFor === n.id ? null : n.id)}
                      >
                        {chatFor === n.id ? "Fechar chat" : "Abrir chat com LP"}
                      </WalletButton>
                      {n.status === "AGUARDA_COMPROVATIVO" ? (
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

                    {chatFor === n.id ? (
                      <NegotiationChat
                        negotiation={n}
                        role="cliente"
                        lpOnline={lpOffers.find((offer) => offer.lp === n.lp)?.online ?? false}
                        onSendMessage={(message) => sendChatMessage(n.id, message)}
                        onPaymentMade={(draft) => sendPaymentProof(n.id, draft)}
                      />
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
                    <WalletButton
                      variant="ghost"
                      onClick={() => setChatFor(chatFor === n.id ? null : n.id)}
                    >
                      {chatFor === n.id ? "Fechar chat" : "Ver conversa"}
                    </WalletButton>
                    {chatFor === n.id ? (
                      <div className="w-full">
                        <NegotiationChat
                          negotiation={n}
                          role="cliente"
                          lpOnline={lpOffers.find((offer) => offer.lp === n.lp)?.online ?? false}
                          onSendMessage={(message) => sendChatMessage(n.id, message)}
                          onPaymentMade={(draft) => sendPaymentProof(n.id, draft)}
                        />
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </WalletCard>
        </>
      ) : null}

      {tab === "mais" ? (
        <WalletCard title={moreView ? (moreTitles[moreView] ?? "Conta e definições") : "Conta e definições"}>
          <StepFlow
            steps={moreView ? ["Menu", moreTitles[moreView] ?? "Conta"] : ["Menu"]}
            current={moreView ? 1 : 0}
            onBack={moreView ? () => setMoreView(null) : undefined}
          >
            {!moreView ? (
              <div className="space-y-2.5">
                <OptionRow
                  title="Perfil"
                  desc="Nome, contacto e dados da conta."
                  onClick={() => setMoreView("perfil")}
                />
                <OptionRow
                  title="Verificação de conta"
                  desc="Documento, morada e limites por nível."
                  badge="Nível 2"
                  onClick={() => setMoreView("verificacao")}
                />
                <OptionRow
                  title="Segurança"
                  desc="Palavra-passe, MFA e dispositivos ligados."
                  onClick={() => setMoreView("seguranca")}
                />
                <OptionRow
                  title="Conectividade e API"
                  desc="Chaves, cobranças e entregas de webhook."
                  onClick={() => setMoreView("api")}
                />
                <OptionRow
                  title="Configurações"
                  desc="Notificações, idioma e moeda."
                  onClick={() => setMoreView("config")}
                />
                <OptionRow
                  title="Ajuda e regras"
                  desc="Termos, funcionamento e apoio."
                  onClick={() => setMoreView("ajuda")}
                />
              </div>
            ) : null}

            {moreView === "perfil" ? (
              <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 px-4">
                <InfoRow label="Nome" value={session.name} />
                <InfoRow label="Papel" value="Cliente / Loja" />
                <InfoRow label="Email" value={`${session.name.split(" ")[0]?.toLowerCase()}@kwanzapay.ao`} />
                <InfoRow label="Telemóvel" value="+244 9•• ••• 412" />
                <InfoRow label="Conta PAY" value={<span className="font-mono-code">PAY-8841-AO</span>} />
                <InfoRow label="Membro desde" value="Março 2026" />
              </div>
            ) : null}

            {moreView === "verificacao" ? (
              <div className="space-y-4">
                <div className="space-y-2.5">
                  {[
                    { t: "Email confirmado", ok: true },
                    { t: "Telemóvel confirmado", ok: true },
                    { t: "Documento de identidade", ok: true },
                    { t: "Comprovativo de morada", ok: false },
                  ].map((v) => (
                    <div
                      key={v.t}
                      className="flex items-center justify-between gap-3 rounded-xl border border-ink-foreground/15 p-4"
                    >
                      <span className="text-sm">{v.t}</span>
                      {v.ok ? (
                        <WalletChip tone="ok">Verificado</WalletChip>
                      ) : (
                        <WalletChip tone="warn">Em falta</WalletChip>
                      )}
                    </div>
                  ))}
                </div>
                <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 px-4">
                  <InfoRow label="Nível actual" value="Nível 2" />
                  <InfoRow label="Limite por operação" value={formatKz(500000)} />
                  <InfoRow label="Limite diário" value={formatKz(2000000)} />
                </div>
                <WalletButton>Enviar comprovativo de morada</WalletButton>
              </div>
            ) : null}

            {moreView === "seguranca" ? (
              <div className="space-y-4">
                <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 px-4">
                  <InfoRow label="Palavra-passe" value="Alterada há 21 dias" />
                  <InfoRow label="Verificação em 2 passos" value={<span className="text-lime">Activa</span>} />
                  <InfoRow label="PIN de levantamento" value="Activo" />
                </div>
                <div className="space-y-2.5">
                  {[
                    { d: "Android · Luanda", s: "Sessão actual" },
                    { d: "Chrome · Windows", s: "Há 2 dias" },
                  ].map((x) => (
                    <div
                      key={x.d}
                      className="flex items-center justify-between gap-3 rounded-xl border border-ink-foreground/15 p-4 text-sm"
                    >
                      <div>
                        <p className="font-medium">{x.d}</p>
                        <p className="text-xs text-ink-foreground/50">{x.s}</p>
                      </div>
                      <WalletButton variant="danger">Terminar</WalletButton>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            {moreView === "api" ? (
              <div className="space-y-5">
                <div className="rounded-xl border border-ink-foreground/15 bg-ink-foreground/5 px-4">
                  <InfoRow label="Chave pública" value={<span className="font-mono-code break-all">kz_live_pk_8f21…</span>} />
                  <InfoRow label="Estado da ligação" value={<span className="text-lime">Ligado</span>} />
                  <InfoRow label="URL de webhook" value={<span className="break-all">https://api.loja.ao/hooks/pay</span>} />
                </div>
                <div>
                  <p className="mb-2 text-xs uppercase tracking-wide text-ink-foreground/50">
                    Cobranças recentes
                  </p>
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
                </div>
                <div>
                  <p className="mb-2 text-xs uppercase tracking-wide text-ink-foreground/50">
                    Entregas de webhook
                  </p>
                  <ul className="space-y-3">
                    {webhooks.map((w) => (
                      <li key={w.at} className="flex flex-wrap items-center justify-between gap-2 text-sm">
                        <div className="min-w-0">
                          <p className="font-mono-code text-xs">{w.event}</p>
                          <p className="truncate text-xs text-ink-foreground/50">{w.target}</p>
                        </div>
                        <div className="flex items-center gap-3">
                          <WalletChip tone={w.code === 200 ? "ok" : "bad"}>HTTP {w.code}</WalletChip>
                          <span className="text-xs text-ink-foreground/50">{w.at}</span>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
                <Link to="/docs" className="inline-flex text-sm font-semibold text-lime underline">
                  Abrir documentação da API
                </Link>
              </div>
            ) : null}

            {moreView === "config" ? (
              <div className="space-y-2.5">
                {[
                  { t: "Notificações de negociação", v: "Activas" },
                  { t: "Alertas de segurança", v: "Activos" },
                  { t: "Idioma", v: "Português (Angola)" },
                  { t: "Moeda principal", v: "Kwanza (Kz)" },
                ].map((c) => (
                  <div
                    key={c.t}
                    className="flex items-center justify-between gap-3 rounded-xl border border-ink-foreground/15 p-4 text-sm"
                  >
                    <span>{c.t}</span>
                    <span className="text-ink-foreground/60">{c.v}</span>
                  </div>
                ))}
              </div>
            ) : null}

            {moreView === "ajuda" ? (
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
            ) : null}
          </StepFlow>
        </WalletCard>
      ) : null}
    </WalletShell>
  );
}
