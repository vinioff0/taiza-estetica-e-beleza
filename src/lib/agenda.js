/**
 * Agenda — regras de horário + camada de dados (compartilhada pelo site, pela página
 * /agendar e pelo painel /painel).
 *
 * DEMO: tudo fica no navegador (localStorage). Na primeira visita são criados
 * atendimentos de EXEMPLO (marcados com demo: true) para a agenda parecer real.
 *
 * Para ligar no Supabase, troque `agendaStore` pelo adaptador de `./supabaseAdapter.js`
 * (mesma interface). O resto do site e o painel não precisam mudar.
 */

import { services, totals } from "../data/services";

export const OPEN_HOUR = 9; // abre às 9h
export const CLOSE_HOUR = 18; // fecha às 18h
export const STEP_MIN = 30; // grade de horários a cada 30 min
export const MAX_DAYS_AHEAD = 60;

export const STATUS = {
  pendente: { label: "Pendente", tone: "gold" },
  confirmado: { label: "Confirmado", tone: "green" },
  concluido: { label: "Concluído", tone: "ink" },
  cancelado: { label: "Cancelado", tone: "muted" },
};

const K_APPTS = "taiza:agendamentos";
const K_BLOCKS = "taiza:bloqueios";
const K_SEED = "taiza:exemplos-v2";
const EVT = "taiza:agenda";

/* ---------- datas ---------- */

export const toKey = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const fromKey = (key) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};

export const startOfToday = () => {
  const t = new Date();
  t.setHours(0, 0, 0, 0);
  return t;
};

export const addDays = (d, n) => {
  const x = new Date(d);
  x.setDate(x.getDate() + n);
  return x;
};

export const isSunday = (d) => d.getDay() === 0;

