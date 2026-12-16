/**
 * Catálogo de serviços e preços.
 *
 * - price / priceMax: em reais. Quando há faixa (ex.: R$85–100), priceMax é preenchido.
 * - duration: minutos ocupados na agenda. São ESTIMATIVAS usadas só para calcular os horários
 *   disponíveis no agendamento (não aparecem no site). A Taiza pode ajustar aqui.
 * - popular: mostra o selo "Mais pedidos".
 * - sessions: para pacotes, número de sessões (o agendamento marca a 1ª sessão).
 */

export const categories = [
  { id: "unhas", name: "Unhas & Cuidados", short: "Unhas" },
  { id: "spa", name: "Spa dos Pés", short: "Spa dos pés" },
  { id: "massagens", name: "Massagens & Protocolos", short: "Massagens" },
  { id: "depilacao", name: "Depilação Feminina", short: "Depilação" },
  { id: "facial", name: "Estética Facial & Visagismo", short: "Facial" },
  { id: "bronze", name: "Top Bronze", short: "Top Bronze" },
  { id: "capilar", name: "Cuidados Capilares", short: "Cabelo" },
  { id: "make", name: "Maquiagem & Penteado", short: "Make" },
  { id: "masculina", name: "Estética Masculina", short: "Masculina" },
];

