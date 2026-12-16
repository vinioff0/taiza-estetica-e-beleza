/** Serviços escolhidos no site antes de abrir a página de agendamento (vale só nesta aba). */
const KEY = "taiza:carrinho";

export const cart = {
  get() {
    try {
      return JSON.parse(sessionStorage.getItem(KEY) || "[]");
    } catch {
      return [];
    }
  },
  set(ids) {
    sessionStorage.setItem(KEY, JSON.stringify(ids));
  },
  clear() {
    sessionStorage.removeItem(KEY);
  },
};

/** Monta o link da página de agendamento. */
export function agendarHref({ servicos, data, hora } = {}) {
  const p = new URLSearchParams();
  if (servicos?.length) p.set("servico", servicos.join(","));
  if (data) p.set("data", data);
  if (hora != null) p.set("hora", String(hora));
  const q = p.toString();
  return `/agendar/${q ? "?" + q : ""}`;
}