export function isBookableDay(d) {
  const today = startOfToday();
  return !isSunday(d) && d >= today && d <= addDays(today, MAX_DAYS_AHEAD);
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const weekday = new Intl.DateTimeFormat("pt-BR", { weekday: "long" });
const dayMonth = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit" });
const longDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" });

export const formatShort = (d) => `${dayMonth.format(d)} (${weekday.format(d)})`;
export const formatLong = (d) => cap(`${weekday.format(d)}, ${longDate.format(d)}`);
export const formatDayMonth = (d) => dayMonth.format(d);

export const minToLabel = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;

export const formatPhone = (digits = "") => {
  const d = digits.replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
};

export const maskPhone = (v) => {
  const d = v.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
};

/* ---------- armazenamento local (troque pelo Supabase) ---------- */

const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || "[]");
  } catch {
    return [];
  }
};
const write = (k, v) => {
  localStorage.setItem(k, JSON.stringify(v));
  window.dispatchEvent(new Event(EVT));
};
const uid = () => crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(16).slice(2)}`;

export const agendaStore = {
  async listAppointments({ from, to } = {}) {
    ensureSeed();
    return read(K_APPTS)
      .filter((a) => (!from || a.date >= from) && (!to || a.date <= to))
      .sort((a, b) => (a.date === b.date ? a.start - b.start : a.date < b.date ? -1 : 1));
  },
  async createAppointment(appt) {
    ensureSeed();
    const record = { id: uid(), status: "pendente", origin: "site", createdAt: new Date().toISOString(), ...appt };
    write(K_APPTS, [...read(K_APPTS), record]);
    return record;
  },
  async updateAppointment(id, patch) {
    write(
      K_APPTS,
      read(K_APPTS).map((a) => (a.id === id ? { ...a, ...patch, updatedAt: new Date().toISOString() } : a))
    );
  },
  async listBlocks({ from } = {}) {
    ensureSeed();
    return read(K_BLOCKS)
      .filter((b) => !from || b.date >= from)
      .sort((a, b) => (a.date === b.date ? (a.start ?? 0) - (b.start ?? 0) : a.date < b.date ? -1 : 1));
  },
  async createBlock(block) {
    const rec = { id: uid(), ...block };
    write(K_BLOCKS, [...read(K_BLOCKS), rec]);
    return rec;
  },
  async deleteBlock(id) {
    write(K_BLOCKS, read(K_BLOCKS).filter((b) => b.id !== id));
  },
  /** Remove os atendimentos e bloqueios de exemplo (mantém os reais). */
  async clearDemo() {
    write(K_APPTS, read(K_APPTS).filter((a) => !a.demo));
    write(K_BLOCKS, read(K_BLOCKS).filter((b) => !b.demo));
    localStorage.setItem(K_SEED, JSON.stringify({ cleared: true }));
  },
  /** Recria os exemplos (útil para apresentar a demonstração). */
  async resetDemo() {
    localStorage.removeItem(K_SEED);
    write(K_APPTS, read(K_APPTS).filter((a) => !a.demo));
    write(K_BLOCKS, read(K_BLOCKS).filter((b) => !b.demo));
    ensureSeed();
    window.dispatchEvent(new Event(EVT));
  },
  /** Avisa quando a agenda muda (nesta aba ou em outra aba do mesmo navegador). */
  subscribe(cb) {
    const onStorage = (e) => (!e.key || e.key.startsWith("taiza:")) && cb();
    window.addEventListener(EVT, cb);
    window.addEventListener("storage", onStorage);
    return () => {
      window.removeEventListener(EVT, cb);
      window.removeEventListener("storage", onStorage);
    };
  },
};

/* ---------- regras de horário ---------- */

/** Blocos de 30 min ocupados no dia (atendimentos não cancelados + bloqueios). */
export async function getBusyBlocks(dateKey, store = agendaStore) {
  const [appts, blocks] = await Promise.all([store.listAppointments({ from: dateKey, to: dateKey }), store.listBlocks()]);
  const busy = new Set();
  for (const a of appts) {
    if (a.status === "cancelado") continue;
    for (let m = a.start; m < a.start + a.duration; m += STEP_MIN) busy.add(m);
  }
  for (const b of blocks) {
    if (b.date !== dateKey) continue;
    const s = b.allDay ? OPEN_HOUR * 60 : b.start;
    const e = b.allDay ? CLOSE_HOUR * 60 : b.end;
    for (let m = s; m < e; m += STEP_MIN) busy.add(m);
  }
  return busy;
}

/** Dias inteiros bloqueados (folga, feriado…). */
export async function getClosedDays(store = agendaStore) {
  const blocks = await store.listBlocks({ from: toKey(startOfToday()) });
  return new Set(blocks.filter((b) => b.allDay).map((b) => b.date));
}

/**
 * Horários do dia para um atendimento de `duration` minutos.
 * Cada item: { start, label, available }.
 */
export async function getSlots(dateKey, duration, store = agendaStore) {
  const busy = await getBusyBlocks(dateKey, store);
  const need = Math.max(STEP_MIN, Math.ceil(duration / STEP_MIN) * STEP_MIN);
  const now = new Date();
  const isToday = dateKey === toKey(now);
  const nowMin = now.getHours() * 60 + now.getMinutes() + 30; // antecedência mínima de 30 min

  const slots = [];
  for (let start = OPEN_HOUR * 60; start + need <= CLOSE_HOUR * 60; start += STEP_MIN) {
    if (isToday && start < nowMin) continue; // horário que já passou nem aparece
    let free = true;
    for (let m = start; free && m < start + need; m += STEP_MIN) if (busy.has(m)) free = false;
    slots.push({ start, label: minToLabel(start), available: free });
  }
  return slots;
}

/** Próximo horário livre (bilhete do topo do site). */
export async function nextFreeSlot(duration = 60) {
  const closed = await getClosedDays();
  let d = startOfToday();
  for (let i = 0; i < 21; i++, d = addDays(d, 1)) {
    const key = toKey(d);
    if (isSunday(d) || closed.has(key)) continue;
    const slot = (await getSlots(key, duration)).find((s) => s.available);
    if (slot) return { date: new Date(d), dateKey: key, ...slot };
  }
  return null;
}

/* ---------- WhatsApp ---------- */

export function whatsappLink({ services: names, date, time, name }) {
  const msg = `Olá Taiza! Gostaria de confirmar meu agendamento: ${names} no dia ${date} às ${time}. Nome: ${name}`;
  return `https://wa.me/5548999260613?text=${encodeURIComponent(msg)}`;
}

/** Link para a Taiza falar com a cliente (usado no painel). */
export function whatsappToClient(appt, kind = "confirmar") {
  const first = appt.name.split(" ")[0];
  const names = appt.services.map((id) => services.find((s) => s.id === id)?.name).filter(Boolean).join(", ");
  const when = `${formatShort(fromKey(appt.date))} às ${minToLabel(appt.start)}`;
  const msg =
    kind === "cancelar"
      ? `Olá ${first}! Aqui é a Taiza. Infelizmente precisei cancelar seu horário de ${when} (${names}). Posso te ajudar a remarcar?`
      : `Olá ${first}! Aqui é a Taiza. Seu horário está confirmado: ${names} em ${when}. Te espero! R. Nossa Sra. do Rosário, 1080 – Jardim Atlântico.`;
  return `https://wa.me/55${appt.whatsapp}?text=${encodeURIComponent(msg)}`;
}

