import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { CalendarCheck } from "lucide-react";
import { Brush, Photo, Stars } from "./ui";
import { PHOTOS, LINKS } from "../lib/site";
import { nextFreeSlot, toKey } from "../lib/agenda";
import { agendarHref } from "../lib/cart";

const EASE = [0.16, 1, 0.3, 1];
const WORDS = ["Sua", "beleza", "cuidada", "com", "carinho,", "técnica", "e"];

function dayLabel(date) {
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  if (toKey(date) === toKey(today)) return "Hoje";
  if (toKey(date) === toKey(tomorrow)) return "Amanhã";
  const s = new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "2-digit", month: "2-digit" }).format(date);
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export default function Hero() {
  const ref = useRef(null);
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const imgY = useTransform(scrollYProgress, [0, 1], reduce ? ["0%", "0%"] : ["0%", "14%"]);
  const imgScale = useTransform(scrollYProgress, [0, 1], reduce ? [1, 1] : [1.06, 1.16]);
  const [slot, setSlot] = useState(null);

  useEffect(() => {
    nextFreeSlot(60).then(setSlot);
  }, []);

  const item = (i) => ({
    initial: { opacity: 0, y: reduce ? 0 : 26 },
    animate: { opacity: 1, y: 0 },
    transition: { duration: 0.9, ease: EASE, delay: 0.15 + i * 0.06 },
  });

  return (
    <section id="inicio" ref={ref} className="relative overflow-hidden pt-[68px] md:pt-[76px]">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 pb-14 pt-4 md:px-8 grid-cols-1 lg:grid-cols-12 lg:items-center lg:gap-10 lg:pb-24 lg:pt-10">
        {/* Foto */}
        <div className="relative lg:order-2 lg:col-span-6">
          <motion.div
            initial={{ opacity: 0, clipPath: reduce ? "inset(0% 0% 0% 0% round 28px)" : "inset(8% 6% 8% 6% round 28px)" }}
            animate={{ opacity: 1, clipPath: "inset(0% 0% 0% 0% round 28px)" }}
            transition={{ duration: 1.3, ease: EASE }}
            className="relative aspect-[5/4] overflow-hidden rounded-[28px] bg-nude-soft shadow-soft sm:aspect-[16/11] lg:aspect-[4/5]"
          >
            <motion.div style={{ y: imgY, scale: imgScale }} className="absolute inset-0 will-change-transform">
              <Photo
                id={PHOTOS.hero}
                alt="Mão com unhas em tom rosa claro repousando sobre um tecido branco macio"
                w={900}
                h={1100}
                sizes="(min-width: 1024px) 560px, 100vw"
                eager
                className="h-full w-full object-cover"
              />
            </motion.div>
            <div className="pointer-events-none absolute inset-3 rounded-[22px] border border-white/50" aria-hidden="true" />
          </motion.div>

          {/* Bilhete de agenda (abre o agendamento já no horário livre) */}
          <motion.a
            href={slot ? agendarHref({ data: slot.dateKey, hora: slot.start }) : "/agendar/"}
            initial={{ opacity: 0, y: reduce ? 0 : 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, ease: EASE, delay: 0.9 }}
            className="group absolute -bottom-6 left-4 flex items-center gap-3 rounded-2xl border border-line bg-paper/95 py-3 pl-3 pr-5 text-left shadow-lift backdrop-blur transition-transform duration-500 hover:-translate-y-1 sm:left-6 lg:-left-10 lg:bottom-10"
            aria-label={slot ? `Próximo horário livre: ${dayLabel(slot.date)} às ${slot.label}. Agendar` : "Ver horários livres"}
          >
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-nude-soft text-rose-deep">
              <CalendarCheck className="h-5 w-5" strokeWidth={1.6} />
            </span>
            <span className="flex flex-col">
              <span className="text-[0.72rem] font-medium uppercase tracking-[0.14em] text-ink-soft">Próximo horário livre</span>
              <span className="tnum font-display text-[1.35rem] leading-tight text-ink">
                {slot ? (
                  <>
                    {dayLabel(slot.date)} · {slot.label}
                  </>
                ) : (
                  "Consultando agenda…"
                )}
              </span>
            </span>
            <span className="ml-1 hidden h-2 w-2 rounded-full bg-[#6aa37a] shadow-[0_0_0_4px_rgb(106_163_122/0.18)] sm:block" aria-hidden="true" />
          </motion.a>
        </div>

        {/* Texto */}
        <div className="relative z-10 pt-6 lg:order-1 lg:col-span-6 lg:pt-0">
          <motion.a
            href={LINKS.googleReviews}
            target="_blank"
            rel="noopener noreferrer"
            {...item(0)}
            className="inline-flex items-center gap-2 rounded-full border border-line bg-paper/70 px-3.5 py-1.5 text-[0.82rem] text-ink-soft transition-colors hover:border-gold"
          >
            <Stars className="h-3.5 w-3.5" />
            <span>
              <strong className="font-semibold text-ink">5,0</strong> no Google · 23 avaliações
            </span>
          </motion.a>

          <h1 className="mt-5 text-[2.75rem] leading-[1.02] sm:text-[3.6rem] lg:text-[4.4rem]">
            {WORDS.map((w, i) => (
              <motion.span key={i} className="inline-block" {...item(i + 1)}>
                {w}
                {" "}
              </motion.span>
            ))}
            <motion.span className="inline-block italic text-rose-deep" {...item(WORDS.length + 1)}>
              <Brush delay={1.05}>hora marcada</Brush>
            </motion.span>
          </h1>

          <motion.p {...item(10)} className="mt-6 max-w-[34rem] text-[1.06rem] leading-relaxed text-ink-soft">
            Unhas, depilação, estética facial, massagens e muito mais, num ambiente limpo, acolhedor e discreto no Jardim
            Atlântico.
          </motion.p>

          <motion.div {...item(12)} className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a href="/agendar/" className="btn btn-primary">
              Agendar agora
            </a>
            <a href="#servicos" className="btn btn-ghost">
              Ver serviços
            </a>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
