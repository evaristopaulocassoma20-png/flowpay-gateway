import { useEffect, useState, type ChangeEvent } from "react";
import { Check, Clock3, FileText, MessageCircle, Paperclip, Send } from "lucide-react";

import { WalletButton, WalletChip, walletInput } from "@/components/painel/wallet";
import type {
  Negotiation,
  NegotiationAttachment,
  NegotiationMessage,
} from "@/lib/p2p";

type ChatRole = "cliente" | "lp";

export type PaymentProofDraft = {
  reference: string;
  note: string;
  attachment?: NegotiationAttachment;
};

type NegotiationChatProps = {
  negotiation: Negotiation;
  role: ChatRole;
  lpOnline?: boolean | undefined;
  onSendMessage: (message: NegotiationMessage) => void;
  onPaymentMade?: ((proof: PaymentProofDraft) => void) | undefined;
  onApprove?: (() => void) | undefined;
  onReject?: (() => void) | undefined;
};

function readFile(file: File) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") resolve(reader.result);
      else reject(new Error("Não foi possível ler este ficheiro."));
    };
    reader.onerror = () => reject(new Error("Não foi possível ler este ficheiro."));
    reader.readAsDataURL(file);
  });
}

function countdown(ms: number) {
  const totalSeconds = Math.ceil(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

function AttachmentLink({ attachment }: { attachment: NegotiationAttachment }) {
  if (attachment.mimeType.startsWith("image/")) {
    return (
      <a href={attachment.dataUrl} target="_blank" rel="noreferrer" className="mt-2 block w-fit">
        <img
          src={attachment.dataUrl}
          alt={`Comprovativo ${attachment.name}`}
          className="max-h-40 max-w-full rounded-lg border border-ink-foreground/15 object-contain"
        />
        <span className="mt-1 block text-xs underline">{attachment.name}</span>
      </a>
    );
  }

  return (
    <a
      href={attachment.dataUrl}
      download={attachment.name}
      className="mt-2 inline-flex items-center gap-2 text-xs font-medium underline"
    >
      <FileText className="size-4" />
      {attachment.name}
    </a>
  );
}

export function NegotiationChat({
  negotiation,
  role,
  lpOnline = false,
  onSendMessage,
  onPaymentMade,
  onApprove,
  onReject,
}: NegotiationChatProps) {
  const [now, setNow] = useState(() => Date.now());
  const [message, setMessage] = useState("");
  const [reference, setReference] = useState(negotiation.proof?.reference ?? "");
  const [note, setNote] = useState(negotiation.proof?.note ?? "");
  const [attachment, setAttachment] = useState<NegotiationAttachment | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(timer);
  }, []);

  const deadline = negotiation.createdAt + negotiation.windowMinutes * 60 * 1000;
  const remaining = Math.max(0, deadline - now);
  const paymentPending = negotiation.status === "AGUARDA_COMPROVATIVO";
  const conversationActive = !["CONFIRMADA", "CANCELADA"].includes(negotiation.status);
  const canSendProof = Boolean(reference.trim() || attachment);

  function sendMessage() {
    const clean = message.trim();
    if (!clean || !conversationActive) return;
    onSendMessage({
      id: `msg_${Date.now()}_${Math.random().toString(16).slice(2, 6)}`,
      author: role === "cliente" ? "CLIENTE" : "LP",
      body: clean,
      at: Date.now(),
    });
    setMessage("");
  }

  async function selectAttachment(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      setFileError("Escolha uma imagem ou um ficheiro PDF.");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setFileError("O comprovativo deve ter até 2 MB nesta demonstração.");
      event.target.value = "";
      return;
    }
    try {
      const dataUrl = await readFile(file);
      setAttachment({ name: file.name, mimeType: file.type, size: file.size, dataUrl });
      setFileError(null);
    } catch (error) {
      setFileError(error instanceof Error ? error.message : "Falha ao carregar o ficheiro.");
    }
  }

  return (
    <section className="mt-4 border-t border-ink-foreground/10 pt-4" aria-label="Chat da negociação">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <MessageCircle className="size-4 text-lime" />
          <h3 className="text-sm font-semibold">Chat da negociação</h3>
        </div>
        {role === "cliente" ? (
          <WalletChip tone={lpOnline ? "ok" : "muted"}>
            {lpOnline ? "LP online agora" : "LP offline"}
          </WalletChip>
        ) : null}
      </div>

      {paymentPending ? (
        <div className="mt-3 flex items-center gap-2 text-xs text-ink-foreground/70" role="timer">
          <Clock3 className="size-4 text-lime" />
          {remaining > 0 ? `Prazo para pagar: ${countdown(remaining)}` : "Prazo de pagamento terminado"}
        </div>
      ) : null}

      <div className="mt-3 max-h-64 space-y-3 overflow-y-auto rounded-xl border border-ink-foreground/10 bg-ink px-3 py-4">
        <p className="text-center text-xs text-ink-foreground/45">
          Negociação {negotiation.id} · {negotiation.lp}
        </p>
        {(negotiation.messages ?? []).length === 0 ? (
          <p className="py-3 text-center text-xs text-ink-foreground/50">
            Converse com o LP para confirmar os dados antes de pagar.
          </p>
        ) : null}
        {(negotiation.messages ?? []).map((item) => {
          const mine = (role === "cliente" && item.author === "CLIENTE") || (role === "lp" && item.author === "LP");
          return (
            <div key={item.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
              <div
                className={`max-w-[88%] rounded-xl px-3 py-2 text-sm ${
                  mine ? "bg-lime/15 text-ink-foreground" : "bg-ink-foreground/10 text-ink-foreground"
                }`}
              >
                <p className="mb-1 text-[10px] font-semibold uppercase text-ink-foreground/50">
                  {item.author === "CLIENTE" ? negotiation.client : negotiation.lp}
                </p>
                <p className="whitespace-pre-wrap break-words">{item.body}</p>
                {item.attachment ? <AttachmentLink attachment={item.attachment} /> : null}
                <p className="mt-1 text-right text-[10px] text-ink-foreground/45">
                  {new Intl.DateTimeFormat("pt-AO", { hour: "2-digit", minute: "2-digit" }).format(item.at)}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {negotiation.proof ? (
        <div className="mt-3 border-l-2 border-lime pl-3 text-sm">
          <p className="font-semibold">Comprovativo enviado · {negotiation.proof.method}</p>
          <p className="mt-1 text-xs text-ink-foreground/70">
            Referência: {negotiation.proof.reference || "Não indicada"}
          </p>
          {negotiation.proof.note ? (
            <p className="mt-1 text-xs text-ink-foreground/70">Nota: {negotiation.proof.note}</p>
          ) : null}
          {negotiation.proof.attachment ? (
            <AttachmentLink attachment={negotiation.proof.attachment} />
          ) : null}
        </div>
      ) : null}

      {conversationActive ? (
        <div className="mt-3 space-y-3">
          <div className="flex gap-2">
            <input
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage();
                }
              }}
              placeholder="Escreva uma mensagem ao LP…"
              aria-label="Mensagem no chat"
              className={walletInput()}
              disabled={!conversationActive}
            />
            <button
              type="button"
              onClick={sendMessage}
              disabled={!message.trim()}
              aria-label="Enviar mensagem"
              title="Enviar mensagem"
              className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-lime text-lime-foreground disabled:opacity-40"
            >
              <Send className="size-4" />
            </button>
          </div>

          {role === "cliente" && paymentPending ? (
            <div className="space-y-3 border-t border-ink-foreground/10 pt-3">
              <div>
                <label className="text-xs text-ink-foreground/60" htmlFor={`reference-${negotiation.id}`}>
                  Referência / talão
                </label>
                <input
                  id={`reference-${negotiation.id}`}
                  value={reference}
                  onChange={(event) => setReference(event.target.value)}
                  placeholder="Introduza a referência do pagamento"
                  className={`mt-1 ${walletInput()}`}
                />
              </div>
              <div>
                <label className="text-xs text-ink-foreground/60" htmlFor={`note-${negotiation.id}`}>
                  Nota ao LP
                </label>
                <textarea
                  id={`note-${negotiation.id}`}
                  value={note}
                  onChange={(event) => setNote(event.target.value)}
                  placeholder="Deixe uma nota para o provedor"
                  rows={2}
                  className={`mt-1 ${walletInput()}`}
                />
              </div>
              <div>
                <label className="flex items-center gap-2 text-xs text-ink-foreground/60" htmlFor={`attachment-${negotiation.id}`}>
                  <Paperclip className="size-4" /> Anexar comprovativo (imagem ou PDF)
                </label>
                <input
                  id={`attachment-${negotiation.id}`}
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={selectAttachment}
                  className="mt-2 block w-full text-xs text-ink-foreground/60 file:mr-3 file:rounded-lg file:border-0 file:bg-ink-foreground/10 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-ink-foreground"
                />
                {attachment ? (
                  <p className="mt-2 break-all text-xs text-lime">Anexado: {attachment.name}</p>
                ) : null}
                {fileError ? <p className="mt-2 text-xs text-red-300">{fileError}</p> : null}
              </div>
              <WalletButton
                disabled={!canSendProof || remaining === 0 || !lpOnline}
                onClick={() =>
                  onPaymentMade?.({
                    reference: reference.trim(),
                    note: note.trim(),
                    ...(attachment ? { attachment } : {}),
                  })
                }
              >
                <span className="inline-flex items-center gap-2">
                  <Check className="size-4" /> Pagamento realizado
                </span>
              </WalletButton>
              {!canSendProof ? (
                <p className="text-xs text-ink-foreground/50">
                  Indique a referência ou anexe o comprovativo para continuar.
                </p>
              ) : null}
              {!lpOnline ? (
                <p className="text-xs text-ink-foreground/50">
                  Aguarde o LP ficar online antes de marcar o pagamento.
                </p>
              ) : null}
            </div>
          ) : null}

          {role === "lp" && negotiation.status === "COMPROVATIVO_ENVIADO" ? (
            <div className="flex flex-wrap gap-2 border-t border-ink-foreground/10 pt-3">
              <WalletButton onClick={() => onApprove?.()} disabled={!onApprove}>
                Aprovar e creditar carteira
              </WalletButton>
              <WalletButton variant="danger" onClick={() => onReject?.()} disabled={!onReject}>
                Recusar comprovativo
              </WalletButton>
            </div>
          ) : null}
        </div>
      ) : (
        <p className="mt-3 text-xs text-ink-foreground/60">
          {negotiation.status === "CONFIRMADA"
            ? "Pagamento aprovado. O crédito demonstrativo foi registado na carteira do cliente."
            : "Esta conversa está encerrada."}
        </p>
      )}
    </section>
  );
}