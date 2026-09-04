import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  ArrowDown,
  BookOpen,
  Braces,
  CheckCircle2,
  Code2,
  CreditCard,
  FileCode2,
  Layers,
  QrCode,
  Repeat,
  ShieldCheck,
  Smartphone,
  Store,
  Wallet,
  Workflow,
  Zap,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "KwanzaPay API — Integração de Pagamentos para Angola" },
      {
        name: "description",
        content:
          "Integre Multicaixa Express, pagamentos por referência, débito direto e UNITEL Money na sua loja ou software com uma única API flexível.",
      },
      { property: "og:title", content: "KwanzaPay API — Integração de Pagamentos" },
      {
        property: "og:description",
        content:
          "Uma API para integrar todos os métodos de pagamento angolanos com flexibilidade total para developers.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const paymentMethods = [
  {
    icon: Smartphone,
    name: "Multicaixa Express (GPO)",
    desc: "Pagamentos móveis instantâneos com confirmação em tempo real.",
  },
  {
    icon: FileCode2,
    name: "Pagamentos por Referência",
    desc: "Gere referências multibanco e receba notificações automáticas.",
  },
  {
    icon: Repeat,
    name: "Débito Direto",
    desc: "Cobranças recorrentes autorizadas diretamente na conta do cliente.",
  },
  {
    icon: Wallet,
    name: "UNITEL Money",
    desc: "Carteira móvel para cobranças rápidas em todo o país.",
  },
];

const advantages = [
  {
    icon: Layers,
    title: "Flexibilidade na integração",
    desc: "A integração via API oferece maior flexibilidade na implementação do fluxo de cobrança para os diferentes métodos de pagamento disponíveis, dentro da sua loja ou software de gestão.",
  },
  {
    icon: Code2,
    title: "Autonomia para os developers",
    desc: "Documentação clara, ambiente de testes e SDKs para que a sua equipa construa o fluxo de pagamento ideal sem depender de terceiros.",
  },
  {
    icon: Workflow,
    title: "Automatização de processos",
    desc: "Webhooks, reconciliação automática e notificações em tempo real para eliminar tarefas manuais e reduzir erros operacionais.",
  },
];

const flowSteps = [
  {
    n: 1,
    icon: Smartphone,
    actor: "Cliente",
    title: "Cliente inicia o pagamento",
    desc: "O cliente inicia um pagamento na loja, escolhendo o método que preferir.",
  },
  {
    n: 2,
    icon: Store,
    actor: "Loja",
    title: "Loja envia a operação ao PAY",
    desc: "A loja chama a API do PAY, que cria a operação e gera um código único.",
  },
  {
    n: 3,
    icon: Zap,
    actor: "PAY",
    title: "PAY reserva a liquidez",
    desc: "O PAY encontra um Provedor de Liquidez (LP) disponível e reserva o valor necessário.",
  },
  {
    n: 4,
    icon: Wallet,
    actor: "LP",
    title: "LP fornece os dados de pagamento",
    desc: "O LP fornece o método e os dados para o cliente efetuar o pagamento.",
  },
  {
    n: 5,
    icon: CheckCircle2,
    actor: "LP",
    title: "Pagamento confirmado",
    desc: "O cliente realiza o pagamento e o LP verifica e confirma que recebeu o dinheiro.",
  },
  {
    n: 6,
    icon: CreditCard,
    actor: "PAY",
    title: "PAY liquida a operação",
    desc: "O PAY liquida a operação e adiciona o valor ao saldo da Loja.",
  },
  {
    n: 7,
    icon: Store,
    actor: "Loja",
    title: "Loja recebe a confirmação",
    desc: "A loja recebe a confirmação através da API ou webhook, em tempo real.",
  },
];

const footerCols = [
  {
    title: "Empresa",
    links: ["Sobre nós", "Contactos", "Trabalhar connosco", "Segurança e Termos de utilização"],
  },
  {
    title: "Métodos de pagamento",
    links: ["Multicaixa Express", "Pagamentos por referência", "Débito Direto", "UNITEL Money"],
  },
  {
    title: "Produtos",
    links: ["Pay by Link", "Código QR", "Checkout", "Gateway marca branca", "mPOS"],
  },
  {
    title: "Ajuda",
    links: ["Preços", "Questões frequentes", "Documentação para developers"],
  },
];

