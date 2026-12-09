import { ligado, rastrear, rastrearCustom } from "./meta-pixel";

/*
 * Leitura de funil: profundidade de scroll, tempo de atenção e seções vistas.
 *
 * Tudo aqui é só navegador e nada aqui é conversão. Serve para duas coisas:
 * ler onde a página perde a pessoa e montar público de remarketing ("quem
 * passou de 75%", "quem ficou mais de um minuto").
 *
 * Cada evento sai **uma vez por sessão**. Sem essa trava, quem rola a página
 * para cima e para baixo mandaria Scroll50 dez vezes, e o número viraria
 * medida de inquietação em vez de medida de interesse.
 */

const CHAVE = "meta-evt:";

function umaVezPorSessao(nome: string): boolean {
  try {
    if (sessionStorage.getItem(CHAVE + nome) !== null) return false;
    sessionStorage.setItem(CHAVE + nome, "1");
    return true;
  } catch {
    // Modo restrito / cookies bloqueados: melhor mandar do que não medir.
    return true;
  }
}

const PAGINA = "lp_elevation";

/** A seção que o briefing escolheu como "conteúdo visto" da campanha. */
const SECAO_VIEWCONTENT = "metodo";

/** Percentuais de scroll que viram evento, em ordem. */
const MARCOS_SCROLL = [25, 50, 75, 90] as const;

/** Segundos de aba ativa que viram evento. */
const MARCOS_TEMPO = [30, 60, 120] as const;

/**
 * Liga tudo e devolve a função que desliga.
 *
 * O retorno importa: em navegação client-side o componente remonta, e sem o
 * desligamento os listeners se acumulariam a cada volta para a home.
 */
export function iniciarComportamento(): () => void {
  if (!ligado() || typeof window === "undefined") return () => {};

  const limpezas: Array<() => void> = [];

  /* ── profundidade de scroll ── */
  let viewContentPorScroll = false;
  const aoRolar = () => {
    const alturaRolavel = document.documentElement.scrollHeight - window.innerHeight;
    // Página mais curta que a tela: não há scroll para medir.
    if (alturaRolavel <= 0) return;
    const pct = (window.scrollY / alturaRolavel) * 100;
    for (const marco of MARCOS_SCROLL) {
      if (pct >= marco && umaVezPorSessao(`Scroll${marco}`)) {
        rastrearCustom(`Scroll${marco}`, { page: PAGINA });
      }
    }
    /*
     * Plano B do ViewContent: se a seção do Método não existir na página — por
     * renomeação do id, por exemplo —, 50% de scroll vale como conteúdo visto.
     * Sem esse plano B uma troca de id derrubaria em silêncio o evento que a
     * campanha usa para montar público.
     */
    if (viewContentPorScroll && pct >= 50 && umaVezPorSessao("ViewContent")) {
      rastrear("ViewContent");
    }
  };

  /* ── seções vistas ── */
  const secoes = Array.from(document.querySelectorAll<HTMLElement>("section[id]"));
  viewContentPorScroll = !secoes.some((s) => s.id === SECAO_VIEWCONTENT);

  if (secoes.length > 0 && "IntersectionObserver" in window) {
    const observador = new IntersectionObserver(
      (entradas) => {
        for (const entrada of entradas) {
          if (!entrada.isIntersecting) continue;
          const id = (entrada.target as HTMLElement).id;

          if (umaVezPorSessao(`secao:${id}`)) {
            rastrearCustom("SecaoVista", { secao: id });
          }
          if (id === SECAO_VIEWCONTENT && umaVezPorSessao("ViewContent")) {
            rastrear("ViewContent");
          }
          observador.unobserve(entrada.target);
        }
      },
      /*
       * A seção conta como vista quando toca a faixa do meio da tela (os 20%
       * centrais) — e não quando uma fração dela aparece.
       *
       * A primeira versão usava `threshold: 0.35`, e a seção do Dr. nunca
       * disparava: ela é mais alta que a janela, então 35% dela nunca estão
       * visíveis ao mesmo tempo e o evento ficava impossível. Com a faixa, a
       * altura da seção deixa de importar.
       */
      { rootMargin: "-40% 0px -40% 0px", threshold: 0 },
    );
    secoes.forEach((s) => observador.observe(s));
    limpezas.push(() => observador.disconnect());
  }

  window.addEventListener("scroll", aoRolar, { passive: true });
  limpezas.push(() => window.removeEventListener("scroll", aoRolar));
  aoRolar();

  /* ── tempo de aba ativa ── */
  let acumulado = 0;
  let desde = document.visibilityState === "visible" ? Date.now() : 0;
  const timer = { id: undefined as number | undefined };

  const conferirTempo = () => {
    const ativo = acumulado + (desde ? Date.now() - desde : 0);
    for (const marco of MARCOS_TEMPO) {
      if (ativo >= marco * 1000 && umaVezPorSessao(`Time${marco}s`)) {
        rastrearCustom(`Time${marco}s`, { page: PAGINA });
      }
    }
  };

  /*
   * O relógio pausa quando a aba fica oculta. Medir tempo de parede contaria a
   * aba esquecida aberta a tarde inteira como leitura atenta, e "ficou 2
   * minutos na página" deixaria de significar qualquer coisa.
   */
  const aoTrocarVisibilidade = () => {
    if (document.visibilityState === "visible") {
      if (!desde) desde = Date.now();
    } else if (desde) {
      acumulado += Date.now() - desde;
      desde = 0;
    }
    conferirTempo();
  };

  document.addEventListener("visibilitychange", aoTrocarVisibilidade);
  timer.id = window.setInterval(conferirTempo, 1000);
  limpezas.push(() => {
    document.removeEventListener("visibilitychange", aoTrocarVisibilidade);
    if (timer.id !== undefined) window.clearInterval(timer.id);
  });

  return () => limpezas.forEach((f) => f());
}
