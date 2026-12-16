/**
 * Acesso ao painel — MODO DEMONSTRAÇÃO.
 *
 * Atenção: este login roda só no navegador e serve para APRESENTAR o painel.
 * Não é segurança de verdade. Antes de usar com clientes reais, troque pelo
 * Supabase Auth (ver src/lib/supabaseAdapter.js):
 *
 *   const { error } = await supabase.auth.signInWithPassword({ email, password });
 *
 * e proteja a tabela com RLS para que só a conta da Taiza leia os agendamentos.
 */

export const DEMO_ACCOUNT = { email: "taiza@demo.com.br", password: "taiza-demo" };

const KEY = "taiza:sessao";

export const auth = {
  async signIn(email, password) {
    const ok = email.trim().toLowerCase() === DEMO_ACCOUNT.email && password === DEMO_ACCOUNT.password;
    if (!ok) throw new Error("E-mail ou senha incorretos.");
    sessionStorage.setItem(KEY, JSON.stringify({ email: DEMO_ACCOUNT.email, at: Date.now() }));
  },
  signOut() {
    sessionStorage.removeItem(KEY);
  },
  session() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || "null");
    } catch {
      return null;
    }
  },
};
