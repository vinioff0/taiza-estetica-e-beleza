import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import {
  BarChart3, Ban, CalendarDays, Check, ChevronLeft, ChevronRight, ExternalLink, Inbox, LogOut, Plus, RotateCcw, Trash2, X,
} from "lucide-react";
import { Logo, WhatsIcon } from "../components/ui";
import { categories, services, serviceById, totals, totalLabel, money } from "../data/services";
import {
  agendaStore, addDays, formatLong, formatPhone, fromKey, getSlots, minToLabel, startOfToday, toKey, whatsappToClient,
  STATUS, OPEN_HOUR, CLOSE_HOUR, STEP_MIN, maskPhone,
} from "../lib/agenda";
import { auth, DEMO_ACCOUNT } from "../lib/auth";

const EASE = [0.16, 1, 0.3, 1];
const WEEK = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];

/* =================================================================== */

export default function Painel() {
  const [session, setSession] = useState(() => auth.session());
  return (
    <MotionConfig reducedMotion="user">
      {session ? <Dashboard onLogout={() => { auth.signOut(); setSession(null); }} /> : <Login onLogin={() => setSession(auth.session())} />}
    </MotionConfig>
  );
}

/* ---------- Login ---------- */

function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");

  const submit = async (e, demo = false) => {
    e?.preventDefault();
    setErr("");
    try {
      await auth.signIn(demo ? DEMO_ACCOUNT.email : email, demo ? DEMO_ACCOUNT.password : password);
      onLogin();
    } catch (ex) {
      setErr(ex.message);
    }
  };

  const field = "mt-2 block h-13 w-full rounded-2xl border border-line bg-cream px-4 py-3.5 text-[1rem] text-ink focus:border-rose-deep focus:bg-paper focus:outline-none";

  return (
    <main className="grid min-h-svh place-items-center bg-nude-soft px-5 py-12">
      <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EASE }} className="w-full max-w-sm rounded-[28px] border border-line bg-paper p-8 shadow-lift">
        <Logo />
        <h1 className="mt-8 text-[2.2rem]">Área da Taiza</h1>
        <p className="mt-1 text-[0.92rem] text-ink-soft">Acesso exclusivo para gerenciar a agenda.</p>
        <form onSubmit={submit} className="mt-7 space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="text-[0.88rem] font-medium text-ink">E-mail</label>
            <input id="email" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} className={field} />
          </div>
          <div>
            <label htmlFor="senha" className="text-[0.88rem] font-medium text-ink">Senha</label>
            <input id="senha" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} className={field} />
          </div>
          {err && <p role="alert" className="text-[0.88rem] text-rose-ink">{err}</p>}
          <button type="submit" className="btn btn-primary w-full">Entrar</button>
        </form>
        <div className="mt-6 border-t border-line pt-6">
          <button type="button" onClick={() => submit(null, true)} className="btn btn-ghost w-full">Entrar na demonstração</button>
          <p className="mt-3 text-center text-[0.78rem] text-ink-soft">Modo demonstração: os dados ficam só neste navegador.</p>
        </div>
      </motion.div>
    </main>
  );
}

/* ---------- Dados ---------- */

function useAgenda() {
  const [appts, setAppts] = useState([]);
  const [blocks, setBlocks] = useState([]);
  const load = useCallback(async () => {
    const [a, b] = await Promise.all([agendaStore.listAppointments(), agendaStore.listBlocks()]);
    setAppts(a);
    setBlocks(b);
  }, []);
  useEffect(() => {
    load();
    return agendaStore.subscribe(load);
  }, [load]);
  return { appts, blocks, reload: load };
}

/* ---------- Estrutura ---------- */

const TABS = [
  { id: "agenda", label: "Agenda", icon: CalendarDays },
  { id: "pedidos", label: "Pedidos", icon: Inbox },
  { id: "bloqueios", label: "Bloqueios", icon: Ban },
  { id: "resumo", label: "Resumo", icon: BarChart3 },
];

