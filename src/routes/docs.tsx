import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  BookOpen,
  Braces,
  CreditCard,
  FileCode2,
  Fingerprint,
  KeyRound,
  Landmark,
  Lock,
  Repeat,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wallet,
  Zap,
} from "lucide-react";

export const Route = createFileRoute("/docs")({
  head: () => ({
    meta: [
      { title: "Documentação da API — KwanzaPay" },
      {
        name: "description",
        content:
          "Referência completa da API do KwanzaPay: autenticação, cobranças em AOA, webhooks assinados, idempotência e arquitetura de segurança PAY.",
      },
      { property: "og:title", content: "Documentação da API — KwanzaPay" },
      {
        property: "og:description",
        content:
          "Integre Multicaixa Express, referências, débito direto e UNITEL Money com a API do KwanzaPay.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Docs,
});

const nav = [
  { id: "introducao", label: "Introdução" },
  { id: "autenticacao", label: "Autenticação" },
  { id: "cobrancas", label: "Cobranças" },
  { id: "metodos", label: "Métodos de pagamento" },
  { id: "webhooks", label: "Webhooks" },
  { id: "idempotencia", label: "Idempotência" },
  { id: "erros", label: "Erros" },
  { id: "seguranca", label: "Segurança" },
  { id: "ledger", label: "Ledger financeiro" },
  { id: "fraude", label: "Detecção de fraude" },
];

const methods = [
  {
    icon: Smartphone,
    code: "multicaixa_express",
    name: "Multicaixa Express (GPO)",
    desc: "Pagamento móvel instantâneo. O cliente confirma na app Multicaixa Express.",
    time: "Imediato",
  },
  {
    icon: FileCode2,
    code: "referencia",
    name: "Pagamento por Referência",
    desc: "Gera uma referência multibanco com entidade e validade configuráveis.",
    time: "Até 72h",
  },
  {
    icon: Repeat,
    code: "debito_direto",
    name: "Débito Direto",
    desc: "Cobranças recorrentes mediante mandato de autorização do cliente.",
    time: "1 dia útil",
  },
  {
    icon: Wallet,
    code: "unitel_money",
    name: "UNITEL Money",
    desc: "Cobrança na carteira móvel UNITEL Money com confirmação por PIN.",
    time: "Imediato",
  },
];

const securityLayers = [
  { icon: ShieldAlert, title: "WAF / Proteção DDoS", desc: "Filtragem de tráfego malicioso e mitigação de ataques volumétricos antes da API." },
  { icon: Zap, title: "Rate limiting", desc: "Limites por IP e por conta, com proteção contra brute force e replay." },
  { icon: KeyRound, title: "Autenticação", desc: "API keys com rotação, tokens com expiração e secrets apenas no backend." },
  { icon: Fingerprint, title: "Autorização / RBAC", desc: "Permissões por função (Loja, LP, Admin) com princípio do menor privilégio." },
  { icon: Lock, title: "Validação de dados", desc: "Validação rigorosa de todos os inputs e queries parametrizadas contra SQL injection." },
  { icon: Landmark, title: "Transações atómicas", desc: "PostgreSQL com transações ACID e Row Level Security (RLS) em todas as tabelas." },
];

const errorRows = [
  ["400", "invalid_request", "Parâmetros em falta ou inválidos."],
  ["401", "unauthorized", "API key ausente, inválida ou revogada."],
  ["403", "forbidden", "Sem permissão para esta operação."],
  ["404", "not_found", "Recurso não encontrado."],
  ["409", "idempotency_conflict", "A mesma idempotency_key com payload diferente."],
  ["422", "amount_invalid", "Montante fora dos limites permitidos (em AOA)."],
  ["429", "rate_limited", "Limite de pedidos excedido. Respeite o Retry-After."],
  ["500", "internal_error", "Erro interno. Tente novamente ou contacte o suporte."],
];

function Code({ title, children }: { title: string; children: string }) {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-foreground/10 bg-ink shadow-lg">
      <div className="flex items-center gap-2 border-b border-ink-foreground/10 px-4 py-2.5">
        <span className="size-2.5 rounded-full bg-destructive/70" />
        <span className="size-2.5 rounded-full bg-lime/50" />
        <span className="size-2.5 rounded-full bg-primary" />
        <span className="font-mono-code ml-2 text-xs text-ink-foreground/50">{title}</span>
      </div>
      <pre className="font-mono-code overflow-x-auto p-5 text-xs leading-relaxed text-lime/90 sm:text-sm">
        {children}
      </pre>
    </div>
  );
}

function SectionHeading({
  id,
  eyebrow,
  title,
  desc,
}: {
  id: string;
  eyebrow: string;
  title: string;
  desc?: string;
}) {
  return (
    <div id={id} className="scroll-mt-24">
      <p className="text-xs font-bold uppercase tracking-widest text-primary">{eyebrow}</p>
      <h2 className="font-display mt-2 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
        {title}
      </h2>
      {desc && <p className="mt-3 leading-relaxed text-muted-foreground">{desc}</p>}
    </div>
  );
}

function Docs() {
  return (
    <div className="min-h-screen bg-background">
      {/* Topbar */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <Zap className="size-4 text-primary-foreground" />
              </span>
              <span className="font-display text-lg font-bold tracking-tight">
                Kwanza<span className="text-primary">Pay</span>
              </span>
            </Link>
            <span className="hidden rounded-full border border-border px-2.5 py-0.5 text-xs font-semibold text-muted-foreground sm:inline">
              Docs API v1
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              <ArrowLeft className="size-4" />
              Voltar ao site
            </Link>
            <a
              href="mailto:comercial@kwanzapy.ao"
              className="hidden items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03] sm:inline-flex"
            >
              Pedir acesso
            </a>
          </div>
        </div>
      </header>

      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[220px_1fr] lg:py-14">
        {/* Sidebar */}
        <aside className="hidden lg:block">
          <nav className="sticky top-24 space-y-1">
            <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-muted-foreground">
              <BookOpen className="size-3.5" />
              Referência
            </p>
            {nav.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                className="block rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              >
                {item.label}
              </a>
            ))}
          </nav>
        </aside>

        {/* Content */}
        <main className="min-w-0 max-w-3xl space-y-20">
          {/* Introdução */}
          <section>
            <SectionHeading
              id="introducao"
              eyebrow="Documentação"
              title="API do KwanzaPay (PAY)"
              desc="O PAY é um Gateway de Pagamentos que conecta Cliente → Loja → Provedor de Liquidez (LP). Uma única API REST para aceitar Multicaixa Express, referências multibanco, débito direto e UNITEL Money — sempre em Kwanzas (AOA)."
            />
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              {[
                ["Base URL", "https://api.kwanzapy.ao/v1"],
                ["Formato", "JSON sobre HTTPS/TLS"],
                ["Moeda", "AOA (Kz) — exclusiva"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl border border-border bg-card p-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground">{k}</p>
                  <p className="font-mono-code mt-1.5 break-all text-sm font-semibold">{v}</p>
                </div>
              ))}
            </div>
            <div className="mt-6">
              <Code title="fluxo.http">{`CLIENTE
   ↓
LOJA  ── POST /v1/charges ──►  PAY
                                 ↓
                          reserva liquidez no LP
                                 ↓
                    LP fornece dados de pagamento
                                 ↓
                      Pagamento confirmado
                                 ↓
                    PAY liquida a operação
                                 ↓
LOJA  ◄── webhook charge.paid ── PAY`}</Code>
            </div>
          </section>

          {/* Autenticação */}
          <section>
            <SectionHeading
              id="autenticacao"
              eyebrow="Segurança de acesso"
              title="Autenticação"
              desc="Todas as chamadas exigem uma API key no header Authorization. As chaves secretas só devem viver no teu backend — nunca no browser ou em apps móveis."
            />
            <div className="mt-6">
              <Code title="autenticacao.http">{`Authorization: Bearer kz_live_9f2k...
Content-Type: application/json

# Chaves
kz_live_...   →  produção
kz_test_...   →  ambiente de testes (sandbox)`}</Code>
            </div>
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {[
                "Rotação de API keys sem downtime (duas chaves ativas em simultâneo).",
                "Escopos por chave: charges:write, charges:read, payouts:read, webhooks:manage.",
                "MFA/2FA obrigatório no painel de administração, com sessões curtas.",
                "Revogação imediata em caso de suspeita de comprometimento.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <ShieldCheck className="mt-0.5 size-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {/* Cobranças */}
          <section>
            <SectionHeading
              id="cobrancas"
              eyebrow="Endpoint principal"
              title="Criar cobrança"
              desc="Cria uma operação de pagamento. O montante é sempre em AOA (Kz), sem cêntimos. O PAY encontra um LP disponível, reserva o valor e devolve os dados de pagamento."
            />
            <div className="mt-6 space-y-4">
              <Code title="POST /v1/charges">{`{
  "amount": 12500,
  "currency": "AOA",
  "method": "multicaixa_express",
  "customer": {
    "phone": "+244 9XX XXX XXX",
    "email": "cliente@exemplo.ao"
  },
  "reference": "encomenda-1042",
  "webhook_url": "https://loja.ao/hooks/pay",
  "idempotency_key": "7f3a1c2e-..."
}

# 201 Created
{
  "id": "chg_9f2k...",
  "status": "pending",
  "amount": 12500,
  "currency": "AOA",
  "payment_data": {
    "reference": "001 882 441",
    "entity": "00114",
    "expires_at": "2026-08-30T06:44:00Z"
  }
}`}</Code>
              <Code title="GET /v1/charges/:id">{`# 200 OK
{
  "id": "chg_9f2k...",
  "status": "paid",
  "amount": 12500,
  "currency": "AOA",
  "paid_at": "2026-08-29T06:52:11Z",
  "ledger_id": "PAY-82931"
}`}</Code>
            </div>
            <div className="mt-6 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/60 text-left">
                    <th className="px-4 py-3 font-semibold">Campo</th>
                    <th className="px-4 py-3 font-semibold">Tipo</th>
                    <th className="px-4 py-3 font-semibold">Descrição</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {[
                    ["amount", "integer", "Montante em AOA (Kz). Mínimo 100, máximo 5.000.000."],
                    ["currency", "string", 'Sempre "AOA".'],
                    ["method", "enum", "multicaixa_express | referencia | debito_direto | unitel_money"],
                    ["customer.phone", "string", "Telemóvel angolano (+244 9XX XXX XXX)."],
                    ["idempotency_key", "uuid", "Garante que retries não criam cobranças duplicadas."],
                    ["webhook_url", "url", "Endpoint HTTPS que recebe as notificações."],
                  ].map(([f, t, d]) => (
                    <tr key={f}>
                      <td className="font-mono-code px-4 py-3 text-xs font-semibold">{f}</td>
                      <td className="font-mono-code px-4 py-3 text-xs text-muted-foreground">{t}</td>
                      <td className="px-4 py-3 text-muted-foreground">{d}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Métodos */}
          <section>
            <SectionHeading
              id="metodos"
              eyebrow="Cobertura nacional"
              title="Métodos de pagamento"
            />
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {methods.map((m) => (
                <div key={m.code} className="rounded-2xl border border-border bg-card p-5">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex size-10 items-center justify-center rounded-xl bg-secondary text-primary">
                      <m.icon className="size-5" />
                    </span>
                    <span className="rounded-full bg-primary/10 px-2.5 py-1 text-xs font-semibold text-primary">
                      {m.time}
                    </span>
                  </div>
                  <h3 className="font-display mt-3 font-bold">{m.name}</h3>
                  <p className="font-mono-code mt-0.5 text-xs text-muted-foreground">{m.code}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.desc}</p>
                </div>
              ))}
            </div>
          </section>

          {/* Webhooks */}
          <section>
            <SectionHeading
              id="webhooks"
              eyebrow="Notificações em tempo real"
              title="Webhooks assinados"
              desc="Cada notificação é assinada com HMAC-SHA256 e inclui timestamp para prevenir replay. Verifica sempre a assinatura antes de processar."
            />
            <div className="mt-6 space-y-4">
              <Code title="headers do webhook">{`X-KwanzaPay-Signature: sha256=5d41402a...
X-KwanzaPay-Timestamp: 1782716400

# Eventos
charge.pending   →  operação criada
charge.paid      →  pagamento confirmado
charge.failed    →  pagamento falhou
charge.expired   →  referência expirou
payout.settled   →  liquidação concluída`}</Code>
              <Code title="verificacao.js">{`import { createHmac, timingSafeEqual } from "crypto";

const expected = createHmac("sha256", WEBHOOK_SECRET)
  .update(\`\${timestamp}.\${rawBody}\`)
  .digest("hex");

const valid = timingSafeEqual(
  Buffer.from(signature),
  Buffer.from(\`sha256=\${expected}\`)
);

// Rejeita timestamps com mais de 5 minutos (anti-replay)
if (Math.abs(Date.now() / 1000 - timestamp) > 300) {
  throw new Error("Webhook expirado");
}`}</Code>
            </div>
          </section>

          {/* Idempotência */}
          <section>
            <SectionHeading
              id="idempotencia"
              eyebrow="Segurança de retries"
              title="Idempotência"
              desc="Envia uma idempotency_key única por operação. Se a rede falhar e repetires o pedido, o PAY devolve a operação original em vez de criar uma duplicada."
            />
            <ul className="mt-5 space-y-2 text-sm text-muted-foreground">
              {[
                "A mesma chave com o mesmo payload devolve o mesmo resultado (200).",
                "A mesma chave com payload diferente devolve 409 idempotency_conflict.",
                "Chaves válidas por 24 horas; usa um UUID por intenção de pagamento.",
              ].map((t) => (
                <li key={t} className="flex gap-2.5">
                  <Repeat className="mt-0.5 size-4 shrink-0 text-primary" />
                  {t}
                </li>
              ))}
            </ul>
          </section>

          {/* Erros */}
          <section>
            <SectionHeading id="erros" eyebrow="Referência" title="Códigos de erro" />
            <div className="mt-6 overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border bg-secondary/60 text-left">
                    <th className="px-4 py-3 font-semibold">HTTP</th>
                    <th className="px-4 py-3 font-semibold">Código</th>
                    <th className="px-4 py-3 font-semibold">Significado</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {errorRows.map(([http, code, desc]) => (
                    <tr key={code}>
                      <td className="font-mono-code px-4 py-3 text-xs font-bold">{http}</td>
                      <td className="font-mono-code px-4 py-3 text-xs">{code}</td>
                      <td className="px-4 py-3 text-muted-foreground">{desc}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* Segurança */}
          <section>
            <SectionHeading
              id="seguranca"
              eyebrow="PAY Security Architecture"
              title="Arquitetura de segurança"
              desc="Defesa em profundidade: nenhuma falha numa única camada permite roubar ou fabricar saldo. O saldo nunca é alterado diretamente — é sempre consequência de transações financeiras autorizadas."
            />
            <div className="mt-6">
              <Code title="camadas.txt">{`INTERNET
   ↓
WAF / DDoS Protection
   ↓
API Gateway
   ↓
Rate Limiting (por IP e por conta)
   ↓
Autenticação (API key + MFA no admin)
   ↓
Autorização / RBAC
   ↓
Validação de dados
   ↓
PAY BACKEND
   ↓
Transação PostgreSQL (atómica)
   ↓
Row Level Security (RLS)`}</Code>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              {securityLayers.map((s) => (
                <div key={s.title} className="flex gap-4 rounded-2xl border border-border bg-card p-5">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                    <s.icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-sm font-bold">{s.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 rounded-2xl border border-destructive/30 bg-destructive/5 p-5">
              <p className="flex items-center gap-2 text-sm font-bold">
                <ShieldAlert className="size-4 text-destructive" />
                Regras de proteção do dinheiro
              </p>
              <ul className="mt-3 grid gap-1.5 text-sm text-muted-foreground sm:grid-cols-2">
                {[
                  "Nenhum endpoint permite alterar saldo diretamente",
                  "Transações atómicas no PostgreSQL",
                  "Saldo negativo impossível por constraint",
                  "Dupla liquidação bloqueada por estado",
                  "Saldo reservado não pode ser reutilizado",
                  "Idempotency key obrigatória em cobranças",
                  "Ledger imutável com ID único por lançamento",
                  "Verificação do estado anterior a cada mudança",
                ].map((t) => (
                  <li key={t} className="flex gap-2">
                    <Lock className="mt-0.5 size-3.5 shrink-0 text-destructive/70" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div className="mt-4 rounded-2xl border border-primary/30 bg-primary/5 p-5">
              <p className="flex items-center gap-2 text-sm font-bold">
                <Fingerprint className="size-4 text-primary" />
                Proteção extra para Admin
              </p>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
                MFA obrigatório → sessão curta → RBAC → permissão específica → ação financeira →
                confirmação adicional (step-up authentication) → Audit Log. Operações sensíveis
                exigem sempre confirmação adicional.
              </p>
            </div>
          </section>

          {/* Ledger */}
          <section>
            <SectionHeading
              id="ledger"
              eyebrow="Integridade financeira"
              title="Ledger financeiro"
              desc="SALDO ≠ histórico financeiro. Cada movimento é um lançamento imutável com ID único — nunca é apagado nem sobrescrito."
            />
            <div className="mt-6">
              <Code title="ledger PAY-82931">{`PAY-82931  ·  Cobrança chg_9f2k  ·  12.500 Kz
──────────────────────────────────────────────
LP          −12.500 Kz   reservado
Cliente     +12.500 Kz   pagamento recebido
Empresa     +12.250 Kz   liquidado
PAY            +250 Kz   taxa (2%)
──────────────────────────────────────────────
Σ = 0  ·  partidas dobradas verificadas ✓`}</Code>
            </div>
          </section>

          {/* Fraude */}
          <section>
            <SectionHeading
              id="fraude"
              eyebrow="Prevenção automática"
              title="Detecção de fraude"
              desc="Operações suspeitas entram automaticamente em RISK_REVIEW antes da liquidação."
            />
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              {[
                "Muitas tentativas de pagamento em sequência",
                "Várias contas com o mesmo padrão de uso",
                "Tentativas repetidas de confirmação",
                "Alterações anormais de IP ou dispositivo",
                "Operações muito acima do comportamento normal",
                "Tentativa de reutilizar uma operação",
                "Confirmação de operação expirada",
                "Manipulação de parâmetros financeiros",
              ].map((t) => (
                <div key={t} className="flex gap-2.5 rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
                  <ShieldAlert className="mt-0.5 size-4 shrink-0 text-primary" />
                  {t}
                </div>
              ))}
            </div>
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-border bg-secondary/50 p-5">
              <Bell className="size-5 shrink-0 text-primary" />
              <p className="text-sm leading-relaxed text-muted-foreground">
                Alertas de segurança e logs de auditoria são enviados em tempo real para a equipa de
                risco. Nenhum sistema é 100% inviolável — o objetivo é que nenhuma falha isolada
                comprometa o dinheiro.
              </p>
            </div>
          </section>

          {/* CTA */}
          <section className="rounded-3xl bg-primary px-6 py-10 text-center text-primary-foreground sm:px-10">
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">
              Pronto para integrar?
            </h2>
            <p className="mx-auto mt-3 max-w-md text-sm text-primary-foreground/80">
              Pede as tuas credenciais de sandbox e faz a primeira cobrança de teste em minutos.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <a
                href="mailto:comercial@kwanzapy.ao"
                className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-ink-foreground transition-transform hover:scale-[1.03]"
              >
                <CreditCard className="size-4" />
                Pedir acesso à sandbox
              </a>
              <Link
                to="/"
                className="inline-flex items-center gap-2 rounded-xl border border-primary-foreground/30 px-5 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
              >
                Voltar ao site
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}
