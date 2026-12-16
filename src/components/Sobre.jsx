import { ImageIcon } from "lucide-react";
import { Brush, Reveal, Photo } from "./ui";
import { PHOTOS } from "../lib/site";

export default function Sobre() {
  return (
    <section id="sobre" aria-labelledby="sobre-titulo" className="py-20 md:py-28">
      <div className="mx-auto grid max-w-6xl items-center gap-12 px-5 md:px-8 grid-cols-1 lg:grid-cols-12 lg:gap-16">
        <Reveal className="relative lg:col-span-5">
          {/* Espaço para a foto da Taiza: troque o bloco abaixo por
              <img src="/taiza.jpg" alt="Taiza, dona do espaço" className="h-full w-full object-cover" /> */}
          <div className="relative aspect-[4/5] overflow-hidden rounded-[28px] bg-nude-soft">
            <Photo
              id={PHOTOS.salon}
              alt="Cantinho de atendimento em tons de rosa, com cadeira e espelho"
              w={640}
              h={800}
              sizes="(min-width: 1024px) 420px, 100vw"
              className="h-full w-full object-cover opacity-90"
            />
            <div className="absolute inset-x-4 bottom-4 flex items-center gap-2 rounded-2xl bg-paper/85 px-4 py-3 text-[0.82rem] text-ink-soft backdrop-blur">
              <ImageIcon className="h-4 w-4 text-gold-deep" strokeWidth={1.5} /> Espaço reservado para a foto da Taiza
            </div>
          </div>
          <div className="absolute -right-3 -top-5 rotate-[-6deg] rounded-full border border-gold bg-paper px-4 py-2 text-[0.78rem] font-medium text-gold-deep shadow-soft sm:-right-6">
            Empresa de empreendedoras
          </div>
        </Reveal>

        <Reveal delay={0.1} className="lg:col-span-7">
          <h2 id="sobre-titulo" className="text-[2.4rem] sm:text-[3rem]">
            Prazer, eu sou a <Brush>Taiza</Brush>
          </h2>
          <div className="mt-6 max-w-[36rem] space-y-4 text-[1.04rem] leading-relaxed text-ink-soft">
            <p>
              Sou empreendedora e apaixonada por cuidar da autoestima das minhas clientes. Para mim, cada atendimento é um
              momento só seu: com tempo, atenção e o cuidado de quem faz o que ama.
            </p>
            <p>
              Trabalho com <strong className="font-medium text-ink">hora marcada</strong> e atendimento personalizado. Assim
              você não espera, eu não corro, e o resultado sai do jeito que você merece.
            </p>
            <p>
              O espaço foi pensado para o seu conforto e a sua privacidade: limpo, organizado, tranquilo e discreto, no
              Jardim Atlântico.
            </p>
          </div>
          <p className="mt-8 font-display text-[2rem] italic text-rose-deep">Taiza</p>
        </Reveal>
      </div>
    </section>
  );
}