/* ---------- dados de exemplo (só na demonstração) ---------- */

const SAMPLE_NAMES = [
  "Mariana Souza", "Camila Ribeiro", "Patrícia Lima", "Fernanda Alves", "Juliana Costa", "Beatriz Martins",
  "Aline Rocha", "Renata Dias", "Larissa Gomes", "Vanessa Pires", "Carla Mendes", "Gabriela Nunes",
  "Débora Freitas", "Tatiane Moura", "Rafael Torres", "Bruno Castro",
];
const SAMPLE_SERVICES = [
  ["pe-mao"], ["mao"], ["gel-mao"], ["gel-pe-mao"], ["spa-completo"], ["combo-classic"], ["combo-essencial"],
  ["dep-virilha-completa", "dep-axilas"], ["combo-visagismo"], ["drenagem"], ["modeladora-6"], ["manutencao"],
  ["make-social"], ["cap-raiz-secagem"], ["bronze-sessao"], ["pe", "combo-express"], ["masc-barba"],
];

function seeded(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return () => {
    h += 0x6d2b79f5;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function ensureSeed() {
  if (typeof localStorage === "undefined" || localStorage.getItem(K_SEED)) return;
  const today = startOfToday();
  const appts = [];
  const blocks = [];
  const rand = seeded("taiza-demo-" + toKey(today));
  const pick = (arr) => arr[Math.floor(rand() * arr.length)];

  for (let off = -24; off <= 16; off++) {
    const d = addDays(today, off);
    if (isSunday(d)) continue;
    const key = toKey(d);
    if (off === 9) {
      blocks.push({ id: uid(), date: key, allDay: true, reason: "Folga", demo: true });
      continue;
    }
    if (off === 2) blocks.push({ id: uid(), date: key, allDay: false, start: 12 * 60, end: 13 * 60 + 30, reason: "Almoço / compromisso", demo: true });

    const taken = new Set(off === 2 ? [720, 750, 780] : []);
    // passado: dias movimentados; futuro: agenda com bastante espaço livre
    const count = off < 0 ? 3 + Math.floor(rand() * 3) : 1 + Math.floor(rand() * 3);
    for (let i = 0; i < count; i++) {
      const svc = pick(SAMPLE_SERVICES);
      const t = totals(svc);
      const need = Math.ceil(t.duration / STEP_MIN);
      // tenta achar um encaixe livre
      for (let tries = 0; tries < 12; tries++) {
        const block = Math.floor(rand() * ((CLOSE_HOUR - OPEN_HOUR) * 2 - need + 1));
        const start = OPEN_HOUR * 60 + block * STEP_MIN;
        let ok = true;
        for (let m = start; m < start + need * STEP_MIN; m += STEP_MIN) if (taken.has(m)) ok = false;
        if (!ok) continue;
        for (let m = start; m < start + need * STEP_MIN; m += STEP_MIN) taken.add(m);
        const r = rand();
        const status = off < 0 ? (r < 0.9 ? "concluido" : "cancelado") : off <= 3 && r < 0.35 ? "pendente" : r < 0.06 ? "cancelado" : "confirmado";
        appts.push({
          id: uid(),
          date: key,
          start,
          duration: t.duration,
          services: svc,
          totalMin: t.min,
          totalMax: t.max,
          name: pick(SAMPLE_NAMES),
          whatsapp: "4890000" + String(1000 + Math.floor(rand() * 8999)),
          status,
          origin: rand() < 0.7 ? "site" : "manual",
          demo: true,
          createdAt: addDays(d, -3).toISOString(),
        });
        break;
      }
    }
  }
  localStorage.setItem(K_APPTS, JSON.stringify([...read(K_APPTS).filter((a) => !a.demo), ...appts]));
  localStorage.setItem(K_BLOCKS, JSON.stringify([...read(K_BLOCKS).filter((b) => !b.demo), ...blocks]));
  localStorage.setItem(K_SEED, JSON.stringify({ createdAt: new Date().toISOString() }));
}

