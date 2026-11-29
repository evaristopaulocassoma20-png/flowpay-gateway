import { useCallback, useEffect, useState } from "react";

export type NegotiationStatus =
  | "ABERTA"
  | "AGUARDA_COMPROVATIVO"
  | "COMPROVATIVO_ENVIADO"
  | "CONFIRMADA"
  | "DISPUTA"
  | "CANCELADA";

export type NegotiationAttachment = {
  name: string;
  mimeType: string;
  size: number;
  dataUrl: string;
};

export type NegotiationMessage = {
  id: string;
  author: "CLIENTE" | "LP";
  body: string;
  at: number;
  attachment?: NegotiationAttachment;
};

export type Negotiation = {
  id: string;
  client: string;
  lp: string;
  product: ProductKey;
  amount: number;
  rate: number;
  method: string;
  windowMinutes: number;
  createdAt: number;
  status: NegotiationStatus;
  proof?: {
    method: string;
    reference: string;
    note: string;
    at: number;
    attachment?: NegotiationAttachment;
  };
  messages?: NegotiationMessage[];
  creditedAt?: number;
  dispute?: { reason: string; detail: string; at: number };
  rating?: number;
  events: { at: number; actor: "CLIENTE" | "LP" | "PAY"; text: string }[];
};

export type ProductKey = "payp2p" | "paydireto" | "payonline" | "payusd" | "payx";

export const products: {
  key: ProductKey;
  name: string;
  tagline: string;
  detail: string;
  badge: string;
}[] = [
  {
    key: "payp2p",
    name: "PayP2P",
    tagline: "Negociação directa entre cliente e Provedor de Liquidez",
    detail:
      "O cliente escolhe um LP pela taxa e reputação, abre uma negociação, paga pelo método combinado e envia o comprovativo. O LP confirma e o PAY liquida.",
    badge: "Negociado",
  },
  {
    key: "paydireto",
    name: "PayDirecto",
    tagline: "Pagamento imediato — reflecte na conta em cerca de 1 minuto",
    detail:
      "Para valores dentro da liquidez automática do PAY. Sem negociação: taxa fixa publicada, confirmação automática e saldo disponível em aproximadamente 1 minuto.",
    badge: "~1 min",
  },
  {
    key: "payonline",
    name: "PayOnline",
    tagline: "Valor retido (escrow) até ambas as partes autorizarem",
    detail:
      "Parte 1: o cliente envia o valor e o PAY retém. Parte 2: a contraparte entrega o documento, curso, produto ou realiza a venda presencial. Só depois de autorização de ambas as partes o valor é libertado.",
    badge: "Retenção",
  },
  {
    key: "payusd",
    name: "PayUSD",
    tagline: "Compra rápida de USDT / USDC ao câmbio informal",
    detail:
      "Para quem precisa de dólar digital de forma rápida. O câmbio informal é apresentado antes da confirmação e a entrega é feita pelo LP escolhido.",
    badge: "USDT · USDC",
  },
  {
    key: "payx",
    name: "PayX",
    tagline: "Deixe o saldo render e receba dividendos da taxa",
    detail:
      "O utilizador compra uma percentagem do PAY que serve como liquidez para pagamentos maiores. Dividendos a cada 7 dias, 10% sobre o valor aplicado. Mínimo 5 000 Kz, máximo 100 000 Kz (fase de teste).",
    badge: "10% / 7 dias",
  },
];

export const paymentMethods = [
  "Multicaixa Express",
  "Transferência bancária",
  "Referência",
  "UNITEL Money",
  "Depósito em numerário",
  "USDT (TRC20)",
];

export const MIN_PROOF_MINUTES = 5;

export type LpOffer = {
  id: string;
  lp: string;
  rating: number;
  trades: number;
  rate: number;
  min: number;
  max: number;
  windowMinutes: number;
  methods: string[];
  online: boolean;
  avgConfirm: string;
};

