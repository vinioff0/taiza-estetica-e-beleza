import { ArrowRight, CalendarDays, Clock3, ListChecks, Send } from "lucide-react";
import { Brush, Reveal } from "./ui";

const PASSOS = [
  { icon: ListChecks, title: "Escolha os serviços", text: "Pode somar mais de um. O valor total aparece na hora." },
  { icon: CalendarDays, title: "Escolha o dia", text: "De segunda a sábado, nos próximos dois meses." },
  { icon: Clock3, title: "Escolha o horário livre", text: "Você só vê os horários que cabem no seu atendimento." },
  { icon: Send, title: "Confirme pelo WhatsApp", text: "A mensagem já vai pronta. A Taiza confirma e pronto." },
];

/** Faixa que explica o agendamento e leva para a página /agendar/. */
export default function ComoAgendar() {
  return (
    <section id="agendar" aria-labelledby="ag-titulo" className="relative overflow-hidden bg-nude-soft py-20 md:py-28">
      <svg aria-hidden="true" className="pointer-events-none absolute -right-24 top-10 h-[420px] w-[420px] text-gold/40" viewBox="0 0 200 200" fill="none">
        <circle cx="100" cy="100" r="98" stroke="currentColor" strokeWidth="0.5" />
        <circle cx="100" cy="100" r="78" stroke="currentColor" strokeWidth="0.5" />
        <circle cx="100" cy="100" r="58" stroke="currentColor" strokeWidth="0.5" />
      </svg>
      <div className="relative mx-auto grid max-w-6xl grid-cols-1 gap-12 px-5 md:px-8 lg:grid-cols-12 lg:items-center lg:gap-16">
        <Reveal className="lg:col-span-5">
          <h2 id="ag-titulo" className="text-[2.5rem] sm:text-[3.2rem]">
            Agende <Brush>sozinha,</Brush> sem troca de mensagens
          </h2>
          <p className="mt-5 max-w-md text-ink-soft">
            Em menos de 1 minuto você escolhe o serviço, o dia e o horário livre. Sem esperar resposta, a qualquer hora.
          </p>
          <a href="/agendar/" className="btn btn-primary mt-8 !min-h-[56px] !px-8 !text-[1rem]">
            Escolher meu horário <ArrowRight className="h-4 w-4" />
          </a>
        </Reveal>

        <ol className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:col-span-7">
          {PASSOS.map(({ icon: Icon, title, text }, i) => (
            <Reveal as="li" key={title} delay={i * 0.08} className="relative rounded-[22px] border border-line bg-paper p-6">
              <div className="flex items-center justify-between">
                <span className="grid h-11 w-11 place-items-center rounded-full border border-gold/60 text-gold-deep">
                  <Icon className="h-5 w-5" strokeWidth={1.4} />
                </span>
                <span className="tnum font-display text-[2rem] leading-none text-nude" aria-hidden="true">
                  {i + 1}
                </span>
              </div>
              <h3 className="mt-5 font-sans text-[1.02rem] font-semibold tracking-normal text-ink">
                <span className="sr-only">Passo {i + 1}: </span>
                {title}
              </h3>
              <p className="mt-1.5 text-[0.93rem] text-ink-soft">{text}</p>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  );
}
