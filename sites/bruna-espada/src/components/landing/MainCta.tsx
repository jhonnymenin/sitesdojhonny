import { Cta, Eyebrow, Reveal } from "./ui";
import retratoAvaliacao from "@/assets/bruna-avaliacao.webp";

/*
 * A seção era uma coluna única centralizada — texto, texto e botão. Com o
 * retrato ela vira duas colunas no desktop, com o texto alinhado à esquerda:
 * é a mesma gramática do herói (texto à esquerda, foto à direita) e fecha a
 * página do jeito que ela abriu.
 *
 * No celular a foto vai para DEPOIS do texto e antes do botão. Posta antes,
 * ela empurraria a chamada e o botão para fora da primeira tela, e esta é a
 * seção que existe para converter.
 */
export function MainCta() {
  return (
    <section className="bg-cream py-24 md:py-36">
      <div className="mx-auto grid max-w-[1400px] items-center gap-12 px-6 md:px-10 lg:grid-cols-[1.05fr_0.95fr] lg:gap-20">
        <div className="order-1 text-center lg:text-left">
          <Reveal>
            <Eyebrow>Agende sua avaliação</Eyebrow>
            <h2 className="mt-6 text-[2.1rem] leading-[1.12] text-ink sm:text-[3.1rem]">
              Você não precisa escolher um procedimento.
              <span className="mt-3 block italic text-gold">
                Precisa começar pela avaliação certa.
              </span>
            </h2>
          </Reveal>

          <Reveal delay={120}>
            <div className="mx-auto mt-10 max-w-xl space-y-6 text-[1.0625rem] leading-[1.8] text-graphite lg:mx-0">
              <p>
                Se existe algo na sua sobrancelha, pele ou aparência que incomoda você, o primeiro
                passo é entender o que realmente pode ser feito.
              </p>
              <p>Converse com nossa equipe e agende sua avaliação.</p>
            </div>
          </Reveal>

          <Reveal delay={180}>
            <p className="mx-auto mt-12 max-w-lg font-display text-2xl italic leading-[1.4] text-ink sm:text-[1.75rem] lg:mx-0">
              A partir daí, construímos juntas o melhor caminho para você.
            </p>
            <div className="mt-12 flex justify-center lg:justify-start">
              <Cta className="w-full sm:w-auto sm:px-14">Agendar minha avaliação pelo WhatsApp</Cta>
            </div>
          </Reveal>
        </div>

        <Reveal delay={240} className="order-2">
          <div className="relative mx-auto max-w-[460px] lg:max-w-none">
            <div
              aria-hidden="true"
              className="absolute -right-4 -top-4 h-full w-full border border-gold/30 md:-right-6 md:-top-6"
            />
            <img
              src={retratoAvaliacao}
              alt="Bruna Espada sentada, de terno branco, no ateliê"
              width={939}
              height={1400}
              loading="lazy"
              className="relative h-[52vh] min-h-[340px] w-full object-cover object-top lg:h-[66vh]"
            />
          </div>
        </Reveal>
      </div>
    </section>
  );
}
