import { Reveal } from "./Reveal";
import { PressVideos } from "./PressVideos";
import { veiculosComprovados } from "@/lib/imprensa";

/*
 * Reconhecimento da imprensa.
 *
 * Até 15/12/2026 esta seção era um rascunho que foi ao ar: dezenove cards com
 * `href="#"` e títulos inventados ("Entrevista 1 —", "Reportagem 1 —"), e um
 * letreiro com doze veículos. Nenhum card levava a lugar nenhum.
 *
 * Agora ela mostra as participações em vídeo que existem de fato — ver
 * PressVideos.tsx, onde está a apuração — e o letreiro lista só os veículos
 * que esses vídeos comprovam.
 *
 * Saíram daqui, por falta de prova: Veja, Isto É, CNN · Sinais Vitais, Estado
 * de Minas, Correio Braziliense, UOL, Mariana Kotscho e Record · Fala Brasil.
 * Podem muito bem existir — matéria impressa, link de portal, vídeo no site da
 * emissora —, só não há nada no canal que as sustente. Quando o Dr. mandar os
 * links, voltam, com o link de verdade.
 */

export function Press() {
  return (
    <section id="press" className="py-32 border-y hairline bg-surface/30">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <div className="text-center max-w-2xl mx-auto">
          <Reveal>
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-10 bg-gold" />
              <span className="label-eyebrow text-[10px]">Nas Mídias</span>
              <span className="h-px w-10 bg-gold" />
            </div>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 className="mt-6 font-display font-light text-3xl sm:text-4xl leading-[1.05]">
              Reconhecimento da <span className="italic gradient-gold">imprensa</span> <br />e da
              comunidade científica
            </h2>
          </Reveal>
        </div>

        <div className="mt-16 overflow-hidden relative">
          <div className="absolute inset-y-0 left-0 w-32 bg-gradient-to-r from-[var(--surface)] to-transparent z-10" />
          <div className="absolute inset-y-0 right-0 w-32 bg-gradient-to-l from-[var(--surface)] to-transparent z-10" />
          {/*
            Com cinco nomes, duas cópias deixavam buraco no fim do laço em tela
            larga. Quatro cópias mantêm a fita contínua sem mudar a animação.
          */}
          <div className="flex gap-16 animate-marquee w-max items-center">
            {[
              ...veiculosComprovados,
              ...veiculosComprovados,
              ...veiculosComprovados,
              ...veiculosComprovados,
            ].map((o, i) => (
              <div
                key={i}
                className="font-display italic text-2xl text-foreground/40 hover:text-gold transition-colors duration-500 whitespace-nowrap"
              >
                {o}
              </div>
            ))}
          </div>
        </div>

        <Reveal delay={0.15}>
          <PressVideos />
        </Reveal>
      </div>
    </section>
  );
}
