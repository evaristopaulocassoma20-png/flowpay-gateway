import { createFileRoute, Link } from "@tanstack/react-router";

import { terms, ruleGroups } from "@/lib/rules";

export const Route = createFileRoute("/termos")({
  head: () => ({
    meta: [
      { title: "Termos e Regras de Utilização | KwanzaPay" },
      {
        name: "description",
        content:
          "Termos de utilização do PAY: negociações P2P, comprovativos, janelas de pagamento, retenção de valores, disputas, reputação e uso proibido.",
      },
      { property: "og:title", content: "Termos e Regras de Utilização — KwanzaPay" },
      {
        property: "og:description",
        content: "Regras completas para clientes, provedores de liquidez, lojas com API e administradores.",
      },
      { property: "og:type", content: "article" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Termos,
});

function Termos() {
  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-ink text-ink-foreground">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-5 py-4">
          <Link to="/" className="font-display text-lg font-bold tracking-tight">
            Kwanza<span className="text-lime">Pay</span>
          </Link>
          <nav className="flex items-center gap-4 text-sm">
            <Link to="/saber-mais" className="hover:text-lime">
              Saber mais
            </Link>
            <Link to="/docs" className="hover:text-lime">
              Docs API
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-5 py-14">
        <h1 className="font-display text-4xl font-bold tracking-tight">Termos e regras de utilização</h1>
        <p className="mt-3 text-sm text-muted-foreground">
          Ao usar o PAY aceita integralmente as regras abaixo. Última actualização: fase de teste.
        </p>

        <div className="mt-10 space-y-6">
          {terms.map((t) => (
            <section key={t.title} className="rounded-xl border border-border bg-card p-5">
              <h2 className="font-display text-lg font-semibold">{t.title}</h2>
              {t.body.map((p) => (
                <p key={p} className="mt-2 text-sm leading-relaxed text-muted-foreground">
                  {p}
                </p>
              ))}
            </section>
          ))}
        </div>

        <h2 className="mt-14 font-display text-2xl font-bold">Resumo por papel</h2>
        <div className="mt-5 space-y-4">
          {ruleGroups.map((g) => (
            <section key={g.actor} className="rounded-xl border border-border bg-card p-5">
              <h3 className="font-display text-base font-semibold">{g.actor}</h3>
              <div className="mt-3 grid gap-4 md:grid-cols-2">
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {g.can.map((c) => (
                    <li key={c}>
                      <span className="text-primary">Pode</span> — {c}
                    </li>
                  ))}
                </ul>
                <ul className="space-y-1.5 text-sm text-muted-foreground">
                  {g.cannot.map((c) => (
                    <li key={c}>
                      <span className="text-destructive">Não pode</span> — {c}
                    </li>
                  ))}
                </ul>
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
