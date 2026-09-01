export type RuleGroup = {
  actor: string;
  summary: string;
  can: string[];
  cannot: string[];
};

export const ruleGroups: RuleGroup[] = [
  {
    actor: "Cliente",
    summary: "Quem envia o dinheiro e abre a negociação.",
    can: [
      "Ver a lista de LPs disponíveis, taxa, reputação, limites e métodos aceites.",
      "Abrir uma negociação P2P com o LP escolhido e negociar a taxa dentro do intervalo publicado.",
      "Marcar a operação como paga, indicar o método usado e enviar o comprovativo.",
      "Cancelar a negociação enquanto ainda não tiver marcado como paga.",
      "Abrir reclamação por atraso, burla ou comprovativo recusado.",
      "Avaliar o desempenho do LP com 1 a 5 estrelas depois da confirmação.",
      "Solicitar acesso à API (passa a utilizador Loja/API após aprovação).",
    ],
    cannot: [
      "Cancelar depois de marcar como pago — nessa altura só o Admin decide via disputa.",
      "Enviar comprovativo em menos de 5 minutos de janela: o mínimo é sempre 5 minutos.",
      "Alterar o valor ou o método depois de a negociação estar aberta.",
      "Contactar o LP fora do PAY para concluir o pagamento (anula a protecção).",
      "Ver dados pessoais do LP além do nome público e reputação.",
    ],
  },
  {
    actor: "Provedor de Liquidez (LP)",
    summary: "Quem fornece a liquidez e confirma o pagamento.",
    can: [
      "Publicar ofertas: taxa, limites mínimo e máximo, métodos aceites e disponibilidade.",
      "Definir a janela de pagamento em minutos (mínimo 5) antes de o cliente pagar.",
      "Confirmar o pagamento após validar o comprovativo.",
      "Recusar um comprovativo inválido, abrindo automaticamente uma disputa.",
      "Pausar as suas ofertas para não receber novas negociações.",
    ],
    cannot: [
      "Cancelar uma negociação já aberta — a negociação fica aberta até confirmação ou decisão do Admin.",
      "Definir janela inferior a 5 minutos.",
      "Alterar a taxa de uma negociação já aceite.",
      "Confirmar sem comprovativo em operações PayOnline.",
      "Levantar liquidez reservada numa negociação aberta.",
    ],
  },
  {
    actor: "Loja / Utilizador de API",
    summary: "Quem integra o PAY no seu site ou aplicação.",
    can: [
      "Solicitar chaves de teste e de produção e rodar chaves comprometidas.",
      "Criar cobranças, consultar estado e receber webhooks assinados (HMAC-SHA256).",
      "Consultar o saldo liquidado da própria loja e pedir levantamento.",
      "Definir o método de pagamento oferecido aos seus clientes.",
      "Abrir disputa em nome de uma cobrança contestada.",
    ],
    cannot: [
      "Aceder a dados de outras lojas ou ao ledger global.",
      "Reverter uma liquidação já concluída sem decisão do Admin.",
      "Usar chaves de produção em ambiente de teste ou expô-las no frontend.",
      "Exceder o rate limit publicado sem contrato dedicado.",
    ],
  },
  {
    actor: "Administrador",
    summary: "Quem arbitra disputas e governa a plataforma.",
    can: [
      "Criar utilizadores e atribuir papéis e permissões pela matriz RBAC.",
      "Arbitrar disputas: libertar o valor ao cliente ou ao LP.",
      "Suspender contas, congelar valores e marcar contas em RISK_REVIEW.",
      "Ver estatísticas globais, ledger completo e saúde dos LPs.",
    ],
    cannot: [
      "Editar registos do ledger — este é imutável, só admite lançamentos de correcção.",
      "Aceder sem MFA activo e sessão curta.",
    ],
  },
];

export const disputeReasons = [
  "Atraso na confirmação",
  "Suspeita de burla",
  "Comprovativo recusado sem motivo",
  "Valor recebido diferente do combinado",
  "LP não respondeu",
];

export const terms: { title: string; body: string[] }[] = [
  {
    title: "1. Objecto",
    body: [
      "O PAY é um gateway de pagamentos que liga Clientes, Lojas e Provedores de Liquidez (LP). O PAY não é banco nem casa de câmbio: actua como intermediário técnico e arbitral das operações realizadas na plataforma.",
    ],
  },
  {
    title: "2. Conta e verificação",
    body: [
      "Cada utilizador é responsável pela veracidade dos dados fornecidos. Contas com dados falsos, duplicadas ou usadas por terceiros podem ser suspensas sem aviso prévio.",
      "Administradores usam obrigatoriamente autenticação multifactor e sessões de curta duração.",
    ],
  },
  {
    title: "3. Negociações P2P",
    body: [
      "A negociação é aberta pelo cliente. O LP define a janela de pagamento, nunca inferior a 5 minutos.",
      "Depois de decorrida a janela, o cliente dispõe de, no mínimo, 5 minutos para enviar o comprovativo.",
      "O cliente pode cancelar enquanto não tiver marcado como pago. O LP não pode cancelar: a negociação permanece aberta até confirmação, envio de comprovativo ou decisão do Admin.",
    ],
  },
  {
    title: "4. Comprovativos e confirmação",
    body: [
      "O comprovativo deve identificar método, referência e valor. Comprovativos falsificados constituem fraude e implicam suspensão definitiva e comunicação às autoridades competentes.",
      "O LP tem de validar ou recusar o comprovativo. Recusa sem fundamento abre disputa automática.",
    ],
  },
  {
    title: "5. Retenção (PayOnline)",
    body: [
      "Em operações PayOnline o valor fica retido pelo PAY até que ambas as partes autorizem a libertação ou até decisão do Admin em caso de disputa.",
    ],
  },
  {
    title: "6. Disputas",
    body: [
      "Qualquer parte pode abrir disputa. Enquanto a disputa estiver aberta o valor fica congelado.",
      "A decisão do Admin é final dentro da plataforma e é registada no ledger imutável.",
    ],
  },
  {
    title: "7. Reputação",
    body: [
      "Após confirmação, o cliente avalia o LP de 1 a 5 estrelas. Avaliações médias abaixo de 3,5 reduzem limites; abaixo de 3,0 suspendem as ofertas do LP.",
    ],
  },
  {
    title: "8. PayX e risco",
    body: [
      "O PayX é um programa em fase de teste: mínimo 5 000 Kz, máximo 100 000 Kz, dividendos indicativos de 10% a cada 7 dias, pagos a partir das taxas efectivamente cobradas. Rendimentos passados não garantem rendimentos futuros e o capital aplicado serve de liquidez a operações da plataforma.",
    ],
  },
  {
    title: "9. Uso proibido",
    body: [
      "É proibido usar o PAY para branqueamento de capitais, financiamento ilícito, venda de bens proibidos ou qualquer esquema fraudulento. Operações suspeitas entram automaticamente em RISK_REVIEW.",
    ],
  },
  {
    title: "10. Taxas",
    body: [
      "As taxas aplicáveis são apresentadas antes da confirmação de cada operação. Nenhuma taxa é cobrada retroactivamente.",
    ],
  },
];
