import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import Header from "./components/Header";
import Hero from "./components/Hero";
import Diferenciais from "./components/Diferenciais";
import Servicos from "./components/Servicos";
import ComoAgendar from "./components/ComoAgendar";
import Sobre from "./components/Sobre";
import Avaliacoes from "./components/Avaliacoes";
import { Galeria, MaryKay, Contato, CtaFinal, Footer, WhatsAppFab } from "./components/Secoes";
import { serviceById, totals, totalLabel } from "./data/services";
import { cart, agendarHref } from "./lib/cart";

export default function App() {
  // serviços marcados com "+" ficam guardados para a página de agendamento
  const [selected, setSelected] = useState(() => cart.get().filter((id) => serviceById[id]));
  useEffect(() => cart.set(selected), [selected]);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  const bookOne = (id) => {
    const next = selected.includes(id) ? selected : [...selected, id];
    cart.set(next);
    window.location.href = agendarHref({ servicos: [id] });
  };

  // links como /#servicos: rola até a seção depois que a página monta
  useEffect(() => {
    if (!window.location.hash) return;
    const id = window.location.hash.slice(1);
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView());
  }, []);

  const t = totals(selected);

  return (
    <MotionConfig reducedMotion="user">
      <Header />
      <main>
        <Hero />
        <Diferenciais />
        <Servicos selected={selected} onToggle={toggle} onBookOne={bookOne} />
        <ComoAgendar />
        <Sobre />
        <Avaliacoes />
        <Galeria />
        <MaryKay />
        <Contato />
        <CtaFinal />
      </main>
      <Footer />

      {/* serviços escolhidos com "+": atalho para continuar o agendamento */}
      <AnimatePresence>
        {selected.length > 0 && (
          <motion.a
            href="/agendar/"
            initial={{ y: 90, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 90, opacity: 0 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="fixed bottom-[max(1.1rem,env(safe-area-inset-bottom))] left-4 right-[5.5rem] z-40 flex h-14 items-center justify-between gap-3 rounded-full bg-ink pl-5 pr-2 text-cream shadow-lift md:left-auto md:right-24 md:w-[380px]"
          >
            <span className="min-w-0">
              <span className="block text-[0.72rem] uppercase tracking-[0.12em] text-nude">
                {selected.length} {selected.length > 1 ? "serviços" : "serviço"}
              </span>
              <span className="tnum block truncate font-display text-[1.2rem] leading-tight">{totalLabel(t)}</span>
            </span>
            <span className="flex h-10 shrink-0 items-center gap-1.5 rounded-full bg-rose-deep px-4 text-[0.88rem] font-medium">
              Agendar <ArrowRight className="h-4 w-4" />
            </span>
          </motion.a>
        )}
      </AnimatePresence>

      <WhatsAppFab />
    </MotionConfig>
  );
}
