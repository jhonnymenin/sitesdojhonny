import { useEffect } from "react";
import { initPixel, META_PIXEL_ID } from "@/lib/meta-pixel";
import { iniciarComportamento } from "@/lib/meta-comportamento";

/**
 * Carrega o pixel da Meta e a leitura de funil, só nos domínios de produção.
 *
 * A ordem importa: o `fbq` precisa existir antes de scroll ou seção disparar
 * evento, senão os primeiros marcos se perdem em silêncio.
 */
export function MetaPixel() {
  useEffect(() => {
    initPixel();
    return iniciarComportamento();
  }, []);

  return null;
}

/**
 * O `<noscript>` do pixel, para quem navega com JavaScript desligado.
 *
 * Renderizado no servidor **sem a trava de domínio** — de propósito, e sem
 * risco: o navegador só busca a imagem dentro de um `<noscript>` quando o
 * JavaScript está desligado. Em desenvolvimento, em preview e nos testes
 * automatizados o JS está sempre ligado, então esta imagem nunca é carregada
 * nesses ambientes. Pôr a trava aqui não protegeria nada e quebraria o único
 * caso em que ele serve: a trava roda no cliente, e quem está sem JavaScript
 * não executa código nenhum para decidir.
 */
export function MetaPixelNoScript() {
  return (
    <noscript>
      <img
        height="1"
        width="1"
        style={{ display: "none" }}
        alt=""
        src={`https://www.facebook.com/tr?id=${META_PIXEL_ID}&ev=PageView&noscript=1`}
      />
    </noscript>
  );
}
