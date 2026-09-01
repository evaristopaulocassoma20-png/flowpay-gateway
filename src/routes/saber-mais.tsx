import { createFileRoute, Link } from "@tanstack/react-router";

import { products } from "@/lib/p2p";
import { ruleGroups } from "@/lib/rules";

export const Route = createFileRoute("/saber-mais")({
  head: () => ({
    meta: [
      { title: "Saber mais — Como funciona o PAY por dentro | KwanzaPay" },
      {
        name: "description",
        content:
          "Explicação completa do PAY: cliente, provedores de liquidez, lojas com API, disputas, comprovativos e os produtos PayP2P, PayDirecto, PayOnline, PayUSD e PayX.",
      },
      { property: "og:title", content: "Saber mais sobre o sistema PAY" },
      {
        property: "og:description",
        content:
          "Papéis, regras, métodos de pagamento, retenção de valores, disputas e programas de liquidez do PAY.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SaberMais,
});

const flow = [
  ["1", "Cliente abre negociação", "Escolhe o LP pela taxa, reputação e método aceite."],
  ["2", "LP define a janela", "Minutos para o cliente pagar — nunca menos de 5."],
  ["3", "Cliente paga", "Usa o método combinado fora ou dentro do PAY."],
  ["4", "Marca como pago", "Indica método, referência e envia o comprovativo (mín. 5 min)."],
  ["5", "LP confirma", "Valida o comprovativo. Se recusar, abre disputa automática."],
  ["6", "PAY liquida", "Lançamento duplo no ledger imutável e webhook para a loja."],
  ["7", "Cliente avalia", "1 a 5 estrelas sobre o desempenho do LP."],
];

export default function noop() {}

function SaberMais() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-lg font-bold tracking-tight">
            Kwanza<span className="text-lime">Pay</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/docs" className="hover:text-lime">
              Docs API
            </Link>
            <Link to="/termos" className="hover:text-lime">
              Termos
            </Link>
            <Link to="/login" className="hover:text-lime">
              Entrar
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-5 py-14">
        <h1 className="font-display text-4xl font-bold tracking-tight">Saber mais sobre o PAY</h1>
        <p className="mt-3 max-w-2xl text-muted-foreground">
          Tudo o que acontece por trás de um pagamento: quem são os intervenientes, o que cada um
          pode fazer, como abrimos um método de pagamento, como tratamos comprovativos, atrasos e
          burlas, e que produtos existem.
        </p>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Quem é quem</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {[
              ["Cliente", "Pessoa que envia o dinheiro. Abre a negociação, paga, envia comprovativo, reclama e avalia."],
              ["Provedor de Liquidez (LP)", "Fornece o dinheiro do outro lado. Publica taxa, limites e janela de pagamento; confirma os pagamentos."],
              ["Loja / Utilizador de API", "Negócio que integra o PAY. Cria cobranças, recebe webhooks e liquida no seu saldo."],
              ["Administrador", "Arbitra disputas, cria utilizadores, atribui permissões e vigia risco."],
            ].map(([t, d]) => (
              <article key={t} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-display text-lg font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">O ciclo de uma negociação</h2>
          <ol className="mt-5 space-y-3">
            {flow.map(([n, t, d]) => (
              <li key={n} className="flex gap-4 rounded-xl border border-border bg-card p-4">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary/10 font-display text-sm font-bold text-primary">
                  {n}
                </span>
                <div>
                  <p className="font-medium">{t}</p>
                  <p className="text-sm text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Produtos de pagamento</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {products.map((p) => (
              <article key={p.key} className="rounded-xl border border-border bg-card p-5">
                <div className="flex items-center justify-between gap-3">
                  <h3 className="font-display text-lg font-semibold">{p.name}</h3>
                  <span className="rounded-full bg-accent px-2.5 py-0.5 text-xs font-medium text-accent-foreground">
                    {p.badge}
                  </span>
                </div>
                <p className="mt-1 text-sm font-medium">{p.tagline}</p>
                <p className="mt-2 text-sm text-muted-foreground">{p.detail}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Como abrir um método de pagamento</h2>
          <ol className="mt-5 list-decimal space-y-2 pl-5 text-sm text-muted-foreground">
            <li>Entre no painel da loja e abra <strong className="text-foreground">Métodos de pagamento</strong>.</li>
            <li>Escolha o método (Multicaixa Express, Referência, UNITEL Money, Transferência, Depósito, USDT).</li>
            <li>Indique a conta de destino e o titular — tem de coincidir com o titular verificado.</li>
            <li>Defina limites mínimo e máximo por operação e a janela de pagamento (mínimo 5 minutos).</li>
            <li>Guarde: o método fica em validação e passa a ficar visível para os clientes assim que aprovado.</li>
          </ol>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">Atrasos, burla e disputas</h2>
          <div className="mt-5 grid gap-4 md:grid-cols-3">
            {[
              ["Marcar como pago", "O cliente indica o método usado, a referência e anexa o comprovativo. O LP recebe notificação imediata."],
              ["Reclamação de atraso", "Se o LP não confirmar dentro do prazo, o cliente abre reclamação e o valor é congelado até decisão do Admin."],
              ["Suspeita de burla", "Comprovativo falso ou valor divergente coloca a conta em RISK_REVIEW e bloqueia levantamentos."],
            ].map(([t, d]) => (
              <article key={t} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-display text-base font-semibold">{t}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{d}</p>
              </article>
            ))}
          </div>
        </section>

        <section className="mt-12">
          <h2 className="font-display text-2xl font-bold">O que cada um pode e não pode</h2>
          <div className="mt-5 space-y-4">
            {ruleGroups.map((g) => (
              <article key={g.actor} className="rounded-xl border border-border bg-card p-5">
                <h3 className="font-display text-lg font-semibold">{g.actor}</h3>
                <p className="text-sm text-muted-foreground">{g.summary}</p>
                <div className="mt-4 grid gap-4 md:grid-cols-2">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-primary">Pode</p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                      {g.can.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-destructive">
                      Não pode
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-muted-foreground">
                      {g.cannot.map((c) => (
                        <li key={c}>• {c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </section>

        <div className="mt-12 flex flex-wrap gap-3">
          <Link
            to="/termos"
            className="rounded-md bg-primary px-5 py-2.5 text-sm font-medium text-primary-foreground"
          >
            Ler os termos de utilização
          </Link>
          <Link to="/docs" className="rounded-md border border-border px-5 py-2.5 text-sm font-medium">
            Documentação da API
          </Link>
        </div>
      </main>
    </div>
  );
}
