import { useEffect, useRef, useState } from "react";
import { animate, useInView, useReducedMotion } from "framer-motion";
import { Sparkles, HeartHandshake, Feather, Clock3, Star } from "lucide-react";
import { Brush, Reveal } from "./ui";

const ITEMS = [
  { icon: Sparkles, title: "Ambiente impecável", text: "Limpo, organizado e bem cuidado, do primeiro ao último detalhe." },
  { icon: HeartHandshake, title: "Atendimento discreto e acolhedor", text: "Calma, atenção e conforto para você se sentir à vontade." },
  { icon: Feather, title: "Técnica sem foliculite", text: "Depilação cuidadosa, com ótimo resultado e pele tranquila depois." },
  { icon: Clock3, title: "Hora marcada", text: "Sem espera, com pontualidade e preço justo." },
];

function Counter({ to, decimals = 0, prefix = "", suffix = "", children }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "0px 0px -15% 0px" });
  const reduce = useReducedMotion();
  const [val, setVal] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const c = animate(0, to, { duration: 1.6, ease: [0.16, 1, 0.3, 1], onUpdate: setVal });
    return () => c.stop();
  }, [inView, to, reduce]);

  return (
    <span ref={ref} className="tnum">
      {prefix}
      {val.toLocaleString("pt-BR", { minimumFractionDigits: decimals, maximumFractionDigits: decimals })}
      {suffix}
      {children}
    </span>
  );
}

export default function Diferenciais() {
  return (
    <section aria-labelledby="dif-titulo" className="relative bg-paper py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <div className="grid gap-12 grid-cols-1 lg:grid-cols-12 lg:gap-16">
          <Reveal className="lg:col-span-5">
            <h2 id="dif-titulo" className="text-[2.4rem] sm:text-[3rem]">
              Um cuidado que você sente nos <Brush>detalhes</Brush>
            </h2>
            <p className="mt-5 max-w-md text-ink-soft">
              Cada atendimento é feito com tempo, atenção e técnica. Você chega no seu horário, é recebida com calma e sai
              se sentindo bem.
            </p>
          </Reveal>

          <ul className="grid gap-x-10 sm:grid-cols-2 lg:col-span-7">
            {ITEMS.map(({ icon: Icon, title, text }, i) => (
              <Reveal as="li" key={title} delay={i * 0.08} className="flex gap-4 border-t border-line py-7">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-gold/60 text-gold-deep">
                  <Icon className="h-5 w-5" strokeWidth={1.4} />
                </span>
                <div>
                  <h3 className="font-sans text-[1.02rem] font-semibold tracking-normal text-ink">{title}</h3>
                  <p className="mt-1.5 text-[0.95rem] text-ink-soft">{text}</p>
                </div>
              </Reveal>
            ))}
          </ul>
        </div>

        {/* Números */}
        <Reveal className="mt-16 grid grid-cols-3 divide-x divide-line rounded-3xl border border-line bg-cream md:mt-20">
          <div className="px-3 py-7 text-center md:py-10">
            <p className="font-display text-[2.3rem] leading-none text-ink md:text-[3.6rem]">
              <Counter to={5} decimals={1} />
              <Star className="ml-1 inline h-[0.42em] w-[0.42em] -translate-y-[0.35em] fill-gold text-gold" strokeWidth={0} aria-label="estrelas" />
            </p>
            <p className="mt-2 text-[0.8rem] text-ink-soft md:text-[0.92rem]">nota no Google</p>
          </div>
          <div className="px-3 py-7 text-center md:py-10">
            <p className="font-display text-[2.3rem] leading-none text-ink md:text-[3.6rem]">
              <Counter to={2} prefix="+" />
            </p>
            <p className="mt-2 text-[0.8rem] text-ink-soft md:text-[0.92rem]">anos de clientes fiéis</p>
          </div>
          <div className="px-3 py-7 text-center md:py-10">
            <p className="font-display text-[2.3rem] leading-none text-ink md:text-[3.6rem]">
              <Counter to={40} suffix="+" />
            </p>
            <p className="mt-2 text-[0.8rem] text-ink-soft md:text-[0.92rem]">procedimentos</p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
