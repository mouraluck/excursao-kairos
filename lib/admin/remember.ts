import { exportDataKey, importDataKey } from "@/lib/admin/crypto";

// "Lembrar login": guarda neste navegador a chave que abre os dados, não a
// senha. Quem usa este aparelho entra sem digitar nada, então só faz sentido
// em aparelho pessoal. Fica presa ao hash do login atual: se a senha do
// painel mudar, o lembrete deixa de valer.

const KEY = "kairos-admin-remember";
const listeners = new Set<() => void>();

function notify() {
  listeners.forEach((cb) => cb());
}

export function subscribeRemembered(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function readRemembered(): string | null {
  try {
    return localStorage.getItem(KEY);
  } catch {
    return null;
  }
}

export async function rememberLogin(verifier: string, key: CryptoKey) {
  const value = JSON.stringify({ v: verifier, k: await exportDataKey(key) });
  try {
    localStorage.setItem(KEY, value);
  } catch {
    /* sem armazenamento: só não lembra */
  }
}

export function forgetLogin() {
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* nada a apagar */
  }
  notify();
}

/** Devolve a chave lembrada, ou null se não vale mais para o login atual. */
export async function restoreLogin(stored: string, verifier: string) {
  try {
    const { v, k } = JSON.parse(stored) as { v: string; k: string };
    if (!verifier || v !== verifier) return null;
    return await importDataKey(k);
  } catch {
    return null;
  }
}
