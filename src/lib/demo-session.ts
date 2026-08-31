export type Role = "cliente" | "lp" | "admin";

export type DemoSession = {
  email: string;
  name: string;
  role: Role;
};

const STORAGE_KEY = "pay.demo.session";

export const roleLabels: Record<Role, string> = {
  cliente: "Cliente / Loja",
  lp: "Provedor de Liquidez",
  admin: "Administrador",
};

export const roleHome: Record<Role, string> = {
  cliente: "/painel",
  lp: "/lp",
  admin: "/admin",
};

export function readSession(): DemoSession | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as DemoSession;
    if (!parsed?.role || !(parsed.role in roleLabels)) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function writeSession(session: DemoSession) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
}

export function clearSession() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(STORAGE_KEY);
}

export function nameFromEmail(email: string) {
  const local = email.split("@")[0] ?? "utilizador";
  return local
    .replace(/[._-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export function formatKz(value: number) {
  return new Intl.NumberFormat("pt-AO", {
    style: "currency",
    currency: "AOA",
    maximumFractionDigits: 0,
  }).format(value);
}
