import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight, ExternalLink, Quote } from "lucide-react";
import { Brush, Reveal, Stars } from "./ui";
import { LINKS } from "../lib/site";

const REVIEWS = [
  {
    name: "Claudia Nazario",
    text: "A Taiza é uma profissional de excelência. Sou cliente há 2 anos. Faço unha e depilação, é calma, atenciosa, a unha fica impecável e após a depilação não aparece foliculite. Preço justo e com hora marcada. Maravilhosa!",
  },
  {
    name: "Rique Mira",
    text: "Atendimento super profissional e discreto, me deixou muito confortável para fazer a depilação íntima. Ambiente extremamente limpo e organizado. Rápida e cuidadosa. Recomendo muito!",
  },
  {
    name: "Jeane Franzen",
    text: "Profissional excelente, ambiente de trabalho limpo e bem cuidado. Sem dúvidas indico!",
  },
];

const INTERVAL = 6500;

export default function Avaliacoes() {
  const [i, setI] = useState(0);
  const [dir, setDir] = useState(1);
  const [paused, setPaused] = useState(false);
  const reduce = useReducedMotion();
  const ref = useRef(null);

  const go = useCallback((n) => {
    setDir(n === 1 || n === -1 ? n : 1);
    setI((cur) => (cur + n + REVIEWS.length) % REVIEWS.length);
  }, []);

  useEffect(() => {
    if (paused || reduce) return;
    const id = setInterval(() => go(1), INTERVAL);
    return () => clearInterval(id);
  }, [paused, reduce, go, i]);

  const r = REVIEWS[i];

  return (
    <section id="avaliacoes" aria-labelledby="av-titulo" className="relative bg-ink py-20 text-cream md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid gap-12 grid-cols-1 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <h2 id="av-titulo" className="text-[2.4rem] text-cream sm:text-[3rem]">
              Quem vem, <Brush color="var(--color-rose-deep)">volta</Brush>
            </h2>
            <div className="mt-8 flex items-end gap-4">
              <p className="tnum font-display text-[4.5rem] leading-none text-cream">5,0</p>
              <div className="pb-2">
                <Stars className="h-5 w-5" />
                <p className="mt-1 text-[0.9rem] text-nude">23 avaliações no Google</p>
              </div>
            </div>
            <a
              href={LINKS.googleReviews}
              target="_blank"
              rel="noopener noreferrer"
              className="btn mt-8 border border-cream/30 text-cream hover:border-gold hover:bg-cream/5"
            >
              Ver todas no Google <ExternalLink className="h-4 w-4" />
            </a>
          </Reveal>

          <Reveal
            delay={0.1}
            className="lg:col-span-8"
          >
            <div
              ref={ref}
              role="region"
              aria-roledescription="carrossel"
              aria-label="Depoimentos de clientes"
              onMouseEnter={() => setPaused(true)}
              onMouseLeave={() => setPaused(false)}
              onFocus={() => setPaused(true)}
              onBlur={() => setPaused(false)}
              className="relative rounded-[28px] border border-cream/12 bg-cream/[0.04] p-7 sm:p-10"
            >
              <Quote className="h-9 w-9 text-gold" strokeWidth={1.2} aria-hidden="true" />
              <div className="relative mt-4 min-h-[260px] sm:min-h-[210px]">
                <AnimatePresence mode="wait" custom={dir} initial={false}>
                  <motion.figure
                    key={i}
                    custom={dir}
                    variants={{
                      enter: (d) => ({ opacity: 0, x: reduce ? 0 : d * 40 }),
                      center: { opacity: 1, x: 0 },
                      exit: (d) => ({ opacity: 0, x: reduce ? 0 : d * -40 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                    drag={reduce ? false : "x"}
                    dragConstraints={{ left: 0, right: 0 }}
                    dragElastic={0.2}
                    onDragEnd={(_, info) => {
                      if (info.offset.x < -60) go(1);
                      else if (info.offset.x > 60) go(-1);
                    }}
                    className="cursor-grab active:cursor-grabbing"
                    aria-live={paused ? "polite" : "off"}
                  >
                    <blockquote className="font-display text-[1.5rem] leading-snug text-cream sm:text-[1.85rem]">“{r.text}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-rose-deep font-display text-[1.2rem] text-cream" aria-hidden="true">
                        {r.name[0]}
                      </span>
                      <span>
                        <span className="block font-medium text-cream">{r.name}</span>
                        <span className="flex items-center gap-2 text-[0.82rem] text-nude">
                          <Stars className="h-3 w-3" /> via Google
                        </span>
                      </span>
                    </figcaption>
                  </motion.figure>
                </AnimatePresence>
              </div>

              <div className="mt-8 flex items-center justify-between">
                <div className="flex gap-2">
                  {REVIEWS.map((rv, k) => (
                    <button
                      key={rv.name}
                      type="button"
                      onClick={() => {
                        setDir(k > i ? 1 : -1);
                        setI(k);
                      }}
                      aria-label={`Depoimento ${k + 1} de ${REVIEWS.length}: ${rv.name}`}
                      aria-current={k === i}
                      className="grid h-8 place-items-center"
                    >
                      <span className={`block h-[3px] rounded-full transition-all duration-500 ${k === i ? "w-10 bg-gold" : "w-5 bg-cream/25"}`} />
                    </button>
                  ))}
                </div>
                <div className="flex gap-2">
                  <button type="button" onClick={() => go(-1)} aria-label="Depoimento anterior" className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-gold">
                    <ChevronLeft className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                  <button type="button" onClick={() => go(1)} aria-label="Próximo depoimento" className="grid h-11 w-11 place-items-center rounded-full border border-cream/25 text-cream transition-colors hover:border-gold">
                    <ChevronRight className="h-5 w-5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
