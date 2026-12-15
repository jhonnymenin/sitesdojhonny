import { useCallback, useEffect, useState } from "react";
import useEmblaCarousel from "embla-carousel-react";

import { participacoes, type Participacao } from "@/lib/imprensa";

function Seta({
  direcao,
  onClick,
  desabilitada,
}: {
  direcao: "anterior" | "proximo";
  onClick: () => void;
  desabilitada: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={desabilitada}
      aria-label={direcao === "anterior" ? "Vídeos anteriores" : "Próximos vídeos"}
      className="h-11 w-11 grid place-items-center border hairline text-gold transition-colors duration-300 hover:bg-gold/10 disabled:opacity-25 disabled:cursor-default disabled:hover:bg-transparent"
    >
      <span aria-hidden="true" className="text-lg leading-none">
        {direcao === "anterior" ? "←" : "→"}
      </span>
    </button>
  );
}

function Cartao({ item }: { item: Participacao }) {
  const [tocando, setTocando] = useState(false);

  return (
    <div className="min-w-0 flex-[0_0_86%] sm:flex-[0_0_52%] lg:flex-[0_0_34%] pl-6">
      <div className="h-full flex flex-col">
        <div className="relative aspect-video overflow-hidden border hairline bg-surface">
          {tocando ? (
            /*
             * O player só nasce no clique. Antes disso a página não fala com o
             * Google: um iframe do YouTube carregado de saída puxa ~1 MB de
             * script e grava cookie de rastreamento em quem só passou o olho —
             * e este site roda GTM, então isso acabaria na conta do cliente.
             * `youtube-nocookie` é o domínio sem cookie de publicidade.
             */
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${item.id}?autoplay=1&rel=0&modestbranding=1`}
              title={item.titulo}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="absolute inset-0 h-full w-full"
            />
          ) : (
            <button
              type="button"
              onClick={() => setTocando(true)}
              aria-label={`Assistir: ${item.titulo} — ${item.programa}`}
              className="group absolute inset-0 h-full w-full"
            >
              <img
                src={item.thumb}
                alt=""
                width={640}
                height={360}
                loading="lazy"
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
              <span className="absolute inset-0 grid place-items-center">
                <span className="h-14 w-14 rounded-full border border-gold/70 bg-black/40 backdrop-blur-sm grid place-items-center transition-colors duration-500 group-hover:bg-gold/90">
                  <span
                    aria-hidden="true"
                    className="ml-1 border-y-[9px] border-y-transparent border-l-[14px] border-l-gold transition-colors duration-500 group-hover:border-l-black"
                  />
                </span>
              </span>
              <span className="absolute bottom-3 right-3 px-2 py-1 text-[10px] tracking-[0.18em] bg-black/70 text-white/90">
                {item.duracao}
              </span>
            </button>
          )}
        </div>

        <span className="mt-5 block text-[10px] uppercase tracking-[0.28em] text-gold">
          {item.programa}
        </span>
        <h3 className="mt-3 font-display text-xl leading-snug text-foreground">{item.titulo}</h3>
      </div>
    </div>
  );
}

export function PressVideos() {
  const [emblaRef, embla] = useEmblaCarousel({ align: "start", containScroll: "trimSnaps" });
  const [podeVoltar, setPodeVoltar] = useState(false);
  const [podeAvancar, setPodeAvancar] = useState(false);

  const atualizar = useCallback(() => {
    if (!embla) return;
    setPodeVoltar(embla.canScrollPrev());
    setPodeAvancar(embla.canScrollNext());
  }, [embla]);

  useEffect(() => {
    if (!embla) return;
    atualizar();
    embla.on("select", atualizar).on("reInit", atualizar);
    return () => {
      embla.off("select", atualizar).off("reInit", atualizar);
    };
  }, [embla, atualizar]);

  return (
    <div className="mt-16">
      {/* O `-ml-6` cancela o `pl-6` de cada cartão: o primeiro encosta na margem. */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex -ml-6">
          {participacoes.map((item) => (
            <Cartao key={item.id} item={item} />
          ))}
        </div>
      </div>

      {/*
        No celular as setas ficam à ESQUERDA e abaixo do texto: o botão
        flutuante de áudio é fixo no canto inferior direito e cobria a seta
        "próximo", deixando-a inalcançável no toque.
      */}
      <div className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
        <p className="text-xs tracking-wide text-foreground/40">
          {participacoes.length} participações · arraste para ver todas
        </p>
        <div className="flex gap-px bg-[rgba(201,162,76,0.12)]">
          <Seta direcao="anterior" onClick={() => embla?.scrollPrev()} desabilitada={!podeVoltar} />
          <Seta direcao="proximo" onClick={() => embla?.scrollNext()} desabilitada={!podeAvancar} />
        </div>
      </div>
    </div>
  );
}
