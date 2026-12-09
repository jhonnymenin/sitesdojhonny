import { emProducao } from "./dominios";

/*
 * Meta Pixel (navegador) do Método Elevation.
 *
 * O ID do pixel não é segredo — ele aparece no HTML de qualquer site que rode
 * pixel. O **token** da Conversions API é, e por isso não existe neste arquivo
 * nem em nenhum outro do repositório: o `sitesdojhonny` é público, e o token
 * só é lido no servidor, a partir de variável de ambiente. Ver server.ts.
 *
 * O carregamento é preso aos domínios de produção de propósito. Sem a trava,
 * um `npm run dev` ou um preview da Vercel já contaria PageView na conta real
 * e sujaria o público de remarketing com visitas que nunca existiram.
 */

/** Pixel do Dr. Luís Felipe Lopez, enviado pelo Jhonny em 09/12/2026. */
const PIXEL_ID = "512843985159665";

/** Caminho do nosso endpoint que repassa o evento à API de Conversões. */
const ENDPOINT_CAPI = "/api/meta-eventos";

/**
 * `VITE_META_PIXEL_ID` tem prioridade: serve para testar com um ID falso e para
 * desligar tudo (basta definir vazio no painel da Vercel) sem deploy de código.
 */
const ID_DO_ENV = (import.meta.env["VITE_META_PIXEL_ID"] as string | undefined) ?? "";

export function idParaEsteAmbiente(): string {
  if (ID_DO_ENV !== "") return ID_DO_ENV;
  if (typeof window === "undefined") return "";
  return emProducao() ? PIXEL_ID : "";
}

/** O id que o `<noscript>` precisa renderizar no servidor. Ver MetaPixel.tsx. */
export const META_PIXEL_ID = PIXEL_ID;

/** True quando o pixel está ligado neste ambiente. */
export function ligado(): boolean {
  return typeof window !== "undefined" && idParaEsteAmbiente() !== "";
}

type Fbq = {
  (...args: unknown[]): void;
  queue?: unknown[];
  callMethod?: (...args: unknown[]) => void;
  push?: unknown;
  loaded?: boolean;
  version?: string;
};

declare global {
  interface Window {
    fbq?: Fbq;
    _fbq?: Fbq;
  }
}

/* ─────────── cookies de atribuição ─────────── */

function lerCookie(nome: string): string {
  if (typeof document === "undefined") return "";
  const achado = document.cookie.split("; ").find((c) => c.startsWith(`${nome}=`));
  return achado ? decodeURIComponent(achado.slice(nome.length + 1)) : "";
}

/**
 * Garante o `_fbc` quando a pessoa chega com `fbclid` na URL.
 *
 * O `fbevents.js` faz isso sozinho, mas só depois de carregar — e um clique no
 * WhatsApp nos primeiros segundos sairia sem `_fbc`, ou seja, sem ligação com o
 * anúncio que pagou aquela visita. Escrever o cookie antes do `init` fecha essa
 * janela. O formato é o que a Meta documenta: `fb.1.<timestamp>.<fbclid>`.
 */
function garantirFbc(): void {
  if (typeof window === "undefined") return;
  const fbclid = new URLSearchParams(window.location.search).get("fbclid");
  if (!fbclid || lerCookie("_fbc") !== "") return;
  const valor = `fb.1.${Date.now()}.${fbclid}`;
  // 90 dias é a validade que a própria Meta usa para o _fbc.
  document.cookie = `_fbc=${valor}; path=/; max-age=${90 * 24 * 60 * 60}; SameSite=Lax`;
}

/* ─────────── inicialização ─────────── */

/**
 * Injeta o snippet oficial uma única vez e manda o PageView.
 *
 * É o mesmo código que a Meta distribui, só reescrito como função em vez de
 * IIFE minificada: cria a fila `fbq`, que guarda as chamadas feitas antes de o
 * script externo chegar, e só depois busca o `fbevents.js`.
 *
 * A correspondência avançada **automática** não se liga por código: é um botão
 * no Gerenciador de Eventos, em Configurações do pixel. Esta página não tem
 * formulário, então não há correspondência manual a mandar — e não deveria
 * haver, porque dado de paciente não entra em parâmetro de pixel.
 */
