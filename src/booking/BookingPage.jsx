import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, CalendarDays, Clock3, X } from "lucide-react";
import { Brush, Logo, WhatsIcon } from "../components/ui";
import { categories, services, serviceById, priceLabel, totals, totalLabel } from "../data/services";
import {
  agendaStore,
  formatLong,
  formatShort,
  fromKey,
  getClosedDays,
  getSlots,
  isBookableDay,
  isSunday,
  minToLabel,
  startOfToday,
  toKey,
  whatsappLink,
  addDays,
  maskPhone,
  MAX_DAYS_AHEAD,
} from "../lib/agenda";
import { cart } from "../lib/cart";
import { LINKS } from "../lib/site";

const EASE = [0.16, 1, 0.3, 1];
const STEPS = ["Serviços", "Data", "Horário", "Seus dados", "Confirmação"];

/* ---------- estado do agendamento (lê a URL e o que foi escolhido no site) ---------- */

function useBooking() {
  const params = useMemo(() => new URLSearchParams(window.location.search), []);
  const fromUrl = (params.get("servico") || "").split(",").filter((id) => serviceById[id]);
  const initialSelected = [...new Set([...cart.get().filter((id) => serviceById[id]), ...fromUrl])];
  const urlDate = params.get("data");
  const validDate = urlDate && /^\d{4}-\d{2}-\d{2}$/.test(urlDate) && isBookableDay(fromKey(urlDate)) ? urlDate : null;
  const urlHour = params.get("hora") != null ? Number(params.get("hora")) : null;

  const [step, setStep] = useState(0);
  const [selected, setSelected] = useState(initialSelected);
  const [dateKey, setDateKeyRaw] = useState(validDate);
  const [start, setStart] = useState(null);
  const [preferredStart] = useState(Number.isFinite(urlHour) ? urlHour : null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [record, setRecord] = useState(null);

  useEffect(() => cart.set(selected), [selected]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const setDateKey = (k) => {
    if (k !== dateKey) setStart(null);
    setDateKeyRaw(k);
  };
  const reset = () => {
    setSelected([]);
    setDateKeyRaw(null);
    setStart(null);
    setRecord(null);
    cart.clear();
  };
  return { step, setStep, selected, toggle, dateKey, setDateKey, start, setStart, preferredStart, name, setName, phone, setPhone, record, setRecord, reset };
}

/* ---------- página ---------- */

export default function BookingPage() {
  const bk = useBooking();
  const { step, setStep, selected, dateKey, start } = bk;
  const [dir, setDir] = useState(1);
  const headingRef = useRef(null);
  const first = useRef(true);
  const t = totals(selected);

  // cada etapa vira uma entrada no histórico: o "voltar" do celular volta uma etapa
  useEffect(() => {
    window.history.replaceState({ step: 0 }, "");
    const onPop = (e) => {
      const s = e.state?.step ?? 0;
      setDir(-1);
      setStep((cur) => (cur === 4 ? 4 : Math.min(s, cur)));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, [setStep]);

  const go = (n) => {
    setDir(n > step ? 1 : -1);
    if (n > step) window.history.pushState({ step: n }, "");
    setStep(n);
  };
  const back = () => (step > 0 && step < 4 ? window.history.back() : (window.location.href = "/"));

  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo({ top: 0 });
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const canNext = [selected.length > 0, !!dateKey, start != null, true, false][step];

  const action =
    step < 3 ? (
      <button type="button" disabled={!canNext} onClick={() => go(step + 1)} className="btn btn-primary w-full !px-6 sm:w-auto lg:w-full">
        Continuar <ArrowRight className="h-4 w-4" />
      </button>
    ) : step === 3 ? (
      <button type="submit" form="form-dados" className="btn btn-primary w-full !px-6 sm:w-auto lg:w-full">
        Reservar horário <ArrowRight className="h-4 w-4" />
      </button>
    ) : null;

  return (
    <MotionConfig reducedMotion="user">
      <header className="sticky top-0 z-40 border-b border-line bg-cream/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 md:px-8">
          <button type="button" onClick={back} className="flex items-center gap-2 rounded-full py-2 pr-3 text-[0.9rem] text-ink-soft hover:text-ink" aria-label={step > 0 && step < 4 ? "Voltar uma etapa" : "Voltar ao site"}>
            <ArrowLeft className="h-5 w-5" strokeWidth={1.6} />
            <span className="hidden sm:inline">{step > 0 && step < 4 ? "Voltar" : "Voltar ao site"}</span>
          </button>
          <a href="/" aria-label="Taiza Estética & Beleza — página inicial" className="absolute left-1/2 -translate-x-1/2">
            <Logo />
          </a>
          <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="grid h-10 w-10 place-items-center rounded-full border border-line text-ink hover:border-gold" aria-label="Dúvidas? Chamar no WhatsApp">
            <WhatsIcon className="h-[18px] w-[18px]" />
          </a>
        </div>
        <Progress step={step} />
      </header>

      <main className="mx-auto grid max-w-6xl grid-cols-1 gap-10 px-5 pb-36 pt-8 md:px-8 lg:grid-cols-12 lg:pb-20 lg:pt-12">
        <div className="min-w-0 lg:col-span-7">
          <AnimatePresence mode="wait" custom={dir} initial={false}>
            <motion.div
              key={step}
              custom={dir}
              variants={{
                enter: (d) => ({ opacity: 0, x: d * 28 }),
                center: { opacity: 1, x: 0 },
                exit: (d) => ({ opacity: 0, x: d * -28 }),
              }}
              initial="enter"
              animate="center"
              exit="exit"
              transition={{ duration: 0.4, ease: EASE }}
            >
              {step === 0 && <StepServicos bk={bk} headingRef={headingRef} />}
              {step === 1 && <StepData bk={bk} headingRef={headingRef} />}
              {step === 2 && <StepHorario bk={bk} headingRef={headingRef} onPickOtherDay={() => go(1)} />}
              {step === 3 && <StepDados bk={bk} headingRef={headingRef} onDone={() => go(4)} />}
              {step === 4 && <Confirmacao bk={bk} headingRef={headingRef} onRestart={() => { bk.reset(); setDir(-1); window.history.replaceState({ step: 0 }, ""); setStep(0); }} />}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* Resumo (desktop) */}
        {step < 4 && (
          <aside className="hidden lg:col-span-5 lg:block">
            <div className="sticky top-32 rounded-[26px] border border-line bg-paper p-7 shadow-soft">
              <p className="font-display text-[1.6rem] text-ink">Seu agendamento</p>
              {selected.length === 0 ? (
                <p className="mt-3 text-[0.92rem] text-ink-soft">Escolha um ou mais serviços para começar.</p>
              ) : (
                <ul className="mt-4 space-y-2 text-[0.93rem]" aria-live="polite">
                  {t.list.map((s) => (
                    <li key={s.id} className="group flex items-center justify-between gap-3">
                      <span className="text-ink">{s.name}</span>
                      <span className="flex items-center gap-2">
                        <span className="tnum text-ink-soft">{priceLabel(s)}</span>
                        {step === 0 && (
                          <button type="button" onClick={() => bk.toggle(s.id)} aria-label={`Remover ${s.name}`} className="grid h-6 w-6 place-items-center rounded-full text-ink-soft hover:bg-nude-soft hover:text-ink">
                            <X className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
              <dl className="mt-5 space-y-2 border-t border-line pt-4 text-[0.92rem]">
                <div className="flex justify-between gap-3">
                  <dt className="flex items-center gap-2 text-ink-soft"><CalendarDays className="h-4 w-4" /> Data</dt>
                  <dd className="text-right text-ink">{dateKey ? formatLong(fromKey(dateKey)) : "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="flex items-center gap-2 text-ink-soft"><Clock3 className="h-4 w-4" /> Horário</dt>
                  <dd className="tnum text-ink">{start != null ? minToLabel(start) : "—"}</dd>
                </div>
              </dl>
              <p className="mt-4 flex items-baseline justify-between border-t border-line pt-4">
                <span className="font-medium text-ink">Total</span>
                <span className="tnum font-display text-[1.8rem] leading-none text-rose-deep">{selected.length ? totalLabel(t) : "R$ 0"}</span>
              </p>
              <div className="mt-6">{action}</div>
              <p className="mt-4 text-center text-[0.78rem] text-ink-soft">Atendimento de segunda a sábado, das 9h às 18h.</p>
            </div>
          </aside>
        )}
      </main>

      {/* Barra fixa (celular e tablet) */}
      {step < 4 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-paper/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden">
          <div className="mx-auto flex max-w-3xl items-center gap-4 px-5 py-3.5">
            <div className="min-w-0 flex-1" aria-live="polite">
              <p className="text-[0.72rem] uppercase tracking-[0.12em] text-ink-soft">
                {selected.length === 0 ? "Nenhum serviço" : `${selected.length} ${selected.length > 1 ? "serviços" : "serviço"}`}
                {dateKey && start != null ? ` · ${formatShort(fromKey(dateKey)).split(" ")[0]} ${minToLabel(start)}` : ""}
              </p>
              <p className="tnum truncate font-display text-[1.45rem] leading-tight text-ink">{selected.length ? totalLabel(t) : "R$ 0"}</p>
            </div>
            <div className="shrink-0">{action}</div>
          </div>
        </div>
      )}
    </MotionConfig>
  );
}

/* ---------- peças ---------- */

function Progress({ step }) {
  return (
    <div className="mx-auto max-w-6xl px-5 pb-3 md:px-8">
      <div className="flex items-center justify-between gap-4 text-[0.8rem]">
        <p className="text-ink-soft">
          Etapa <span className="tnum font-semibold text-ink">{Math.min(step + 1, 5)}</span> de 5 · <span className="text-ink">{STEPS[step]}</span>
        </p>
        <ol className="hidden gap-5 md:flex" aria-label="Etapas">
          {STEPS.map((s, i) => (
            <li key={s} aria-current={i === step ? "step" : undefined} className={`flex items-center gap-1 ${i === step ? "font-medium text-ink" : i < step ? "text-rose-deep" : "text-ink-soft/70"}`}>
              {i < step && <Check className="h-3.5 w-3.5" />} {s}
            </li>
          ))}
        </ol>
      </div>
      <div className="mt-2 h-[3px] overflow-hidden rounded-full bg-line" role="progressbar" aria-valuemin={1} aria-valuemax={5} aria-valuenow={step + 1} aria-label="Progresso do agendamento">
        <motion.div className="h-full origin-left rounded-full bg-gradient-to-r from-rose to-gold" initial={false} animate={{ scaleX: (step + 1) / 5 }} transition={{ duration: 0.7, ease: EASE }} />
      </div>
    </div>
  );
}

function StepTitle({ headingRef, children, hint }) {
  return (
    <div className="mb-7">
      <h1 ref={headingRef} tabIndex={-1} className="text-[2.3rem] outline-none sm:text-[2.8rem]">
        {children}
      </h1>
      {hint && <p className="mt-2 text-[0.95rem] text-ink-soft">{hint}</p>}
    </div>
  );
}

/* 1. Serviços */
function StepServicos({ bk, headingRef }) {
  const { selected, toggle } = bk;
  const lastCat = selected.length ? serviceById[selected[selected.length - 1]]?.cat : null;
  const [cat, setCat] = useState(lastCat || "unhas");
  const list = services.filter((s) => s.cat === cat);
  const countByCat = useMemo(() => {
    const m = {};
    for (const id of selected) m[serviceById[id]?.cat] = (m[serviceById[id]?.cat] || 0) + 1;
    return m;
  }, [selected]);

  return (
    <div>
      <StepTitle headingRef={headingRef} hint="Toque para escolher. Pode somar serviços de categorias diferentes.">
        O que vamos <Brush>fazer</Brush> hoje?
      </StepTitle>
      <div className="no-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0" role="group" aria-label="Categoria">
        {categories.map((c) => (
          <button
            key={c.id}
            type="button"
            aria-pressed={cat === c.id}
            onClick={() => setCat(c.id)}
            className={`shrink-0 rounded-full border px-3.5 py-2 text-[0.86rem] transition-colors ${cat === c.id ? "border-ink bg-ink text-cream" : "border-line bg-paper text-ink-soft hover:border-gold hover:text-ink"}`}
          >
            {c.short}
            {countByCat[c.id] ? (
              <span className={`tnum ml-1.5 inline-grid h-5 min-w-5 place-items-center rounded-full px-1 text-[0.7rem] font-semibold ${cat === c.id ? "bg-gold text-ink" : "bg-nude text-ink"}`}>{countByCat[c.id]}</span>
            ) : null}
          </button>
        ))}
      </div>

      <ul className="mt-6 divide-y divide-line border-y border-line">
        {list.map((s) => {
          const on = selected.includes(s.id);
          return (
            <li key={s.id}>
              <button type="button" role="checkbox" aria-checked={on} onClick={() => toggle(s.id)} className="relative flex w-full items-center gap-4 overflow-hidden px-2 py-4 text-left">
                <motion.span aria-hidden="true" className="absolute inset-y-1 left-0 right-0 origin-left rounded-xl bg-nude-soft" initial={false} animate={{ scaleX: on ? 1 : 0, opacity: on ? 1 : 0 }} transition={{ duration: 0.55, ease: EASE }} />
                <span className={`relative grid h-6 w-6 shrink-0 place-items-center rounded-md border transition-colors ${on ? "border-rose-deep bg-rose-deep text-white" : "border-ink/25 bg-paper"}`}>
                  {on && <Check className="h-4 w-4" strokeWidth={2.4} />}
                </span>
                <span className="relative min-w-0 flex-1">
                  <span className="block text-[1rem] font-medium text-ink">{s.name}</span>
                  <span className="block text-[0.85rem] leading-snug text-ink-soft">
                    {s.popular && <span className="mr-1.5 text-[0.66rem] font-semibold uppercase tracking-[0.1em] text-gold-deep">Mais pedidos ·</span>}
                    {s.desc}
                  </span>
                </span>
                <span className="tnum relative shrink-0 font-display text-[1.3rem] text-rose-deep">{priceLabel(s)}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* 2. Data */
const WEEKDAYS = ["D", "S", "T", "Q", "Q", "S", "S"];
const WEEKDAYS_FULL = ["domingo", "segunda", "terça", "quarta", "quinta", "sexta", "sábado"];
const monthFmt = new Intl.DateTimeFormat("pt-BR", { month: "long", year: "numeric" });
const monthCap = (d) => monthFmt.format(d).replace(/^./, (c) => c.toUpperCase());

function StepData({ bk, headingRef }) {
  const { dateKey, setDateKey } = bk;
  const today = startOfToday();
  const initial = dateKey ? fromKey(dateKey) : today;
  const [view, setView] = useState(new Date(initial.getFullYear(), initial.getMonth(), 1));
  const [closed, setClosed] = useState(new Set());
  const gridRef = useRef(null);

  useEffect(() => {
    getClosedDays().then(setClosed);
  }, []);

  const limit = addDays(today, MAX_DAYS_AHEAD);
  const canPrev = view > new Date(today.getFullYear(), today.getMonth(), 1);
  const canNext = new Date(view.getFullYear(), view.getMonth() + 1, 1) <= limit;

  const days = [];
  for (let i = 0; i < view.getDay(); i++) days.push(null);
  const dim = new Date(view.getFullYear(), view.getMonth() + 1, 0).getDate();
  for (let d = 1; d <= dim; d++) days.push(new Date(view.getFullYear(), view.getMonth(), d));
  const move = (delta) => setView(new Date(view.getFullYear(), view.getMonth() + delta, 1));

  const onKeyDown = (e) => {
    const map = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 7, ArrowUp: -7 };
    const cur = e.target.dataset?.key;
    if (!(e.key in map) || !cur) return;
    e.preventDefault();
    const d = addDays(fromKey(cur), map[e.key]);
    if (d.getMonth() !== view.getMonth()) setView(new Date(d.getFullYear(), d.getMonth(), 1));
    requestAnimationFrame(() => gridRef.current?.querySelector(`[data-key="${toKey(d)}"]`)?.focus());
  };

  return (
    <div>
      <StepTitle headingRef={headingRef} hint="Atendimento de segunda a sábado. Domingos fechado.">
        Qual dia fica bom?
      </StepTitle>
      <div className="max-w-md rounded-[24px] border border-line bg-paper p-4 sm:p-6">
        <div className="mb-4 flex items-center justify-between">
          <button type="button" onClick={() => move(-1)} disabled={!canPrev} className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink hover:border-gold disabled:opacity-30" aria-label="Mês anterior">
            <ChevronLeft className="h-5 w-5" strokeWidth={1.6} />
          </button>
          <p className="font-display text-[1.5rem] text-ink" aria-live="polite">{monthCap(view)}</p>
          <button type="button" onClick={() => move(1)} disabled={!canNext} className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink hover:border-gold disabled:opacity-30" aria-label="Próximo mês">
            <ChevronRight className="h-5 w-5" strokeWidth={1.6} />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[0.75rem] font-medium uppercase tracking-wider text-ink-soft" aria-hidden="true">
          {WEEKDAYS.map((w, i) => (
            <span key={i} className={`py-2 ${i === 0 ? "opacity-50" : ""}`}>{w}</span>
          ))}
        </div>
        <div ref={gridRef} className="grid grid-cols-7 gap-1" role="grid" aria-label={`Dias de ${monthCap(view)}`} onKeyDown={onKeyDown}>
          {days.map((d, i) => {
            if (!d) return <span key={"e" + i} />;
            const key = toKey(d);
            const isClosed = closed.has(key);
            const ok = isBookableDay(d) && !isClosed;
            const sel = key === dateKey;
            const isToday = key === toKey(today);
            return (
              <button
                key={key}
                type="button"
                data-key={key}
                disabled={!ok}
                onClick={() => setDateKey(key)}
                aria-pressed={sel}
                aria-label={`${d.getDate()} de ${monthFmt.format(d)}, ${WEEKDAYS_FULL[d.getDay()]}${!ok ? (isSunday(d) || isClosed ? ", fechado" : ", indisponível") : ""}`}
                tabIndex={sel || (!dateKey && isToday) ? 0 : -1}
                className={`tnum relative grid aspect-square place-items-center rounded-full text-[1rem] transition-[background-color,color,transform] duration-300 ${
                  sel ? "bg-rose-deep font-semibold text-white shadow-soft" : ok ? "text-ink hover:bg-nude-soft active:scale-95" : "cursor-not-allowed text-ink-soft/35 line-through decoration-ink-soft/30"
                }`}
              >
                {d.getDate()}
                {isToday && !sel && <span className="absolute bottom-1.5 h-1 w-1 rounded-full bg-gold" aria-hidden="true" />}
              </button>
            );
          })}
        </div>
      </div>
      {dateKey && (
        <p className="mt-5 flex items-center gap-2 text-[0.95rem] text-ink">
          <CalendarDays className="h-4 w-4 text-gold-deep" /> {formatLong(fromKey(dateKey))}
        </p>
      )}
    </div>
  );
}

/* 3. Horário */
function StepHorario({ bk, headingRef, onPickOtherDay }) {
  const { dateKey, start, setStart, selected, preferredStart } = bk;
  const { duration } = totals(selected);
  const [slots, setSlots] = useState(null);

  useEffect(() => {
    let alive = true;
    setSlots(null);
    getSlots(dateKey, duration).then((s) => {
      if (!alive) return;
      setSlots(s);
      if (start != null && !s.some((x) => x.start === start && x.available)) setStart(null);
      else if (start == null && preferredStart != null && s.some((x) => x.start === preferredStart && x.available)) setStart(preferredStart);
    });
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [dateKey, duration]);

  const dur = duration >= 60 ? `${Math.floor(duration / 60)}h${duration % 60 ? String(duration % 60).padStart(2, "0") : ""}` : `${duration} min`;
  const groups = slots ? [{ label: "Manhã", items: slots.filter((s) => s.start < 720) }, { label: "Tarde", items: slots.filter((s) => s.start >= 720) }].filter((g) => g.items.length) : [];
  const anyFree = slots?.some((s) => s.available);

  return (
    <div>
      <StepTitle headingRef={headingRef} hint={`${formatLong(fromKey(dateKey))} · atendimento de cerca de ${dur}`}>
        Escolha o horário
      </StepTitle>
      {!slots && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-label="Carregando horários">
          {Array.from({ length: 8 }).map((_, i) => <div key={i} className="h-14 animate-pulse rounded-2xl bg-nude-soft/70" />)}
        </div>
      )}
      {slots && !anyFree && (
        <div className="rounded-2xl border border-dashed border-rose/60 bg-paper p-6 text-center">
          <p className="font-display text-[1.45rem] text-ink">Este dia já está completo para esse atendimento.</p>
          <p className="mt-1 text-[0.92rem] text-ink-soft">Escolha outro dia: sempre tem um horário esperando por você.</p>
          <button type="button" onClick={onPickOtherDay} className="btn btn-ghost mt-4">Escolher outro dia</button>
        </div>
      )}
      {slots && anyFree && (
        <div className="space-y-7">
          {groups.map((g) => (
            <fieldset key={g.label}>
              <legend className="mb-3 text-[0.78rem] font-medium uppercase tracking-[0.14em] text-ink-soft">{g.label}</legend>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                {g.items.map((s) => {
                  const sel = s.start === start;
                  return (
                    <button
                      key={s.start}
                      type="button"
                      disabled={!s.available}
                      aria-pressed={sel}
                      aria-label={`${s.label}${s.available ? "" : ", ocupado"}`}
                      onClick={() => setStart(s.start)}
                      className={`tnum flex h-14 flex-col items-center justify-center rounded-2xl border text-[1rem] transition-[background-color,border-color,color,transform] duration-300 ${
                        sel ? "border-rose-deep bg-rose-deep font-semibold text-white shadow-soft" : s.available ? "border-line bg-paper text-ink hover:border-gold active:scale-95" : "cursor-not-allowed border-transparent bg-nude-soft/50 text-ink-soft/55"
                      }`}
                    >
                      <span className={s.available ? "" : "line-through"}>{s.label}</span>
                      {!s.available && <span className="text-[0.64rem] uppercase tracking-wider">ocupado</span>}
                    </button>
                  );
                })}
              </div>
            </fieldset>
          ))}
        </div>
      )}
    </div>
  );
}

/* 4. Dados */

function StepDados({ bk, headingRef, onDone }) {
  const { name, setName, phone, setPhone, selected, dateKey, start, setRecord } = bk;
  const [touched, setTouched] = useState({});
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const nameOk = name.trim().length >= 2;
  const digits = phone.replace(/\D/g, "");
  const phoneOk = digits.length === 11 || digits.length === 10;

  const submit = async (e) => {
    e.preventDefault();
    setTouched({ name: true, phone: true });
    if (!nameOk || !phoneOk || saving) return;
    setSaving(true);
    setErr("");
    try {
      const t = totals(selected);
      const slots = await getSlots(dateKey, t.duration);
      if (!slots.some((s) => s.start === start && s.available)) {
        setErr("Esse horário acabou de ser ocupado. Volte uma etapa e escolha outro, por favor.");
        return;
      }
      const rec = await agendaStore.createAppointment({ date: dateKey, start, duration: t.duration, services: selected, totalMin: t.min, totalMax: t.max, name: name.trim(), whatsapp: digits, origin: "site" });
      setRecord(rec);
      cart.clear();
      onDone();
    } catch {
      setErr("Não foi possível salvar agora. Tente de novo ou chame a Taiza no WhatsApp.");
    } finally {
      setSaving(false);
    }
  };

  const field = "mt-2 block h-14 w-full rounded-2xl border bg-paper px-4 text-[1rem] text-ink placeholder:text-ink-soft/70 transition-colors focus:border-rose-deep focus:outline-none";

  return (
    <form id="form-dados" onSubmit={submit} noValidate>
      <StepTitle headingRef={headingRef} hint="Usamos seu WhatsApp só para confirmar o horário.">
        Quase lá. Como te chamamos?
      </StepTitle>
      <div className="max-w-md space-y-5">
        <div>
          <label htmlFor="nome" className="text-[0.92rem] font-medium text-ink">Seu nome</label>
          <input id="nome" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} onBlur={() => setTouched((t) => ({ ...t, name: true }))} placeholder="Ex.: Ana Souza" aria-invalid={touched.name && !nameOk} aria-describedby={touched.name && !nameOk ? "nome-erro" : undefined} className={`${field} ${touched.name && !nameOk ? "border-rose-deep" : "border-line"}`} />
          {touched.name && !nameOk && <p id="nome-erro" className="mt-1.5 text-[0.85rem] text-rose-ink">Escreva seu nome para a Taiza saber quem está chegando.</p>}
        </div>
        <div>
          <label htmlFor="whats" className="text-[0.92rem] font-medium text-ink">WhatsApp com DDD</label>
          <input id="whats" type="tel" inputMode="numeric" autoComplete="tel-national" value={phone} onChange={(e) => setPhone(maskPhone(e.target.value))} onBlur={() => setTouched((t) => ({ ...t, phone: true }))} placeholder="(48) 99999-9999" aria-invalid={touched.phone && !phoneOk} aria-describedby={touched.phone && !phoneOk ? "whats-erro" : undefined} className={`tnum ${field} ${touched.phone && !phoneOk ? "border-rose-deep" : "border-line"}`} />
          {touched.phone && !phoneOk && <p id="whats-erro" className="mt-1.5 text-[0.85rem] text-rose-ink">Confira o número: precisa ter DDD e 8 ou 9 dígitos.</p>}
        </div>
        {err && <p role="alert" className="rounded-xl bg-nude-soft px-4 py-3 text-[0.9rem] text-rose-ink">{err}</p>}
        {saving && <p className="text-[0.9rem] text-ink-soft">Reservando seu horário…</p>}
        <p className="text-[0.8rem] text-ink-soft">Ao reservar, você concorda em receber a confirmação da Taiza pelo WhatsApp.</p>
      </div>
    </form>
  );
}

/* 5. Confirmação */
function Confirmacao({ bk, headingRef, onRestart }) {
  const { record, name } = bk;
  const reduce = useReducedMotion();
  if (!record) return null;
  const t = totals(record.services);
  const date = fromKey(record.date);
  const link = whatsappLink({ services: t.list.map((s) => s.name).join(", "), date: formatShort(date), time: minToLabel(record.start), name: name.trim() });

  return (
    <div className="mx-auto max-w-lg text-center lg:mx-0 lg:max-w-none lg:text-left">
      <motion.div initial={{ scale: reduce ? 1 : 0.6, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ type: "spring", stiffness: 260, damping: 20 }} className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-nude-soft lg:mx-0">
        <svg viewBox="0 0 52 52" className="h-11 w-11" aria-hidden="true">
          <motion.circle cx="26" cy="26" r="24" fill="none" stroke="var(--color-gold)" strokeWidth="1.5" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.8, ease: EASE }} />
          <motion.path d="M15 27 l7 7 l15 -16" fill="none" stroke="var(--color-rose-deep)" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" initial={{ pathLength: reduce ? 1 : 0 }} animate={{ pathLength: 1 }} transition={{ duration: 0.5, ease: EASE, delay: reduce ? 0 : 0.55 }} />
        </svg>
      </motion.div>
      <h1 ref={headingRef} tabIndex={-1} className="mt-5 text-[2.3rem] outline-none sm:text-[2.8rem]">
        Tudo certo, {name.trim().split(" ")[0]}!
      </h1>
      <p className="mt-2 text-[0.98rem] text-ink-soft">Seu horário está pré-reservado. Toque no botão abaixo para confirmar com a Taiza pelo WhatsApp.</p>

      <motion.div initial={{ opacity: 0, y: reduce ? 0 : 24, rotateX: reduce ? 0 : -12 }} animate={{ opacity: 1, y: 0, rotateX: 0 }} transition={{ duration: 0.8, ease: EASE, delay: reduce ? 0 : 0.35 }} style={{ transformPerspective: 900 }} className="relative mt-8 max-w-md rounded-[22px] border border-line bg-paper text-left shadow-soft max-lg:mx-auto">
        <div className="px-6 pb-4 pt-5">
          <p className="pr-16 font-display text-[1.35rem] text-ink">Resumo do agendamento</p>
          <ul className="mt-3 space-y-1.5 text-[0.93rem]">
            {t.list.map((s) => (
              <li key={s.id} className="flex justify-between gap-3">
                <span className="text-ink">{s.name}</span>
                <span className="tnum text-ink-soft">{priceLabel(s)}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="relative flex items-center" aria-hidden="true">
          <span className="absolute -left-3 h-6 w-6 rounded-full border border-line bg-cream [clip-path:inset(0_0_0_50%)]" />
          <span className="mx-5 w-full border-t border-dashed border-ink/20" />
          <span className="absolute -right-3 h-6 w-6 rounded-full border border-line bg-cream [clip-path:inset(0_50%_0_0)]" />
        </div>
        <dl className="grid grid-cols-2 gap-y-3 px-6 pb-5 pt-4 text-[0.93rem]">
          <dt className="text-ink-soft">Data</dt>
          <dd className="text-right text-ink">{formatShort(date)}</dd>
          <dt className="text-ink-soft">Horário</dt>
          <dd className="tnum text-right text-ink">{minToLabel(record.start)}</dd>
          <dt className="font-medium text-ink">Total</dt>
          <dd className="tnum text-right font-display text-[1.4rem] leading-none text-rose-deep">{totalLabel(t)}</dd>
        </dl>
        <motion.span initial={{ opacity: 0, scale: reduce ? 1 : 1.8, rotate: -24 }} animate={{ opacity: 1, scale: 1, rotate: -12 }} transition={{ type: "spring", stiffness: 300, damping: 18, delay: reduce ? 0 : 1 }} className="absolute -right-3 -top-4 grid h-[78px] w-[78px] place-items-center rounded-full border-2 border-gold bg-paper text-center text-[0.64rem] font-semibold uppercase leading-tight tracking-[0.12em] text-gold-deep shadow-soft" aria-hidden="true">
          <span>Pré<br />reservado</span>
        </motion.span>
      </motion.div>

      <div className="mt-8 flex max-w-md flex-col gap-3 max-lg:mx-auto">
        <a href={link} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full !min-h-[56px] !text-[1rem]">
          <WhatsIcon /> Confirmar pelo WhatsApp
        </a>
        <a href="/" className="btn btn-ghost w-full">Voltar ao site</a>
        <button type="button" onClick={onRestart} className="mt-1 text-[0.9rem] text-ink-soft underline hover:text-ink">Fazer outro agendamento</button>
      </div>
    </div>
  );
}