export const lpOffers: LpOffer[] = [
  {
    id: "lp_atlantico",
    lp: "LP Atlântico",
    rating: 4.9,
    trades: 1284,
    rate: 1.2,
    min: 5000,
    max: 4500000,
    windowMinutes: 15,
    methods: ["Multicaixa Express", "Transferência bancária", "USDT (TRC20)"],
    online: true,
    avgConfirm: "38 s",
  },
  {
    id: "lp_kalunga",
    lp: "LP Kalunga",
    rating: 4.7,
    trades: 862,
    rate: 0.9,
    min: 10000,
    max: 2000000,
    windowMinutes: 20,
    methods: ["Multicaixa Express", "Referência", "UNITEL Money"],
    online: true,
    avgConfirm: "54 s",
  },
  {
    id: "lp_bengo",
    lp: "LP Bengo",
    rating: 4.4,
    trades: 341,
    rate: 0.7,
    min: 5000,
    max: 800000,
    windowMinutes: 30,
    methods: ["Transferência bancária", "Depósito em numerário"],
    online: false,
    avgConfirm: "3 min",
  },
  {
    id: "lp_cabinda",
    lp: "LP Cabinda",
    rating: 4.1,
    trades: 128,
    rate: 0.6,
    min: 5000,
    max: 300000,
    windowMinutes: 25,
    methods: ["UNITEL Money", "Referência"],
    online: true,
    avgConfirm: "2 min",
  },
];

const KEY = "pay.demo.negotiations";
const SYNC_EVENT = "pay.demo.negotiations.updated";

function readStoredNegotiations() {
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as Negotiation[]) : null;
  } catch {
    return null;
  }
}

function seed(): Negotiation[] {
  const now = Date.now();
  return [
    {
      id: "neg_5f21",
      client: "Loja Kianda",
      lp: "LP Atlântico",
      product: "payp2p",
      amount: 145000,
      rate: 1.2,
      method: "Multicaixa Express",
      windowMinutes: 15,
      createdAt: now - 4 * 60 * 1000,
      status: "AGUARDA_COMPROVATIVO",
      events: [
        { at: now - 4 * 60 * 1000, actor: "CLIENTE", text: "Negociação aberta com LP Atlântico." },
        { at: now - 4 * 60 * 1000, actor: "LP", text: "Janela de pagamento definida: 15 minutos." },
      ],
    },
    {
      id: "neg_5e04",
      client: "TecnoAngola",
      lp: "LP Kalunga",
      product: "payonline",
      amount: 620000,
      rate: 0.9,
      method: "Transferência bancária",
      windowMinutes: 20,
      createdAt: now - 40 * 60 * 1000,
      status: "COMPROVATIVO_ENVIADO",
      proof: {
        method: "Transferência bancária",
        reference: "BAI-9928471",
        note: "Comprovativo do internet banking anexado.",
        at: now - 26 * 60 * 1000,
      },
      events: [
        { at: now - 40 * 60 * 1000, actor: "CLIENTE", text: "Negociação aberta (PayOnline, valor retido)." },
        { at: now - 26 * 60 * 1000, actor: "CLIENTE", text: "Marcado como pago + comprovativo enviado." },
      ],
    },
    {
      id: "neg_5d77",
      client: "Farmácia Bita",
      lp: "LP Cabinda",
      product: "payp2p",
      amount: 89000,
      rate: 0.6,
      method: "UNITEL Money",
      windowMinutes: 25,
      createdAt: now - 3 * 60 * 60 * 1000,
      status: "DISPUTA",
      proof: {
        method: "UNITEL Money",
        reference: "UM-40128",
        note: "Pago às 21:14.",
        at: now - 2.6 * 60 * 60 * 1000,
      },
      dispute: {
        reason: "Atraso na confirmação",
        detail: "Comprovativo enviado há mais de 2 horas e o LP não confirmou.",
        at: now - 90 * 60 * 1000,
      },
      events: [
        { at: now - 3 * 60 * 60 * 1000, actor: "CLIENTE", text: "Negociação aberta." },
        { at: now - 2.6 * 60 * 60 * 1000, actor: "CLIENTE", text: "Comprovativo enviado." },
        { at: now - 90 * 60 * 1000, actor: "CLIENTE", text: "Reclamação por atraso aberta." },
        { at: now - 88 * 60 * 1000, actor: "PAY", text: "Valor congelado e caso enviado ao Admin." },
      ],
    },
    {
      id: "neg_5c10",
      client: "Mercado Luanda",
      lp: "LP Atlântico",
      product: "payusd",
      amount: 310000,
      rate: 1.2,
      method: "USDT (TRC20)",
      windowMinutes: 15,
      createdAt: now - 26 * 60 * 60 * 1000,
      status: "CONFIRMADA",
      rating: 5,
      proof: {
        method: "USDT (TRC20)",
        reference: "0x8f2a…31d",
        note: "Entrega confirmada.",
        at: now - 25.8 * 60 * 60 * 1000,
      },
      events: [
        { at: now - 26 * 60 * 60 * 1000, actor: "CLIENTE", text: "Negociação aberta." },
        { at: now - 25.8 * 60 * 60 * 1000, actor: "LP", text: "Pagamento confirmado e valor liquidado." },
        { at: now - 25.7 * 60 * 60 * 1000, actor: "CLIENTE", text: "Avaliação: 5 estrelas." },
      ],
    },
  ];
}

