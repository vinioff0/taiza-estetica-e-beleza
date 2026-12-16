import { useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, Plus } from "lucide-react";
import { Brush, Photo, Reveal } from "./ui";
import { categories, services, priceLabel, packageSaving, money } from "../data/services";
import { PHOTOS } from "../lib/site";

const CAT_PHOTO = {
  unhas: [PHOTOS.nails, "Unhas com esmaltação rosé clara"],
  spa: [PHOTOS.feet, "Pés relaxando entre pétalas de flores"],
  massagens: [PHOTOS.massage, "Massagem relaxante nas costas"],
  depilacao: [PHOTOS.towels, "Toalhas rosé dobradas, ambiente limpo"],
  facial: [PHOTOS.facial, "Tratamento facial com máscara em ambiente de spa"],
  bronze: [PHOTOS.bath, "Banho com pétalas em água rosada"],
  capilar: [PHOTOS.hair, "Escova modelada em salão de beleza"],
  make: [PHOTOS.makeup, "Aplicação de batom em maquiagem social"],
  masculina: [PHOTOS.brushes, "Pincéis sobre pós compactos"],
};

const CAT_INTRO = {
  unhas: "Do tradicional ao gel e à blindagem, sempre com acabamento caprichado.",
  spa: "Um momento só seu, com cuidado completo para os pés.",
  massagens: "Avulsas ou em protocolos. Nos pacotes, cada sessão sai mais em conta.",
  depilacao: "Cuidadosa, discreta e sem foliculite. Os combos são os mais pedidos.",
  facial: "Rosto limpo e sobrancelha desenhada para o seu formato.",
  bronze: "Marquinha dourada e uniforme, avulsa ou em protocolo.",
  capilar: "Retoque de raiz, escova e combos para sair pronta.",
  make: "Da make do dia a dia à produção para a noite.",
  masculina: "Cuidados masculinos com a mesma discrição e técnica.",
};