const codeSample = `POST /v1/charges
{
  "amount": 12500,
  "currency": "AOA",
  "method": "multicaixa_express",
  "customer": {
    "phone": "+244 9XX XXX XXX"
  },
  "webhook_url": "https://loja.ao/hooks/pay"
}

# 201 Created
{
  "id": "chg_9f2k...",
  "status": "pending",
  "reference": "001 882 441"
}`;

function Index() {
  return (
    <div className="min-h-screen bg-background">
      {/* Nav */}
      <header className="sticky top-0 z-50 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <a href="/" className="flex items-center gap-2">
            <span className="flex size-8 items-center justify-center rounded-lg bg-primary">
              <Zap className="size-4 text-primary-foreground" />
            </span>
            <span className="font-display text-lg font-bold tracking-tight">
              Kwanza<span className="text-primary">Pay</span>
            </span>
          </a>
          <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground lg:flex">
            <a href="#metodos" className="transition-colors hover:text-foreground">
              Métodos
            </a>
            <a href="#como-funciona" className="transition-colors hover:text-foreground">
              Como funciona
            </a>
            <a href="#vantagens" className="transition-colors hover:text-foreground">
              Vantagens
            </a>
            <a href="#docs" className="transition-colors hover:text-foreground">
              Documentação
            </a>
            <Link to="/saber-mais" className="transition-colors hover:text-foreground">
              Saber mais
            </Link>
            <Link to="/termos" className="transition-colors hover:text-foreground">
              Termos
            </Link>
          </nav>

          <div className="flex items-center gap-2">
            <Link
              to="/docs"
              className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent sm:inline-flex"
            >
              <BookOpen className="size-4" />
              Docs API
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-2 text-sm font-medium text-foreground transition-colors hover:bg-accent"
            >
              Entrar
            </Link>

            <a
              href="#proposta"
              className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              Pedir proposta
            </a>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-ink text-ink-foreground">
        <div
          className="pointer-events-none absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "radial-gradient(ellipse 60% 50% at 20% 0%, oklch(0.55 0.18 152 / 0.35), transparent), radial-gradient(ellipse 40% 40% at 90% 80%, oklch(0.87 0.2 130 / 0.15), transparent)",
          }}
        />
        <div className="relative mx-auto grid max-w-6xl gap-12 px-4 py-16 sm:px-6 sm:py-24 lg:grid-cols-2 lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-lime/30 bg-lime/10 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-lime">
              <Braces className="size-3.5" />
              API para mais flexibilidade
            </span>
            <h1 className="font-display mt-6 text-4xl font-bold leading-[1.05] tracking-tight text-balance sm:text-5xl lg:text-6xl">
              Todos os pagamentos de Angola,{" "}
              <span className="text-lime">uma única API.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base leading-relaxed text-ink-foreground/70 sm:text-lg">
              Disponibilizamos uma API para que consiga, com a maior facilidade,
              integrar todos os métodos de pagamento com os seus serviços.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/docs"
                className="inline-flex items-center gap-2 rounded-xl bg-lime px-5 py-3 text-sm font-bold text-lime-foreground transition-transform hover:scale-[1.03]"
              >
                Documentação API
                <ArrowRight className="size-4" />
              </Link>
              <a
                href="#proposta"
                className="inline-flex items-center gap-2 rounded-xl border border-ink-foreground/20 px-5 py-3 text-sm font-semibold transition-colors hover:bg-ink-foreground/10"
              >
                Pedir proposta comercial
              </a>
            </div>
            <div className="mt-10 flex flex-wrap gap-x-8 gap-y-4">
              {[
                ["99,9%", "disponibilidade"],
                ["< 300ms", "resposta média"],
                ["4", "métodos de pagamento"],
              ].map(([v, l]) => (
                <div key={l}>
                  <p className="font-display text-2xl font-bold text-lime">{v}</p>
                  <p className="text-xs uppercase tracking-widest text-ink-foreground/50">{l}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Code card */}
          <div className="animate-float-slow">
            <div className="overflow-hidden rounded-2xl border border-ink-foreground/10 bg-ink shadow-2xl shadow-black/40">
              <div className="flex items-center gap-2 border-b border-ink-foreground/10 px-4 py-3">
                <span className="size-3 rounded-full bg-destructive/70" />
                <span className="size-3 rounded-full bg-lime/50" />
                <span className="size-3 rounded-full bg-primary" />
                <span className="font-mono-code ml-2 text-xs text-ink-foreground/50">
                  cobranca.http
                </span>
              </div>
              <pre className="font-mono-code overflow-x-auto p-5 text-xs leading-relaxed text-lime/90 sm:text-sm">
                {codeSample}
              </pre>
            </div>
          </div>
        </div>

        {/* Marquee */}
        <div className="relative border-t border-ink-foreground/10 py-4">
          <div className="flex overflow-hidden">
            <div className="animate-marquee flex shrink-0 items-center gap-8 pr-8">
              {Array.from({ length: 2 }).flatMap((_, i) =>
                [
                  "Multicaixa Express (GPO)",
                  "Pagamentos por Referência",
                  "Débito Direto",
                  "UNITEL Money",
                ].map((m) => (
                  <span
                    key={`${i}-${m}`}
                    className="flex items-center gap-3 whitespace-nowrap text-sm font-semibold text-ink-foreground/60"
                  >
                    <span className="size-1.5 rounded-full bg-lime" />
                    {m}
                  </span>
                )),
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Payment methods */}
      <section id="metodos" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="max-w-2xl">
          <p className="text-xs font-bold uppercase tracking-widest text-primary">
            Integração com vários métodos de pagamento
          </p>
          <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            A nossa API permite integrar todos os métodos de pagamento disponíveis.
          </h2>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {paymentMethods.map((m) => (
            <div
              key={m.name}
              className="group rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-lg hover:shadow-primary/10"
            >
              <span className="inline-flex size-11 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <m.icon className="size-5" />
              </span>
              <h3 className="font-display mt-4 font-bold">{m.name}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{m.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Como funciona */}
      <section id="como-funciona" className="bg-secondary/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
          <div className="max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Como funciona o PAY
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              PAY é um Gateway de Pagamentos que conecta Cliente, Loja e Provedor de Liquidez.
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Desde o momento em que o cliente inicia o pagamento até à loja receber o saldo,
              o PAY gere pagamentos, liquidez, verificação e liquidação — tudo numa única API.
            </p>
          </div>

          {/* Fluxo compacto */}
          <div className="mt-10 flex flex-wrap items-center gap-2 text-xs font-semibold sm:text-sm">
            {["Cliente", "Loja", "PAY", "LP", "Pagamento confirmado", "Liquidação", "Loja recebe saldo"].map(
              (node, i, arr) => (
                <span key={node} className="flex items-center gap-2">
                  <span className="rounded-full border border-primary/30 bg-primary/10 px-3 py-1.5 text-primary">
                    {node}
                  </span>
                  {i < arr.length - 1 && <ArrowRight className="size-3.5 text-muted-foreground" />}
                </span>
              ),
            )}
          </div>

          {/* Passos detalhados */}
          <ol className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {flowSteps.map((step, i) => (
              <li
                key={step.n}
                className="relative rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex size-11 items-center justify-center rounded-xl bg-secondary text-primary">
                    <step.icon className="size-5" />
                  </span>
                  <span className="font-display text-3xl font-bold text-primary/20">
                    0{step.n}
                  </span>
                </div>
                <p className="mt-4 text-xs font-bold uppercase tracking-widest text-primary">
                  {step.actor}
                </p>
                <h3 className="font-display mt-1 font-bold">{step.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{step.desc}</p>
                {i < flowSteps.length - 1 && (
                  <ArrowDown className="absolute -bottom-3 left-1/2 size-5 -translate-x-1/2 text-primary/40 lg:hidden" />
                )}
              </li>
            ))}
          </ol>

          <div className="mt-10 flex items-center gap-3 rounded-2xl border border-primary/30 bg-primary/5 p-5">
            <ShieldCheck className="size-6 shrink-0 text-primary" />
            <p className="text-sm leading-relaxed text-muted-foreground">
              <span className="font-semibold text-foreground">PAY</span> conecta pagamentos,
              liquidez, verificação e liquidação — para que a sua loja receba o dinheiro de forma
              rápida, segura e automática.
            </p>
          </div>
        </div>
      </section>

      {/* CTA banner */}
      <section className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-primary-foreground sm:px-12 sm:py-16">
          <QrCode className="absolute -right-8 -bottom-8 size-48 opacity-10" />
          <h2 className="font-display max-w-xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Transforme a experiência de pagamento dos seus clientes
          </h2>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/docs"
              className="inline-flex items-center gap-2 rounded-xl bg-ink px-5 py-3 text-sm font-bold text-ink-foreground transition-transform hover:scale-[1.03]"
            >
              Documentação API
              <ArrowUpRight className="size-4" />
            </Link>
            <a
              href="#proposta"
              className="inline-flex items-center gap-2 rounded-xl border border-primary-foreground/30 px-5 py-3 text-sm font-semibold transition-colors hover:bg-primary-foreground/10"
            >
              Pedir proposta comercial
            </a>
          </div>
        </div>
      </section>

      {/* Advantages */}
      <section id="vantagens" className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-24">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr] lg:gap-16">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-primary">
              Vantagens da integração via API
            </p>
            <h2 className="font-display mt-3 text-3xl font-bold tracking-tight text-balance sm:text-4xl">
              Construída para equipas que querem controlar tudo.
            </h2>
            <p className="mt-4 leading-relaxed text-muted-foreground">
              Tem dúvidas sobre a integração via API? Consulte as questões
              frequentes ou fale com a nossa equipa comercial.
            </p>
            <a
              href="#proposta"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              Consultar questões frequentes
              <ArrowRight className="size-4" />
            </a>
          </div>
          <div className="space-y-4">
            {advantages.map((a, i) => (
              <div
                key={a.title}
                className="flex gap-5 rounded-2xl border border-border bg-card p-6 transition-colors hover:border-primary/40"
              >
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-primary">
                  <a.icon className="size-5" />
                </span>
                <div>
                  <h3 className="font-display font-bold">
                    <span className="mr-2 text-primary">0{i + 1}</span>
                    {a.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{a.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Docs / proposta */}
      <section id="docs" className="border-t border-border bg-secondary/50">
        <div
          id="proposta"
          className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-16 text-center sm:px-6 sm:py-20"
        >
          <ShieldCheck className="size-10 text-primary" />
          <h2 className="font-display max-w-2xl text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            Pronto para começar a aceitar pagamentos?
          </h2>
          <p className="max-w-xl leading-relaxed text-muted-foreground">
            Fale connosco para uma proposta comercial à medida do seu negócio, ou
            explore a documentação e comece a integrar hoje mesmo.
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a
              href="mailto:comercial@kwanzapy.ao"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground transition-transform hover:scale-[1.03]"
            >
              <CreditCard className="size-4" />
              Pedir proposta comercial
            </a>
            <Link
              to="/docs"
              className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-6 py-3 text-sm font-semibold transition-colors hover:bg-accent"
            >
              <BookOpen className="size-4" />
              Documentação para developers
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-[1.2fr_repeat(4,1fr)]">
          <div>
            <div className="flex items-center gap-2">
              <span className="flex size-8 items-center justify-center rounded-lg bg-lime">
                <Zap className="size-4 text-lime-foreground" />
              </span>
              <span className="font-display text-lg font-bold">
                Kwanza<span className="text-lime">Pay</span>
              </span>
            </div>
            <p className="mt-4 text-sm leading-relaxed text-ink-foreground/60">
              email: comercial@kwanzapy.ao
              <br />
              tel.: +244 9XX XXX XXX
            </p>
            <p className="mt-3 text-sm leading-relaxed text-ink-foreground/60">
              Av. de Portugal, Ingombota,
              <br />
              Luanda | Angola
            </p>
          </div>
          {footerCols.map((col) => (
            <div key={col.title}>
              <h4 className="text-xs font-bold uppercase tracking-widest text-ink-foreground/50">
                {col.title}
              </h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l}>
                    <a
                      href="#"
                      className="text-sm text-ink-foreground/75 transition-colors hover:text-lime"
                    >
                      {l}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="border-t border-ink-foreground/10">
          <p className="mx-auto max-w-6xl px-4 py-5 text-xs text-ink-foreground/40 sm:px-6">
            © 2026 KwanzaPay, S.A. — Todos os direitos reservados
          </p>
        </div>
      </footer>
    </div>
  );
}