export function useNegotiations() {
  const [items, setItems] = useState<Negotiation[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(readStoredNegotiations() ?? seed());
    setReady(true);

    function syncFromStorage() {
      const stored = readStoredNegotiations();
      if (stored) setItems(stored);
    }
    function syncWithinTab(event: Event) {
      if (event instanceof CustomEvent && Array.isArray(event.detail)) {
        setItems(event.detail as Negotiation[]);
      }
    }

    window.addEventListener("storage", syncFromStorage);
    window.addEventListener(SYNC_EVENT, syncWithinTab);
    return () => {
      window.removeEventListener("storage", syncFromStorage);
      window.removeEventListener(SYNC_EVENT, syncWithinTab);
    };
  }, []);

  const persist = useCallback((next: Negotiation[]) => {
    setItems(next);
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      /* demo only */
    }
    window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: next }));
  }, []);

  const update = useCallback(
    (id: string, fn: (n: Negotiation) => Negotiation) => {
      persist(items.map((n) => (n.id === id ? fn(n) : n)));
    },
    [items, persist],
  );

  const add = useCallback(
    (n: Negotiation) => {
      persist([n, ...items]);
    },
    [items, persist],
  );

  const reset = useCallback(() => persist(seed()), [persist]);

  return { items, ready, add, update, reset };
}

export function event(actor: Negotiation["events"][number]["actor"], text: string) {
  return { at: Date.now(), actor, text };
}

export function approveNegotiationPayment(n: Negotiation, confirmedAt = Date.now()): Negotiation {
  if (n.status !== "COMPROVATIVO_ENVIADO" || n.creditedAt) return n;
  return {
    ...n,
    status: "CONFIRMADA",
    creditedAt: confirmedAt,
    events: [
      ...n.events,
      { at: confirmedAt, actor: "LP", text: "Comprovativo validado e pagamento confirmado." },
      { at: confirmedAt, actor: "PAY", text: "Valor creditado na carteira demonstrativa do cliente." },
    ],
  };
}

export function minutesLeft(n: Negotiation) {
  const end = n.createdAt + n.windowMinutes * 60 * 1000;
  return Math.max(0, Math.ceil((end - Date.now()) / 60000));
}

export function formatAgo(ts: number) {
  const m = Math.round((Date.now() - ts) / 60000);
  if (m < 1) return "agora";
  if (m < 60) return `há ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `há ${h} h`;
  return `há ${Math.round(h / 24)} d`;
}