export const services = [
  // Unhas & Cuidados
  { id: "mao", cat: "unhas", name: "Mão tradicional", desc: "Cutilagem, lixamento e esmaltação com acabamento caprichado.", price: 35, duration: 45 },
  { id: "pe", cat: "unhas", name: "Pé tradicional", desc: "Cutilagem, lixamento e esmaltação dos pés.", price: 47, duration: 45 },
  { id: "pe-mao", cat: "unhas", name: "Pé e mão", desc: "O clássico completo, mãos e pés no mesmo horário.", price: 70, duration: 90, popular: true },
  { id: "gel-mao", cat: "unhas", name: "Esmaltação em gel · mão", desc: "Brilho intenso e duração muito maior que o esmalte comum.", price: 65, duration: 60 },
  { id: "gel-pe", cat: "unhas", name: "Esmaltação em gel · pé", desc: "Pés impecáveis por semanas, sem lascar.", price: 75, duration: 60 },
  { id: "gel-pe-mao", cat: "unhas", name: "Gel pé e mão", desc: "Mãos e pés em gel no mesmo atendimento.", price: 120, duration: 120, popular: true },
  { id: "blindagem", cat: "unhas", name: "Blindagem", desc: "Camada protetora que deixa as unhas mais resistentes.", price: 95, duration: 75 },
  { id: "blindagem-gel", cat: "unhas", name: "Blindagem em gel", desc: "Proteção da blindagem com o acabamento do gel.", price: 120, duration: 90 },
  { id: "manutencao", cat: "unhas", name: "Manutenção", desc: "Para quem tem blindagem ou gel, a cada 20 a 30 dias.", price: 85, priceMax: 100, duration: 75 },

  // Spa dos Pés
  { id: "spa-simples", cat: "spa", name: "Spa dos pés simples", desc: "Higienização, esfoliação, hidratação e pedicure.", price: 70, duration: 60 },
  { id: "spa-completo", cat: "spa", name: "Spa dos pés completo", desc: "Escalda-pés/ofurô, remoção de calosidades, massagem relaxante e pedicure.", price: 90, duration: 90, popular: true },

  // Massagens & Protocolos
  { id: "modeladora", cat: "massagens", name: "Massagem modeladora · avulsa", desc: "Manobras firmes, pensadas para modelar o contorno do corpo.", price: 130, duration: 60 },
  { id: "modeladora-6", cat: "massagens", name: "Modeladora · 6 sessões", desc: "Protocolo para resultado progressivo.", price: 702, duration: 60, sessions: 6, base: 130, popular: true },
  { id: "modeladora-10", cat: "massagens", name: "Modeladora · 10 sessões", desc: "O protocolo completo, com a maior economia.", price: 1040, duration: 60, sessions: 10, base: 130, popular: true },
  { id: "drenagem", cat: "massagens", name: "Drenagem linfática · avulsa", desc: "Movimentos leves e ritmados para aliviar o inchaço.", price: 110, duration: 60 },
  { id: "drenagem-6", cat: "massagens", name: "Drenagem · 6 sessões", desc: "Constância para sentir a diferença no corpo.", price: 594, duration: 60, sessions: 6, base: 110, popular: true },
  { id: "drenagem-10", cat: "massagens", name: "Drenagem · 10 sessões", desc: "O protocolo completo, com a maior economia.", price: 880, duration: 60, sessions: 10, base: 110, popular: true },

  // Depilação Feminina
  { id: "dep-buco", cat: "depilacao", name: "Buço", desc: "Rápida e cuidadosa.", price: 20, duration: 15 },
  { id: "dep-axilas", cat: "depilacao", name: "Axilas", desc: "Técnica que respeita a pele sensível.", price: 30, duration: 15 },
  { id: "dep-meia-perna", cat: "depilacao", name: "Meia perna", desc: "Do joelho para baixo.", price: 50, duration: 30 },
  { id: "dep-perna", cat: "depilacao", name: "Perna inteira", desc: "Pernas lisinhas por completo.", price: 70, duration: 45 },
  { id: "dep-virilha", cat: "depilacao", name: "Virilha simples", desc: "Contorno da virilha, com discrição.", price: 59, duration: 30 },
  { id: "dep-virilha-completa", cat: "depilacao", name: "Virilha completa / cavada", desc: "Atendimento discreto e sem foliculite.", price: 75, duration: 45 },
  { id: "combo-essencial", cat: "depilacao", name: "Combo Essencial", desc: "Axila, buço e meia perna.", price: 85, duration: 45, popular: true },
  { id: "combo-classic", cat: "depilacao", name: "Combo Classic", desc: "Virilha completa e axila.", price: 90, duration: 60, popular: true },
  { id: "combo-corporal", cat: "depilacao", name: "Combo Corporal", desc: "Perna inteira, virilha completa e axila.", price: 150, duration: 90, popular: true },

  // Estética Facial & Visagismo
  { id: "fac-buco", cat: "facial", name: "Buço", desc: "Acabamento delicado.", price: 20, duration: 15 },
  { id: "fac-queixo", cat: "facial", name: "Queixo", desc: "Pele limpa e uniforme.", price: 20, duration: 15 },
  { id: "fac-costeletas", cat: "facial", name: "Costeletas", desc: "Contorno do rosto alinhado.", price: 25, duration: 15 },
  { id: "fac-nariz", cat: "facial", name: "Nariz ou orelhas", desc: "Rápido e cuidadoso.", price: 15, duration: 15 },
  { id: "fac-testa", cat: "facial", name: "Testa", desc: "Remoção dos pelinhos da testa.", price: 20, duration: 15 },
  { id: "fac-completa", cat: "facial", name: "Face completa", desc: "Com design de sobrancelha incluso.", price: 65, duration: 45 },
  { id: "combo-express", cat: "facial", name: "Combo Express", desc: "Cuidado rápido para o dia a dia.", price: 35, duration: 30, popular: true },
  { id: "combo-visagismo", cat: "facial", name: "Combo Visagismo", desc: "Sobrancelha pensada para o formato do seu rosto.", price: 60, duration: 45, popular: true },
  { id: "combo-face-clean", cat: "facial", name: "Combo Face Clean", desc: "O rosto inteiro renovado num só horário.", price: 99, duration: 60, popular: true },

  // Top Bronze
  { id: "bronze-sessao", cat: "bronze", name: "Sessão de Top Bronze", desc: "Marquinha dourada e uniforme.", price: 100, duration: 60 },
  { id: "bronze-mensal", cat: "bronze", name: "Protocolo mensal", desc: "Bronze sempre em dia durante o mês.", price: 450, duration: 60, popular: true },
  { id: "bronze-trimestral", cat: "bronze", name: "Protocolo trimestral", desc: "Três meses de bronze com o melhor preço.", price: 950, duration: 60, popular: true },

  // Cuidados Capilares
  { id: "cap-raiz", cat: "capilar", name: "Retoque de raiz", desc: "Cor uniforme da raiz às pontas.", price: 40, duration: 60 },
  { id: "cap-raiz-secagem", cat: "capilar", name: "Retoque + secagem", desc: "Retoque com finalização na secagem.", price: 55, priceMax: 65, duration: 75 },
  { id: "cap-raiz-escova", cat: "capilar", name: "Retoque + lavagem + escova", desc: "Sai pronta, com escova modelada.", price: 90, priceMax: 130, duration: 105 },
  { id: "look-curto", cat: "capilar", name: "Combo Look Perfeito · curto", desc: "Cuidado completo para cabelos curtos.", price: 110, duration: 105, popular: true },
  { id: "look-longo", cat: "capilar", name: "Combo Look Perfeito · longo", desc: "Cuidado completo para cabelos longos.", price: 150, duration: 120, popular: true },

  // Maquiagem & Penteado
  { id: "make-express", cat: "make", name: "Make Express", desc: "Pele bonita e natural para o dia.", price: 90, duration: 45 },
  { id: "make-social", cat: "make", name: "Social Clássica", desc: "Maquiagem para eventos, com cílios.", price: 120, duration: 60 },
  { id: "make-glam", cat: "make", name: "Glam / Noite", desc: "Produção marcante para a noite.", price: 190, duration: 75 },
  { id: "combo-beleza", cat: "make", name: "Combo Beleza", desc: "Penteado e maquiagem no mesmo atendimento.", price: 220, duration: 120, popular: true },

  // Estética Masculina
  { id: "masc-orelhas", cat: "masculina", name: "Orelhas / nariz", desc: "Rápido e discreto.", price: 25, duration: 15 },
  { id: "masc-sobrancelha", cat: "masculina", name: "Sobrancelha masculina", desc: "Alinhada sem perder a naturalidade.", price: 30, duration: 15 },
  { id: "masc-axilas", cat: "masculina", name: "Axilas", desc: "Higiene e conforto.", price: 35, duration: 15 },
  { id: "masc-barba", cat: "masculina", name: "Design de barba", desc: "Contorno limpo e simétrico.", price: 45, duration: 30 },
  { id: "masc-peito", cat: "masculina", name: "Peito ou abdômen", desc: "Depilação de uma das áreas.", price: 45, duration: 30 },
  { id: "masc-peito-abdomen", cat: "masculina", name: "Peito + abdômen", desc: "As duas áreas no mesmo horário.", price: 65, duration: 45 },
  { id: "masc-costas", cat: "masculina", name: "Costas", desc: "Costas inteiras.", price: 60, duration: 45 },
  { id: "masc-pernas", cat: "masculina", name: "Pernas", desc: "Pernas inteiras.", price: 85, duration: 60 },
  { id: "masc-virilha", cat: "masculina", name: "Virilha / íntima", desc: "Total discrição e cuidado.", price: 90, duration: 60 },
];

export const serviceById = Object.fromEntries(services.map((s) => [s.id, s]));

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
export const money = (v) => brl.format(v).replace(/ /g, " ");

export const priceLabel = (s) => (s.priceMax ? `${money(s.price)}–${money(s.priceMax).replace("R$ ", "")}` : money(s.price));

/** Economia por sessão em pacotes (ex.: 6 sessões de modeladora). */
export function packageSaving(s) {
  if (!s.sessions || !s.base) return null;
  const perSession = s.price / s.sessions;
  const pct = Math.round((1 - perSession / s.base) * 100);
  return { perSession, pct, saved: s.base * s.sessions - s.price };
}

export function totals(ids) {
  const list = ids.map((id) => serviceById[id]).filter(Boolean);
  const min = list.reduce((a, s) => a + s.price, 0);
  const max = list.reduce((a, s) => a + (s.priceMax ?? s.price), 0);
  const duration = list.reduce((a, s) => a + s.duration, 0);
  return { list, min, max, duration };
}

export const totalLabel = ({ min, max }) => (max > min ? `${money(min)} a ${money(max)}` : money(min));