export function initPixel(): void {
  const id = idParaEsteAmbiente();
  if (id === "" || typeof window === "undefined") return;
  // Já carregado — acontece em navegação client-side, que remonta o componente.
  if (window.fbq?.loaded) return;

  garantirFbc();

  if (!window.fbq) {
    const fbq: Fbq = function (...args: unknown[]) {
      if (fbq.callMethod) fbq.callMethod(...args);
      else fbq.queue?.push(args);
    } as Fbq;
    fbq.queue = [];
    fbq.push = fbq;
    fbq.loaded = true;
    fbq.version = "2.0";
    window.fbq = fbq;
    window._fbq = fbq;

    const script = document.createElement("script");
    script.async = true;
    script.src = "https://connect.facebook.net/en_US/fbevents.js";
    document.head.appendChild(script);
  }

  window.fbq("init", id);
  rastrear("PageView");
}

/* ─────────── envio de eventos ─────────── */

/** Os três eventos que também vão pelo servidor. Nada fora desta lista. */
const EVENTOS_PADRAO = {
  PageView: undefined,
  ViewContent: { content_name: "lp_metodo_elevation", content_category: "procedimento" },
  Contact: { content_name: "whatsapp_lp_elevation", content_category: "avaliacao" },
} as const;

export type EventoPadrao = keyof typeof EVENTOS_PADRAO;

function novoEventId(): string {
  const c = globalThis.crypto;
  if (c && "randomUUID" in c) return c.randomUUID();
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

/**
 * Avisa o nosso servidor, que repassa o mesmo evento à API de Conversões.
 *
 * Usa `sendBeacon` porque o Contact dispara **junto com uma navegação**: um
 * `fetch` comum é cancelado quando a aba troca de página, e o evento se perde
 * justamente no clique que mais importa. O beacon é entregue pelo navegador
 * mesmo depois de a página sair.
 *
 * O corpo leva só o indispensável. Quem decide o `custom_data` é o servidor, a
 * partir do nome do evento — assim nenhum parâmetro de conteúdo pode ser
 * injetado daqui, o que mantém a regra de não trafegar dado de saúde.
 */
function enviarCorpo(corpo: string): void {
  try {
    const blob = new Blob([corpo], { type: "application/json" });
    if (navigator.sendBeacon?.(ENDPOINT_CAPI, blob)) return;
  } catch {
    /* cai no fetch abaixo */
  }
  void fetch(ENDPOINT_CAPI, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: corpo,
    keepalive: true,
  }).catch(() => {
    /* medir não pode atrapalhar converter */
  });
}

/**
 * Espera o `_fbp` aparecer, no máximo ~2s.
 *
 * Quem cria esse cookie é o `fbevents.js`, que chega depois do nosso código.
 * O PageView é mandado no mesmo instante do `init`, então sem esta espera ele
 * sairia para o servidor sem `_fbp` — justamente o parâmetro que liga a visita
 * ao navegador da pessoa. Era o pior caso possível: o evento mais frequente
 * seria também o de pior correspondência.
 *
 * Só o PageView espera. Contact e ViewContent acontecem bem depois do load,
 * quando o cookie já existe, e o Contact ainda compete com a navegação.
 */
function quandoHouverFbp(acao: () => void): void {
  const limite = Date.now() + 2000;
  const tentar = () => {
    if (lerCookie("_fbp") !== "" || Date.now() > limite) acao();
    else window.setTimeout(tentar, 100);
  };
  tentar();
}

function avisarServidor(evento: EventoPadrao, eventId: string): void {
  const montar = () =>
    JSON.stringify({
      event_name: evento,
      event_id: eventId,
      event_time: Math.floor(Date.now() / 1000),
      event_source_url: window.location.href,
      fbp: lerCookie("_fbp"),
      fbc: lerCookie("_fbc"),
    });

  if (evento === "PageView") quandoHouverFbp(() => enviarCorpo(montar()));
  else enviarCorpo(montar());
}

/**
 * Manda um evento padrão pelos dois caminhos com o MESMO `event_id`.
 *
 * O id compartilhado é o que faz a Meta tratar navegador e servidor como um
 * evento só. Sem ele, cada conversão apareceria em dobro e o custo por
 * resultado da campanha sairia pela metade do real.
 */
export function rastrear(evento: EventoPadrao): void {
  if (!ligado() || !window.fbq) return;
  const eventId = novoEventId();
  try {
    window.fbq("track", evento, EVENTOS_PADRAO[evento], { eventID: eventId });
  } catch {
    /* ignorado de propósito */
  }
  avisarServidor(evento, eventId);
}

/**
 * Evento personalizado, só no navegador.
 *
 * Scroll, tempo e seção vista servem para ler funil e montar público de
 * remarketing; não são conversão e não precisam de servidor — por isso também
 * não têm `event_id`.
 */
export function rastrearCustom(evento: string, dados?: Record<string, string>): void {
  if (!ligado() || !window.fbq) return;
  try {
    window.fbq("trackCustom", evento, dados);
  } catch {
    /* ignorado de propósito */
  }
}
