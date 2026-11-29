import assert from "node:assert/strict";

import { approveNegotiationPayment, type Negotiation } from "@/lib/p2p";

const payment: Negotiation = {
  id: "neg_test",
  client: "Loja Kianda",
  lp: "LP Atlântico",
  product: "payp2p",
  amount: 50000,
  rate: 1.2,
  method: "Multicaixa Express",
  windowMinutes: 15,
  createdAt: 1_000,
  status: "COMPROVATIVO_ENVIADO",
  events: [],
};

const approved = approveNegotiationPayment(payment, 2_000);
const approvedAgain = approveNegotiationPayment(approved, 3_000);

assert.equal(approved.status, "CONFIRMADA");
assert.equal(approved.creditedAt, 2_000);
assert.equal(approvedAgain.creditedAt, 2_000);
assert.equal(approvedAgain.events.length, 2);

console.info("P2P approval idempotency passed");