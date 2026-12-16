import { motion, useReducedMotion } from "framer-motion";
import { ArrowUpRight, Clock3, MapPin, Navigation } from "lucide-react";
import { Brush, InstaIcon, Logo, Photo, Reveal, WhatsIcon } from "./ui";
import { LINKS, NAV, PHOTOS } from "../lib/site";

/* ---------- Galeria / Instagram ---------- */

const GALLERY = [
  { id: PHOTOS.nails2, alt: "Esmalte rosa sendo aplicado nas unhas", cls: "row-span-2" },
  { id: PHOTOS.feet, alt: "Pés relaxando entre flores" },
  { id: PHOTOS.facial, alt: "Tratamento facial com máscara" },
  { id: PHOTOS.nails3, alt: "Mão com manicure rosa" },
  { id: PHOTOS.makeup, alt: "Maquiagem social com batom", cls: "row-span-2" },
  { id: PHOTOS.massage, alt: "Massagem relaxante" },
  { id: PHOTOS.bath, alt: "Banho de pétalas em água rosada" },
];

export function Galeria() {
  const reduce = useReducedMotion();
  return (
    <section aria-labelledby="gal-titulo" className="py-20 md:py-28">
      <div className="mx-auto max-w-6xl px-5 md:px-8">
        <Reveal className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div>
            <h2 id="gal-titulo" className="text-[2.4rem] sm:text-[3rem]">
              Um pouco do nosso <Brush>dia a dia</Brush>
            </h2>
            <p className="mt-3 max-w-md text-ink-soft">Inspirações, resultados e novidades você acompanha no Instagram.</p>
          </div>
          <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" className="btn btn-ghost shrink-0">
            <InstaIcon /> Siga {LINKS.instagramHandle}
          </a>
        </Reveal>

        <div className="mt-10 grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] md:grid-cols-4">
          {GALLERY.map((g, k) => (
            <motion.a
              key={g.id + k}
              href={LINKS.instagram}
              target="_blank"
              rel="noopener noreferrer"
              initial={reduce ? false : { opacity: 0, scale: 0.97 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "0px 0px -10% 0px" }}
              transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: (k % 4) * 0.07 }}
              className={`group relative overflow-hidden rounded-[20px] bg-nude-soft ${g.cls || ""} ${k === 6 ? "hidden md:block" : ""}`}
              aria-label={`${g.alt} — ver no Instagram`}
            >
              <Photo id={g.id} alt={g.alt} w={480} h={g.cls ? 640 : 380} sizes="(min-width: 768px) 25vw, 50vw" className="h-full w-full object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.06]" />
              <span className="absolute inset-0 flex items-end bg-gradient-to-t from-ink/55 via-transparent to-transparent p-4 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100">
                <span className="flex items-center gap-1.5 text-[0.85rem] text-cream">
                  <InstaIcon className="h-4 w-4" /> Ver no Instagram
                </span>
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- Mary Kay ---------- */

export function MaryKay() {
  return (
    <section aria-label="Consultora Mary Kay" className="px-5 md:px-8">
      <Reveal className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-5 rounded-[24px] border border-gold/50 bg-paper px-6 py-7 sm:flex-row sm:items-center sm:px-10">
        <div className="flex items-center gap-4">
          <span className="hidden h-12 w-px bg-gold sm:block" aria-hidden="true" />
          <p className="font-display text-[1.55rem] leading-snug text-ink sm:text-[1.75rem]">
            Também sou consultora Mary Kay. <span className="italic text-rose-deep">Confira os produtos.</span>
          </p>
        </div>
        <a href={LINKS.maryKay} target="_blank" rel="noopener noreferrer" className="btn btn-ghost shrink-0">
          Ver loja Mary Kay <ArrowUpRight className="h-4 w-4" />
        </a>
      </Reveal>
    </section>
  );
}

/* ---------- Localização e contato ---------- */

export function Contato() {
  return (
    <section id="contato" aria-labelledby="ct-titulo" className="py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 md:px-8 grid-cols-1 lg:grid-cols-12 lg:gap-12">
        <Reveal className="lg:col-span-5">
          <h2 id="ct-titulo" className="text-[2.4rem] sm:text-[3rem]">
            Venha nos <Brush>visitar</Brush>
          </h2>
          <ul className="mt-8 space-y-6">
            <li className="flex gap-4">
              <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-ink">Endereço</p>
                <p className="text-ink-soft">
                  R. Nossa Sra. do Rosário, 1080
                  <br />
                  Jardim Atlântico, Florianópolis – SC
                  <br />
                  88095-250
                </p>
              </div>
            </li>
            <li className="flex gap-4">
              <WhatsIcon className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" />
              <div>
                <p className="font-medium text-ink">WhatsApp</p>
                <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="tnum text-ink-soft underline hover:text-ink">
                  {LINKS.whatsappDisplay}
                </a>
              </div>
            </li>
            <li className="flex gap-4">
              <Clock3 className="mt-0.5 h-5 w-5 shrink-0 text-gold-deep" strokeWidth={1.5} />
              <div>
                <p className="font-medium text-ink">Horário de atendimento</p>
                <p className="text-ink-soft">Segunda a sábado, das 9h às 18h</p>
                <p className="text-[0.9rem] text-ink-soft">Somente com hora marcada · domingo fechado</p>
              </div>
            </li>
          </ul>
          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a href={LINKS.directions} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
              <Navigation className="h-4 w-4" /> Como chegar
            </a>
            <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer" className="btn btn-ghost">
              <WhatsIcon /> Chamar no WhatsApp
            </a>
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7">
          <div className="relative h-[340px] overflow-hidden rounded-[28px] border border-line bg-nude-soft shadow-soft sm:h-[440px] lg:h-full lg:min-h-[460px]">
            <iframe
              title="Mapa: Taiza Estética & Beleza, R. Nossa Sra. do Rosário, 1080 – Jardim Atlântico, Florianópolis"
              src={LINKS.mapEmbed}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              className="absolute inset-0 h-full w-full border-0 [filter:saturate(0.75)_sepia(0.12)]"
              allowFullScreen
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}

/* ---------- CTA final ---------- */

export function CtaFinal() {
  return (
    <section aria-labelledby="cta-titulo" className="px-5 pb-20 md:px-8 md:pb-28">
      <Reveal className="relative mx-auto max-w-6xl overflow-hidden rounded-[32px] bg-rose px-6 py-16 text-center sm:px-12 md:py-20">
        <svg aria-hidden="true" viewBox="0 0 400 400" className="pointer-events-none absolute -left-20 -top-24 h-72 w-72 text-cream/25" fill="none">
          <circle cx="200" cy="200" r="198" stroke="currentColor" />
          <circle cx="200" cy="200" r="150" stroke="currentColor" />
        </svg>
        <svg aria-hidden="true" viewBox="0 0 400 400" className="pointer-events-none absolute -bottom-28 -right-16 h-80 w-80 text-gold/50" fill="none">
          <circle cx="200" cy="200" r="198" stroke="currentColor" />
        </svg>
        <h2 id="cta-titulo" className="relative mx-auto max-w-2xl text-[2.5rem] text-ink sm:text-[3.4rem]">
          Pronta para se cuidar?
        </h2>
        <p className="relative mx-auto mt-4 max-w-md text-[1.08rem] text-ink">Escolha seu horário em menos de 1 minuto.</p>
        <a href="/agendar/" className="btn relative mt-8 bg-ink text-cream shadow-lift hover:-translate-y-0.5 hover:bg-[#2a1e1b]">
          Agendar agora
        </a>
      </Reveal>
    </section>
  );
}

/* ---------- Rodapé ---------- */

export function Footer() {
  return (
    <footer className="border-t border-line bg-paper">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-12 md:px-8">
        <div className="md:col-span-4">
          <Logo />
          <p className="mt-4 max-w-xs text-[0.92rem] text-ink-soft">Estética e beleza com hora marcada, carinho e técnica no Jardim Atlântico.</p>
        </div>
        <nav aria-label="Links rápidos" className="md:col-span-3">
          <p className="font-medium text-ink">Links rápidos</p>
          <ul className="mt-3 space-y-2 text-[0.92rem]">
            {NAV.map((n) => (
              <li key={n.href}>
                <a href={n.href} className="text-ink-soft hover:text-ink">
                  {n.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="md:col-span-5">
          <p className="font-medium text-ink">Onde estamos</p>
          <p className="mt-3 text-[0.92rem] text-ink-soft">{LINKS.address}</p>
          <div className="mt-5 flex gap-2">
            <a href={LINKS.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-gold">
              <InstaIcon />
            </a>
            <a href={LINKS.whatsapp} target="_blank" rel="noopener noreferrer" aria-label="WhatsApp" className="grid h-11 w-11 place-items-center rounded-full border border-line text-ink transition-colors hover:border-gold">
              <WhatsIcon />
            </a>
          </div>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-6xl px-5 py-6 text-[0.82rem] text-ink-soft md:px-8">
          © 2026 Taiza Estética &amp; Beleza · Site desenvolvido por <span className="font-medium text-ink">FLUXEN</span>
        </p>
      </div>
    </footer>
  );
}

/* ---------- WhatsApp flutuante ---------- */

export function WhatsAppFab() {
  return (
    <motion.a
      href={LINKS.whatsapp}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chamar no WhatsApp"
      className="fixed bottom-[max(1.1rem,env(safe-area-inset-bottom))] right-4 z-40 grid h-14 w-14 place-items-center rounded-full bg-[#25D366] text-white shadow-lift md:right-6"
    >
      <span className="pulse-ring absolute inset-0 rounded-full bg-[#25D366]" aria-hidden="true" />
      <WhatsIcon className="relative h-7 w-7" />
    </motion.a>
  );
}