function Dashboard({ onLogout }) {
  const { appts, blocks } = useAgenda();
  const [tab, setTab] = useState("agenda");
  const [day, setDay] = useState(toKey(startOfToday()));
  const [sheet, setSheet] = useState(null); // {date, start} para novo agendamento
  const [toast, setToast] = useState(null);
  const pending = appts.filter((a) => a.status === "pendente" && a.date >= toKey(startOfToday()));
  const hasDemo = appts.some((a) => a.demo) || blocks.some((b) => b.demo);

  const notify = (msg) => {
    setToast(msg);
    clearTimeout(notify.t);
    notify.t = setTimeout(() => setToast(null), 2600);
  };

  const update = async (a, status) => {
    await agendaStore.updateAppointment(a.id, { status });
    notify({ confirmado: "Atendimento confirmado.", cancelado: "Atendimento cancelado. O horário voltou a ficar livre.", concluido: "Marcado como concluído.", pendente: "Voltou para pendente." }[status]);
  };

  const content = {
    agenda: <AgendaView appts={appts} blocks={blocks} day={day} setDay={setDay} onUpdate={update} onNew={(start) => setSheet({ date: day, start })} />,
    pedidos: <PedidosView pending={pending} onUpdate={update} onOpenDay={(d) => { setDay(d); setTab("agenda"); }} />,
    bloqueios: <BloqueiosView blocks={blocks} notify={notify} />,
    resumo: <ResumoView appts={appts} />,
  }[tab];

  return (
    <div className="min-h-svh bg-cream lg:grid lg:grid-cols-[260px_1fr]">
      {/* barra lateral (desktop) */}
      <aside className="sticky top-0 hidden h-svh flex-col border-r border-line bg-paper px-5 py-7 lg:flex">
        <Logo />
        <p className="mt-1 text-[0.78rem] text-ink-soft">Painel da Taiza</p>
        <nav className="mt-10 flex flex-col gap-1" aria-label="Painel">
          {TABS.map((t) => (
            <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[0.95rem] transition-colors ${tab === t.id ? "bg-nude-soft font-medium text-ink" : "text-ink-soft hover:bg-cream hover:text-ink"}`}>
              <t.icon className="h-[18px] w-[18px]" strokeWidth={1.6} /> {t.label}
              {t.id === "pedidos" && pending.length > 0 && <span className="tnum ml-auto grid h-5 min-w-5 place-items-center rounded-full bg-rose-deep px-1.5 text-[0.72rem] font-semibold text-white">{pending.length}</span>}
            </button>
          ))}
        </nav>
        <button type="button" onClick={() => setSheet({ date: day, start: null })} className="btn btn-primary mt-6 w-full whitespace-nowrap !px-4"><Plus className="h-4 w-4" /> Novo agendamento</button>
        <div className="mt-auto space-y-1 text-[0.9rem]">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-ink-soft hover:text-ink"><ExternalLink className="h-4 w-4" /> Ver site</a>
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-3 rounded-xl px-3.5 py-2.5 text-ink-soft hover:text-ink"><LogOut className="h-4 w-4" /> Sair</button>
        </div>
      </aside>

      <div className="min-w-0">
        {/* topo (celular) */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-line bg-cream/90 px-5 backdrop-blur-xl lg:hidden">
          <Logo />
          <div className="flex items-center gap-1">
            <a href="/" className="grid h-10 w-10 place-items-center rounded-full text-ink-soft" aria-label="Ver site"><ExternalLink className="h-[18px] w-[18px]" /></a>
            <button type="button" onClick={onLogout} className="grid h-10 w-10 place-items-center rounded-full text-ink-soft" aria-label="Sair"><LogOut className="h-[18px] w-[18px]" /></button>
          </div>
        </header>

        <main className="mx-auto max-w-4xl px-5 pb-32 pt-6 md:px-8 lg:pb-16 lg:pt-10">
          {hasDemo && <DemoBanner />}
          <AnimatePresence mode="wait">
            <motion.div key={tab} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease: EASE }}>
              {content}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* botão novo (celular) */}
      <button type="button" onClick={() => setSheet({ date: day, start: null })} aria-label="Novo agendamento" className="fixed bottom-[calc(5.2rem+env(safe-area-inset-bottom))] right-5 z-30 grid h-14 w-14 place-items-center rounded-full bg-rose-deep text-white shadow-lift lg:hidden">
        <Plus className="h-6 w-6" />
      </button>

      {/* abas (celular) */}
      <nav aria-label="Painel" className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-4 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)} aria-current={tab === t.id ? "page" : undefined}
            className={`relative flex flex-col items-center gap-1 py-2.5 text-[0.72rem] ${tab === t.id ? "text-rose-deep" : "text-ink-soft"}`}>
            <t.icon className="h-5 w-5" strokeWidth={tab === t.id ? 2 : 1.5} />
            {t.label}
            {t.id === "pedidos" && pending.length > 0 && <span className="tnum absolute right-[calc(50%-20px)] top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-rose-deep px-1 text-[0.62rem] font-semibold text-white">{pending.length}</span>}
          </button>
        ))}
      </nav>

      <Sheet open={!!sheet} onClose={() => setSheet(null)} title="Novo agendamento">
        {sheet && <NovoAgendamento initial={sheet} onDone={(a) => { setSheet(null); setDay(a.date); setTab("agenda"); notify("Agendamento criado."); }} />}
      </Sheet>

      <AnimatePresence>
        {toast && (
          <motion.div role="status" initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 16 }} className="fixed bottom-[calc(5.5rem+env(safe-area-inset-bottom))] left-1/2 z-50 -translate-x-1/2 rounded-full bg-ink px-5 py-3 text-[0.88rem] text-cream shadow-lift lg:bottom-8">
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DemoBanner() {
  const [confirm, setConfirm] = useState(false);
  return (
    <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-gold/50 bg-paper px-4 py-3 text-[0.86rem] text-ink-soft sm:flex-row sm:items-center sm:justify-between">
      <p><strong className="font-medium text-ink">Demonstração.</strong> Clientes de exemplo; os agendamentos feitos no site aparecem aqui.</p>
      <div className="flex shrink-0 gap-2">
        <button type="button" onClick={() => agendaStore.resetDemo()} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 hover:border-gold hover:text-ink"><RotateCcw className="h-3.5 w-3.5" /> Recriar</button>
        <button type="button" onClick={() => (confirm ? agendaStore.clearDemo() : setConfirm(true))} onBlur={() => setConfirm(false)} className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 hover:border-gold hover:text-ink">
          <Trash2 className="h-3.5 w-3.5" /> {confirm ? "Confirmar remoção" : "Apagar exemplos"}
        </button>
      </div>
    </div>
  );
}

/* ---------- Agenda ---------- */

function weekOf(dateKey) {
  const d = fromKey(dateKey);
  const monday = addDays(d, d.getDay() === 0 ? -6 : 1 - d.getDay());
  return Array.from({ length: 6 }, (_, i) => addDays(monday, i));
}

function AgendaView({ appts, blocks, day, setDay, onUpdate, onNew }) {
  const week = weekOf(day);
  const todayKey = toKey(startOfToday());
  const dayAppts = appts.filter((a) => a.date === day);
  const active = dayAppts.filter((a) => a.status !== "cancelado");
  const dayBlocks = blocks.filter((b) => b.date === day);
  const closed = dayBlocks.find((b) => b.allDay);
  const isSun = fromKey(day).getDay() === 0;

  // linha do tempo: atendimentos, bloqueios e janelas livres
  const items = useMemo(() => {
    const list = [
      ...dayAppts.map((a) => ({ kind: "appt", start: a.start, end: a.start + a.duration, a })),
      ...dayBlocks.filter((b) => !b.allDay).map((b) => ({ kind: "block", start: b.start, end: b.end, b })),
    ];
    if (!closed && !isSun) {
      const busy = new Set();
      for (const it of list) if (!(it.kind === "appt" && it.a.status === "cancelado")) for (let m = it.start; m < it.end; m += STEP_MIN) busy.add(m);
      const nowMin = day === todayKey ? new Date().getHours() * 60 + new Date().getMinutes() : day < todayKey ? 24 * 60 : 0;
      let gapStart = null;
      for (let m = OPEN_HOUR * 60; m <= CLOSE_HOUR * 60; m += STEP_MIN) {
        const free = m < CLOSE_HOUR * 60 && !busy.has(m) && m + STEP_MIN > nowMin;
        if (free && gapStart == null) gapStart = m;
        if (!free && gapStart != null) {
          list.push({ kind: "free", start: gapStart, end: m });
          gapStart = null;
        }
      }
    }
    return list.sort((x, y) => x.start - y.start || (x.kind === "appt" ? -1 : 1));
  }, [dayAppts, dayBlocks, closed, isSun, day, todayKey]);

  const revenue = active.reduce((s, a) => s + a.totalMin, 0);
  const countFor = (k) => appts.filter((a) => a.date === k && a.status !== "cancelado").length;

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[2.3rem] sm:text-[2.7rem]">{formatLong(fromKey(day))}</h1>
          <p className="tnum mt-1 text-[0.92rem] text-ink-soft">
            {closed ? `Fechado · ${closed.reason || "bloqueado"}` : isSun ? "Domingo · fechado" : `${active.length} ${active.length === 1 ? "atendimento" : "atendimentos"} · ${money(revenue)} previstos`}
          </p>
        </div>
        {day !== todayKey && (
          <button type="button" onClick={() => setDay(todayKey)} className="shrink-0 rounded-full border border-line px-4 py-2 text-[0.85rem] text-ink hover:border-gold">Hoje</button>
        )}
      </div>

      {/* semana */}
      <div className="mt-6 flex items-center gap-2">
        <button type="button" onClick={() => setDay(toKey(addDays(fromKey(day), -7)))} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-ink hover:border-gold" aria-label="Semana anterior"><ChevronLeft className="h-5 w-5" strokeWidth={1.6} /></button>
        <div className="grid flex-1 grid-cols-6 gap-1.5">
          {week.map((d) => {
            const k = toKey(d);
            const sel = k === day;
            const n = countFor(k);
            const off = blocks.some((b) => b.date === k && b.allDay);
            return (
              <button key={k} type="button" onClick={() => setDay(k)} aria-pressed={sel} aria-label={`${formatLong(d)}, ${off ? "fechado" : `${n} atendimentos`}`}
                className={`flex flex-col items-center rounded-2xl border py-2.5 transition-colors ${sel ? "border-ink bg-ink text-cream" : "border-line bg-paper text-ink hover:border-gold"}`}>
                <span className={`text-[0.68rem] uppercase tracking-wider ${sel ? "text-nude" : "text-ink-soft"}`}>{WEEK[d.getDay()]}</span>
                <span className={`tnum font-display text-[1.45rem] leading-tight ${k === todayKey && !sel ? "text-rose-deep" : ""}`}>{d.getDate()}</span>
                <span className={`tnum text-[0.66rem] ${sel ? "text-nude" : "text-ink-soft"}`}>{off ? "folga" : n ? `${n} atend.` : "livre"}</span>
              </button>
            );
          })}
        </div>
        <button type="button" onClick={() => setDay(toKey(addDays(fromKey(day), 7)))} className="grid h-10 w-10 shrink-0 place-items-center rounded-full border border-line text-ink hover:border-gold" aria-label="Próxima semana"><ChevronRight className="h-5 w-5" strokeWidth={1.6} /></button>
      </div>

      {/* linha do tempo */}
      <ol className="mt-7 space-y-2.5">
        {closed || isSun ? (
          <li className="rounded-2xl border border-dashed border-line bg-paper px-5 py-10 text-center text-ink-soft">
            {isSun ? "Domingo não tem atendimento." : `Dia bloqueado: ${closed.reason || "fechado"}. Para abrir, remova o bloqueio na aba Bloqueios.`}
          </li>
        ) : items.length === 0 ? (
          <li className="rounded-2xl border border-dashed border-line bg-paper px-5 py-10 text-center text-ink-soft">Nenhum horário disponível neste dia.</li>
        ) : (
          items.map((it) =>
            it.kind === "appt" ? (
              <ApptCard key={it.a.id} a={it.a} onUpdate={onUpdate} />
            ) : it.kind === "block" ? (
              <li key={it.b.id} className="flex items-center gap-4 rounded-2xl bg-nude-soft/60 px-4 py-3 text-[0.9rem] text-ink-soft">
                <span className="tnum w-24 shrink-0 text-ink">{minToLabel(it.start)}–{minToLabel(it.end)}</span>
                <Ban className="h-4 w-4" /> Bloqueado{it.b.reason ? ` · ${it.b.reason}` : ""}
              </li>
            ) : (
              <li key={"f" + it.start}>
                <button type="button" onClick={() => onNew(it.start)} className="group flex w-full items-center gap-4 rounded-2xl border border-dashed border-line px-4 py-3 text-left text-[0.9rem] text-ink-soft transition-colors hover:border-gold hover:bg-paper">
                  <span className="tnum w-24 shrink-0">{minToLabel(it.start)}–{minToLabel(it.end)}</span>
                  <span>Livre</span>
                  <span className="ml-auto flex items-center gap-1 text-rose-deep opacity-70 group-hover:opacity-100"><Plus className="h-4 w-4" /> Encaixar</span>
                </button>
              </li>
            )
          )
        )}
      </ol>
    </div>
  );
}

function StatusChip({ status }) {
  const cls = {
    pendente: "bg-gold/20 text-gold-deep",
    confirmado: "bg-[#e2efe5] text-[#2f6b45]",
    concluido: "bg-ink/[0.07] text-ink-soft",
    cancelado: "bg-ink/[0.05] text-ink-soft line-through",
  }[status];
  return <span className={`rounded-full px-2.5 py-0.5 text-[0.72rem] font-medium ${cls}`}>{STATUS[status].label}</span>;
}

function ApptCard({ a, onUpdate, showDate = false }) {
  const [askCancel, setAskCancel] = useState(false);
  const t = totals(a.services);
  const isPast = a.date < toKey(startOfToday());
  const faded = a.status === "cancelado";
  const wa = (kind) =>
    a.demo || !a.whatsapp ? (
      <span title={a.demo ? "Cliente de exemplo" : "Sem WhatsApp cadastrado"} className="inline-flex cursor-not-allowed items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.82rem] text-ink-soft/60"><WhatsIcon className="h-4 w-4" /> WhatsApp</span>
    ) : (
      <a href={whatsappToClient(a, kind)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-1.5 text-[0.82rem] text-ink hover:border-gold"><WhatsIcon className="h-4 w-4" /> {kind === "cancelar" ? "Avisar cancelamento" : "Avisar no WhatsApp"}</a>
    );

  return (
    <li className={`rounded-2xl border bg-paper p-4 shadow-[0_1px_0_var(--color-line)] transition-opacity sm:p-5 ${a.status === "pendente" ? "border-gold/60" : "border-line"} ${faded ? "opacity-60" : ""}`}>
      <div className="flex gap-4">
        <div className="w-24 shrink-0">
          {showDate && <p className="text-[0.78rem] text-ink-soft">{formatLong(fromKey(a.date)).split(",")[0].slice(0, 3)}, {fromKey(a.date).getDate()}/{fromKey(a.date).getMonth() + 1}</p>}
          <p className="tnum font-display text-[1.45rem] leading-none text-ink">{minToLabel(a.start)}</p>
          <p className="tnum mt-1 text-[0.78rem] text-ink-soft">até {minToLabel(a.start + a.duration)}</p>
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-medium text-ink">{a.name}</p>
            <StatusChip status={a.status} />
            {a.origin === "site" && <span className="text-[0.7rem] uppercase tracking-wider text-ink-soft">via site</span>}
          </div>
          <p className="mt-1 text-[0.9rem] text-ink-soft">{t.list.map((s) => s.name).join(" + ")}</p>
          <p className="tnum mt-1 text-[0.88rem] text-ink">
            {totalLabel(t)} <span className="text-ink-soft">· {formatPhone(a.whatsapp)}</span>
          </p>
        </div>
      </div>

      {a.status !== "cancelado" && a.status !== "concluido" && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
          {a.status === "pendente" && (
            <button type="button" onClick={() => onUpdate(a, "confirmado")} className="inline-flex items-center gap-1.5 rounded-full bg-rose-deep px-4 py-1.5 text-[0.84rem] font-medium text-white hover:bg-rose-ink"><Check className="h-4 w-4" /> Confirmar</button>
          )}
          {a.status === "confirmado" && (
            <button type="button" onClick={() => onUpdate(a, "concluido")} className="inline-flex items-center gap-1.5 rounded-full border border-ink/20 px-3.5 py-1.5 text-[0.84rem] text-ink hover:border-gold"><Check className="h-4 w-4" /> Concluir</button>
          )}
          {wa("confirmar")}
          <span className="ml-auto">
            {askCancel ? (
              <span className="inline-flex items-center gap-2 text-[0.84rem]">
                <span className="text-ink-soft">Cancelar?</span>
                <button type="button" onClick={() => onUpdate(a, "cancelado")} className="rounded-full bg-ink px-3 py-1.5 text-cream">Sim</button>
                <button type="button" onClick={() => setAskCancel(false)} className="rounded-full border border-line px-3 py-1.5 text-ink">Não</button>
              </span>
            ) : (
              <button type="button" onClick={() => setAskCancel(true)} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.84rem] text-ink-soft hover:text-rose-ink"><X className="h-4 w-4" /> Cancelar</button>
            )}
          </span>
        </div>
      )}
      {a.status === "cancelado" && !isPast && (
        <div className="mt-3 flex flex-wrap gap-2 border-t border-line pt-3">
          {wa("cancelar")}
          <button type="button" onClick={() => onUpdate(a, "pendente")} className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[0.82rem] text-ink-soft hover:text-ink"><RotateCcw className="h-3.5 w-3.5" /> Desfazer</button>
        </div>
      )}
    </li>
  );
}

/* ---------- Pedidos ---------- */

function PedidosView({ pending, onUpdate, onOpenDay }) {
  return (
    <div>
      <h1 className="text-[2.3rem] sm:text-[2.7rem]">Pedidos para confirmar</h1>
      <p className="mt-1 text-[0.92rem] text-ink-soft">Agendamentos feitos pelo site que ainda esperam sua confirmação.</p>
      {pending.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-line bg-paper px-5 py-12 text-center">
          <p className="font-display text-[1.5rem] text-ink">Tudo em dia.</p>
          <p className="mt-1 text-[0.9rem] text-ink-soft">Nenhum pedido esperando confirmação.</p>
        </div>
      ) : (
        <ol className="mt-7 space-y-2.5">
          {pending.map((a) => (
            <div key={a.id}>
              <button type="button" onClick={() => onOpenDay(a.date)} className="mb-1.5 ml-1 text-[0.8rem] text-ink-soft underline-offset-4 hover:text-ink hover:underline">{formatLong(fromKey(a.date))}</button>
              <ApptCard a={a} onUpdate={onUpdate} />
            </div>
          ))}
        </ol>
      )}
    </div>
  );
}

/* ---------- Bloqueios ---------- */

const HOURS = Array.from({ length: (CLOSE_HOUR - OPEN_HOUR) * 2 + 1 }, (_, i) => OPEN_HOUR * 60 + i * STEP_MIN);

function BloqueiosView({ blocks, notify }) {
  const today = toKey(startOfToday());
  const [date, setDate] = useState(today);
  const [allDay, setAllDay] = useState(true);
  const [start, setStart] = useState(12 * 60);
  const [end, setEnd] = useState(13 * 60);
  const [reason, setReason] = useState("");
  const [err, setErr] = useState("");
  const upcoming = blocks.filter((b) => b.date >= today);

  const save = async (e) => {
    e.preventDefault();
    if (!date || date < today) return setErr("Escolha uma data a partir de hoje.");
    if (!allDay && end <= start) return setErr("O horário final precisa ser depois do inicial.");
    setErr("");
    await agendaStore.createBlock({ date, allDay, ...(allDay ? {} : { start, end }), reason: reason.trim() });
    setReason("");
    notify("Bloqueio salvo. Esses horários não aparecem mais no site.");
  };

  const sel = "mt-2 block h-12 w-full rounded-2xl border border-line bg-paper px-4 text-ink focus:border-rose-deep focus:outline-none";

  return (
    <div>
      <h1 className="text-[2.3rem] sm:text-[2.7rem]">Bloqueios</h1>
      <p className="mt-1 text-[0.92rem] text-ink-soft">Folgas, feriados ou compromissos. Os horários bloqueados somem do agendamento do site.</p>

      <form onSubmit={save} className="mt-7 grid gap-4 rounded-[22px] border border-line bg-paper p-5 sm:grid-cols-2 sm:p-6" noValidate>
        <div>
          <label htmlFor="bl-data" className="text-[0.88rem] font-medium text-ink">Data</label>
          <input id="bl-data" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={sel} />
        </div>
        <div>
          <label htmlFor="bl-motivo" className="text-[0.88rem] font-medium text-ink">Motivo <span className="font-normal text-ink-soft">(opcional)</span></label>
          <input id="bl-motivo" value={reason} onChange={(e) => setReason(e.target.value)} placeholder="Ex.: folga, feriado, curso" className={sel} />
        </div>
        <fieldset className="sm:col-span-2">
          <legend className="text-[0.88rem] font-medium text-ink">Período</legend>
          <div className="mt-2 flex gap-2">
            {[[true, "Dia inteiro"], [false, "Só alguns horários"]].map(([v, l]) => (
              <button key={l} type="button" aria-pressed={allDay === v} onClick={() => setAllDay(v)} className={`rounded-full border px-4 py-2 text-[0.88rem] ${allDay === v ? "border-ink bg-ink text-cream" : "border-line text-ink-soft hover:border-gold"}`}>{l}</button>
            ))}
          </div>
        </fieldset>
        {!allDay && (
          <>
            <div>
              <label htmlFor="bl-ini" className="text-[0.88rem] font-medium text-ink">Das</label>
              <select id="bl-ini" value={start} onChange={(e) => setStart(Number(e.target.value))} className={sel}>
                {HOURS.slice(0, -1).map((m) => <option key={m} value={m}>{minToLabel(m)}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="bl-fim" className="text-[0.88rem] font-medium text-ink">Até</label>
              <select id="bl-fim" value={end} onChange={(e) => setEnd(Number(e.target.value))} className={sel}>
                {HOURS.slice(1).map((m) => <option key={m} value={m}>{minToLabel(m)}</option>)}
              </select>
            </div>
          </>
        )}
        {err && <p role="alert" className="text-[0.86rem] text-rose-ink sm:col-span-2">{err}</p>}
        <div className="sm:col-span-2">
          <button type="submit" className="btn btn-primary w-full sm:w-auto"><Ban className="h-4 w-4" /> Bloquear</button>
        </div>
      </form>

      <h2 className="mt-10 font-sans text-[1rem] font-semibold tracking-normal text-ink">Próximos bloqueios</h2>
      {upcoming.length === 0 ? (
        <p className="mt-3 text-[0.92rem] text-ink-soft">Nenhum bloqueio marcado.</p>
      ) : (
        <ul className="mt-3 divide-y divide-line rounded-2xl border border-line bg-paper">
          {upcoming.map((b) => (
            <li key={b.id} className="flex items-center gap-4 px-4 py-3.5">
              <div className="min-w-0 flex-1">
                <p className="text-ink">{formatLong(fromKey(b.date))}</p>
                <p className="tnum text-[0.86rem] text-ink-soft">{b.allDay ? "Dia inteiro" : `${minToLabel(b.start)}–${minToLabel(b.end)}`}{b.reason ? ` · ${b.reason}` : ""}</p>
              </div>
              <button type="button" onClick={async () => { await agendaStore.deleteBlock(b.id); notify("Bloqueio removido."); }} className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-nude-soft hover:text-ink" aria-label={`Remover bloqueio de ${formatLong(fromKey(b.date))}`}>
                <Trash2 className="h-4 w-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/* ---------- Resumo ---------- */

const monthFmt = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });

function ResumoView({ appts }) {
  const now = startOfToday();
  const [ref, setRef] = useState(new Date(now.getFullYear(), now.getMonth(), 1));
  const prefix = `${ref.getFullYear()}-${String(ref.getMonth() + 1).padStart(2, "0")}`;
  const month = appts.filter((a) => a.date.startsWith(prefix));
  const done = month.filter((a) => a.status === "concluido");
  const ahead = month.filter((a) => a.status === "confirmado" || a.status === "pendente");
  const canceled = month.filter((a) => a.status === "cancelado");
  const billed = done.reduce((s, a) => s + a.totalMin, 0);
  const forecast = ahead.reduce((s, a) => s + a.totalMin, 0);
  const valid = month.filter((a) => a.status !== "cancelado");
  const viaSite = valid.filter((a) => a.origin === "site").length;

  const top = useMemo(() => {
    const m = {};
    for (const a of valid) for (const id of a.services) m[id] = (m[id] || 0) + 1;
    return Object.entries(m).sort((x, y) => y[1] - x[1]).slice(0, 5);
  }, [valid]);
  const max = top[0]?.[1] || 1;

  const tiles = [
    { label: "Faturado", value: money(billed), note: `${done.length} atendimentos concluídos` },
    { label: "Previsto", value: money(forecast), note: `${ahead.length} ainda por vir` },
    { label: "Ticket médio", value: done.length ? money(Math.round(billed / done.length)) : "—", note: "por atendimento concluído" },
    { label: "Pelo site", value: valid.length ? `${Math.round((viaSite / valid.length) * 100)}%` : "—", note: `${viaSite} de ${valid.length} agendamentos` },
  ];

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[2.3rem] sm:text-[2.7rem]">Resumo do mês</h1>
          <p className="mt-1 text-[0.92rem] text-ink-soft">Valores estimados pela tabela de preços.</p>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setRef(new Date(ref.getFullYear(), ref.getMonth() - 1, 1))} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-gold" aria-label="Mês anterior"><ChevronLeft className="h-5 w-5" strokeWidth={1.6} /></button>
          <button type="button" onClick={() => setRef(new Date(ref.getFullYear(), ref.getMonth() + 1, 1))} className="grid h-10 w-10 place-items-center rounded-full border border-line hover:border-gold" aria-label="Próximo mês"><ChevronRight className="h-5 w-5" strokeWidth={1.6} /></button>
        </div>
      </div>
      <p className="mt-5 font-display text-[1.5rem] text-rose-deep">{monthFmt.format(ref).replace(/^./, (c) => c.toUpperCase())}</p>

      <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className="rounded-2xl border border-line bg-paper p-4 sm:p-5">
            <p className="text-[0.82rem] text-ink-soft">{t.label}</p>
            <p className="tnum mt-1 font-display text-[1.9rem] leading-tight text-ink">{t.value}</p>
            <p className="tnum mt-1 text-[0.76rem] text-ink-soft">{t.note}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 grid gap-3 lg:grid-cols-2">
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-sans text-[0.98rem] font-semibold tracking-normal text-ink">Serviços mais feitos</h2>
          {top.length === 0 ? (
            <p className="mt-3 text-[0.9rem] text-ink-soft">Sem atendimentos neste mês.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {top.map(([id, n]) => (
                <li key={id}>
                  <div className="flex justify-between text-[0.88rem]"><span className="text-ink">{serviceById[id]?.name}</span><span className="tnum text-ink-soft">{n}</span></div>
                  <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-nude-soft">
                    <motion.div className="h-full origin-left rounded-full bg-rose" initial={{ scaleX: 0 }} animate={{ scaleX: n / max }} transition={{ duration: 0.8, ease: EASE }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="rounded-2xl border border-line bg-paper p-5">
          <h2 className="font-sans text-[0.98rem] font-semibold tracking-normal text-ink">Cancelamentos</h2>
          <p className="tnum mt-3 font-display text-[2.2rem] leading-none text-ink">{canceled.length}</p>
          <p className="tnum mt-1 text-[0.86rem] text-ink-soft">{month.length ? `${Math.round((canceled.length / month.length) * 100)}% dos agendamentos do mês` : "Nenhum agendamento no mês"}</p>
        </div>
      </div>
    </div>
  );
}

/* ---------- Novo agendamento (manual) ---------- */

function NovoAgendamento({ initial, onDone }) {
  const today = toKey(startOfToday());
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [selected, setSelected] = useState([]);
  const [cat, setCat] = useState("unhas");
  const [date, setDate] = useState(initial.date >= today ? initial.date : today);
  const [start, setStart] = useState(initial.start);
  const [slots, setSlots] = useState([]);
  const [err, setErr] = useState("");
  const t = totals(selected);

  useEffect(() => {
    if (!date) return;
    getSlots(date, Math.max(t.duration, 30)).then((s) => {
      setSlots(s);
      if (start != null && !s.some((x) => x.start === start && x.available)) setStart(null);
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, t.duration]);

  const save = async (e) => {
    e.preventDefault();
    const digits = phone.replace(/\D/g, "");
    if (name.trim().length < 2) return setErr("Escreva o nome da cliente.");
    if (!selected.length) return setErr("Escolha pelo menos um serviço.");
    if (start == null) return setErr("Escolha um horário livre.");
    if (digits && digits.length < 10) return setErr("Confira o WhatsApp (com DDD).");
    const a = await agendaStore.createAppointment({ date, start, duration: t.duration, services: selected, totalMin: t.min, totalMax: t.max, name: name.trim(), whatsapp: digits, status: "confirmado", origin: "manual" });
    onDone(a);
  };

  const field = "mt-2 block h-12 w-full rounded-2xl border border-line bg-cream px-4 text-ink focus:border-rose-deep focus:bg-paper focus:outline-none";

  return (
    <form onSubmit={save} className="space-y-5" noValidate>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="n-nome" className="text-[0.88rem] font-medium text-ink">Cliente</label>
          <input id="n-nome" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nome" className={field} />
        </div>
        <div>
          <label htmlFor="n-whats" className="text-[0.88rem] font-medium text-ink">WhatsApp <span className="font-normal text-ink-soft">(opcional)</span></label>
          <input id="n-whats" type="tel" inputMode="numeric" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} placeholder="(48) 99999-9999" className={`tnum ${field}`} />
        </div>
      </div>

      <div>
        <p className="text-[0.88rem] font-medium text-ink">Serviços</p>
        <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-1">
          {categories.map((c) => (
            <button key={c.id} type="button" aria-pressed={cat === c.id} onClick={() => setCat(c.id)} className={`shrink-0 rounded-full border px-3 py-1.5 text-[0.8rem] ${cat === c.id ? "border-ink bg-ink text-cream" : "border-line text-ink-soft"}`}>{c.short}</button>
          ))}
        </div>
        <div className="mt-2 max-h-48 overflow-y-auto rounded-2xl border border-line">
          {services.filter((s) => s.cat === cat).map((s) => {
            const on = selected.includes(s.id);
            return (
              <label key={s.id} className={`flex cursor-pointer items-center gap-3 border-b border-line px-3.5 py-2.5 text-[0.9rem] last:border-0 ${on ? "bg-nude-soft" : ""}`}>
                <input type="checkbox" checked={on} onChange={() => setSelected((x) => (on ? x.filter((i) => i !== s.id) : [...x, s.id]))} className="h-4 w-4 accent-[var(--color-rose-deep)]" />
                <span className="flex-1 text-ink">{s.name}</span>
                <span className="tnum text-ink-soft">{money(s.price)}</span>
              </label>
            );
          })}
        </div>
        {selected.length > 0 && <p className="tnum mt-2 text-[0.86rem] text-ink-soft">{t.list.map((s) => s.name).join(" + ")} · <span className="text-ink">{totalLabel(t)}</span></p>}
      </div>

      <div>
        <label htmlFor="n-data" className="text-[0.88rem] font-medium text-ink">Data</label>
        <input id="n-data" type="date" min={today} value={date} onChange={(e) => setDate(e.target.value)} className={field} />
      </div>
      <div>
        <p className="text-[0.88rem] font-medium text-ink">Horário</p>
        {slots.length === 0 ? (
          <p className="mt-2 text-[0.88rem] text-ink-soft">Sem horários neste dia.</p>
        ) : (
          <div className="mt-2 grid grid-cols-4 gap-1.5 sm:grid-cols-6">
            {slots.map((s) => (
              <button key={s.start} type="button" disabled={!s.available} aria-pressed={start === s.start} onClick={() => setStart(s.start)}
                className={`tnum h-11 rounded-xl border text-[0.88rem] ${start === s.start ? "border-rose-deep bg-rose-deep text-white" : s.available ? "border-line text-ink hover:border-gold" : "border-transparent bg-cream text-ink-soft/40 line-through"}`}>
                {s.label}
              </button>
            ))}
          </div>
        )}
      </div>

      {err && <p role="alert" className="text-[0.88rem] text-rose-ink">{err}</p>}
      <button type="submit" className="btn btn-primary w-full">Salvar agendamento</button>
    </form>
  );
}

/* ---------- Folha (modal) ---------- */

function Sheet({ open, onClose, title, children }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement;
    document.body.style.overflow = "hidden";
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    setTimeout(() => ref.current?.querySelector("input,button")?.focus(), 50);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-50 flex items-end justify-center sm:items-center" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <button type="button" aria-label="Fechar" onClick={onClose} className="absolute inset-0 bg-ink/40 backdrop-blur-[2px]" />
          <motion.div
            ref={ref}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ y: 40, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 40, opacity: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="relative max-h-[92svh] w-full overflow-y-auto rounded-t-[28px] bg-paper px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-5 shadow-lift sm:max-w-xl sm:rounded-[28px] sm:p-7"
          >
            <div className="mb-5 flex items-center justify-between">
              <h2 className="text-[1.9rem]">{title}</h2>
              <button type="button" onClick={onClose} aria-label="Fechar" className="grid h-10 w-10 place-items-center rounded-full text-ink-soft hover:bg-nude-soft hover:text-ink"><X className="h-5 w-5" /></button>
            </div>
            {children}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