export default function Servicos({ selected, onToggle, onBookOne }) {
  const [cat, setCat] = useState("unhas");
  const tabsRef = useRef(null);
  const list = services.filter((s) => s.cat === cat);
  const [photoId, photoAlt] = CAT_PHOTO[cat];
  const current = categories.find((c) => c.id === cat);

  const onKeyDown = (e) => {
    const i = categories.findIndex((c) => c.id === cat);
    let next = null;
    if (e.key === "ArrowRight") next = categories[(i + 1) % categories.length];
    if (e.key === "ArrowLeft") next = categories[(i - 1 + categories.length) % categories.length];
    if (next) {
      e.preventDefault();
      setCat(next.id);
      tabsRef.current?.querySelector(`[data-cat="${next.id}"]`)?.focus();
    }
  };

  return (
    <section id="servicos" aria-labelledby="serv-titulo" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal className="max-w-2xl">
          <h2 id="serv-titulo" className="text-[2.4rem] sm:text-[3rem]">
            Serviços e <Brush>preços</Brush>
          </h2>
          <p className="mt-4 text-ink-soft">
            Escolha a categoria, veja os valores e toque em <strong className="font-medium text-ink">Agendar este</strong>{" "}
            para reservar na hora.
          </p>
        </Reveal>

        {/* Abas */}
        <div className="relative -mx-5 mt-10 md:mx-0">
          <div
            ref={tabsRef}
            role="tablist"
            aria-label="Categorias de serviço"
            onKeyDown={onKeyDown}
            className="no-scrollbar flex gap-2 overflow-x-auto px-5 pb-2 md:flex-wrap md:px-0"
          >
            {categories.map((c) => {
              const active = c.id === cat;
              return (
                <button
                  key={c.id}
                  data-cat={c.id}
                  role="tab"
                  type="button"
                  id={`tab-${c.id}`}
                  aria-selected={active}
                  aria-controls="painel-servicos"
                  tabIndex={active ? 0 : -1}
                  onClick={() => setCat(c.id)}
                  className={`relative shrink-0 rounded-full px-4 py-2.5 text-[0.9rem] transition-colors duration-300 ${
                    active ? "text-cream" : "border border-line bg-paper text-ink-soft hover:border-gold hover:text-ink"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="tab-pill"
                      className="absolute inset-0 rounded-full bg-ink"
                      transition={{ type: "spring", stiffness: 380, damping: 34 }}
                    />
                  )}
                  <span className="relative">{c.short}</span>
                </button>
              );
            })}
          </div>
          <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-cream md:hidden" aria-hidden="true" />
        </div>

        {/* Painel */}
        <div id="painel-servicos" role="tabpanel" aria-labelledby={`tab-${cat}`} className="mt-8 grid gap-6 grid-cols-1 lg:grid-cols-12 lg:gap-10">
          <AnimatePresence mode="wait">
            <motion.aside
              key={"img-" + cat}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className="relative hidden lg:col-span-4 lg:block"
            >
              <div className="sticky top-24">
                <div className="aspect-[3/4] overflow-hidden rounded-[24px] bg-nude-soft">
                  <Photo id={photoId} alt={photoAlt} w={520} h={700} sizes="360px" className="h-full w-full object-cover" />
                </div>
                <div className="mt-5">
                  <h3 className="text-[1.9rem]">{current.name}</h3>
                  <p className="mt-2 text-[0.95rem] text-ink-soft">{CAT_INTRO[cat]}</p>
                </div>
              </div>
            </motion.aside>
          </AnimatePresence>

          <div className="lg:col-span-8">
            <p className="mb-5 text-[0.95rem] text-ink-soft lg:hidden">{CAT_INTRO[cat]}</p>
            <AnimatePresence mode="wait">
              <motion.ul
                key={cat}
                initial="hidden"
                animate="show"
                exit="exit"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.045 } },
                  exit: { opacity: 0, transition: { duration: 0.15 } },
                }}
                className="grid gap-3 sm:grid-cols-2"
              >
                {list.map((s) => (
                  <ServiceCard
                    key={s.id}
                    s={s}
                    inCart={selected.includes(s.id)}
                    onToggle={() => onToggle(s.id)}
                    onBook={() => onBookOne(s.id)}
                  />
                ))}
              </motion.ul>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}

function ServiceCard({ s, inCart, onToggle, onBook }) {
  const saving = packageSaving(s);
  return (
    <motion.li
      variants={{
        hidden: { opacity: 0, y: 14 },
        show: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
      }}
      className={`group relative flex flex-col rounded-[20px] border bg-paper p-5 transition-[transform,box-shadow,border-color] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] hover:-translate-y-1 hover:border-gold hover:shadow-lift ${
        s.popular ? "border-gold/50" : "border-line"
      }`}
    >
      {s.popular && (
        <span className="absolute -top-2.5 right-4 rounded-full bg-gold px-2.5 py-0.5 text-[0.68rem] font-semibold uppercase tracking-[0.12em] text-ink">
          Mais pedidos
        </span>
      )}
      <div className="flex items-start justify-between gap-4">
        <h3 className="font-sans text-[1rem] font-semibold leading-snug tracking-normal text-ink">{s.name}</h3>
        <p className="tnum shrink-0 font-display text-[1.45rem] leading-none text-rose-deep">{priceLabel(s)}</p>
      </div>
      <p className="mt-2 text-[0.9rem] leading-relaxed text-ink-soft">{s.desc}</p>
      {saving && (
        <p className="mt-3 inline-flex w-fit items-center gap-1.5 rounded-full bg-nude-soft px-2.5 py-1 text-[0.78rem] text-rose-ink">
          <span className="tnum font-semibold">{money(Math.round(saving.perSession))}/sessão</span>· economia de{" "}
          <span className="tnum font-semibold">{money(saving.saved)}</span>
        </p>
      )}
      <div className="mt-auto flex items-center gap-2 pt-5">
        <button type="button" onClick={onBook} className="btn btn-primary !min-h-[42px] flex-1 !px-4 !text-[0.86rem]">
          Agendar este
        </button>
        <button
          type="button"
          onClick={onToggle}
          aria-pressed={inCart}
          aria-label={inCart ? `Remover ${s.name} do agendamento` : `Adicionar ${s.name} ao agendamento`}
          title={inCart ? "Remover do agendamento" : "Adicionar a outros serviços"}
          className={`grid h-[42px] w-[42px] place-items-center rounded-full border transition-colors duration-300 ${
            inCart ? "border-rose-deep bg-nude-soft text-rose-deep" : "border-line text-ink-soft hover:border-gold hover:text-ink"
          }`}
        >
          {inCart ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
        </button>
      </div>
    </motion.li>
  );
}
