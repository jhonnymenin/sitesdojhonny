/*
 * API de Conversões da Meta — lado servidor.
 *
 * Por que existe: o pixel sozinho vive no navegador, e navegador bloqueia
 * pixel. Safari e qualquer bloqueador cortam o `fbevents.js`, e nesses casos o
 * clique no WhatsApp acontece sem a Meta saber — a campanha de Leads otimiza
 * às cegas. O mesmo evento, repetido pelo servidor com o MESMO `event_id`,
 * chega mesmo quando o do navegador não chega, e quando os dois chegam a Meta
 * descarta um (deduplicação).
 *
 * **O token mora só em variável de ambiente.** Este repositório é público.
 * Sem `META_CAPI_TOKEN` configurado na Vercel, a função não manda nada e
 * devolve 204: o site continua funcionando e o pixel do navegador continua
 * medindo, apenas sem o reforço do servidor.
 */

const VERSAO_API = "v23.0";

/** Mesmo pixel do navegador. Ver src/lib/meta-pixel.ts. */
const PIXEL_ID = "512843985159665";

/** Os únicos eventos aceitos, e o `custom_data` fixo de cada um. */
const EVENTOS: Record<string, Record<string, string> | undefined> = {
  PageView: undefined,
  ViewContent: { content_name: "lp_metodo_elevation", content_category: "procedimento" },
  Contact: { content_name: "whatsapp_lp_elevation", content_category: "avaliacao" },
};

/*
 * É site de saúde: nada que descreva a condição, a queixa ou o procedimento
 * desejado da pessoa pode sair daqui. A defesa não é "tomar cuidado ao chamar"
 * — é estrutural: o `custom_data` vem da tabela acima, pelo nome do evento, e
 * o que o navegador mandar nesse campo é simplesmente ignorado. Nenhuma
 * alteração na página consegue injetar parâmetro novo sem passar por aqui.
 */

const HOSTS_PERMITIDOS = ["felipe.on-dig.online"];

type Corpo = {
  event_name?: unknown;
  event_id?: unknown;
  event_time?: unknown;
  event_source_url?: unknown;
  fbp?: unknown;
  fbc?: unknown;
};

function texto(v: unknown, max = 512): string {
  return typeof v === "string" ? v.slice(0, max) : "";
}

/**
 * O IP de quem visitou, não o da função.
 *
 * `x-forwarded-for` chega como lista, "cliente, proxy1, proxy2": o primeiro é o
 * visitante. Pegar o último entregaria à Meta o IP da infraestrutura da Vercel
 * em todos os eventos, o que estragaria a correspondência em vez de melhorá-la.
 */
function ipDoVisitante(h: Headers): string {
  const xff = h.get("x-forwarded-for");
  if (xff) return xff.split(",")[0]!.trim();
  return h.get("x-real-ip") ?? "";
}

export function ehRotaCapi(url: URL): boolean {
  return url.pathname === "/api/meta-eventos";
}

export async function tratarEventoCapi(request: Request): Promise<Response> {
  if (request.method !== "POST") {
    return new Response(null, { status: 405, headers: { allow: "POST" } });
  }

  const token = process.env["META_CAPI_TOKEN"] ?? "";
  if (token === "") {
    // Nada configurado: não é erro, é a API de Conversões desligada.
    return new Response(null, { status: 204 });
  }

  let corpo: Corpo;
  try {
    corpo = (await request.json()) as Corpo;
  } catch {
    return new Response(null, { status: 400 });
  }

  const nome = texto(corpo.event_name, 32);
  if (!(nome in EVENTOS)) return new Response(null, { status: 400 });

  const eventId = texto(corpo.event_id, 64);
  if (eventId === "") return new Response(null, { status: 400 });

  // A URL de origem é conferida: um evento vindo de outro domínio não é nosso.
  let origem = texto(corpo.event_source_url, 1024);
  try {
    if (!HOSTS_PERMITIDOS.includes(new URL(origem).hostname)) origem = "";
  } catch {
    origem = "";
  }
  if (origem === "") return new Response(null, { status: 400 });

  const agora = Math.floor(Date.now() / 1000);
  const enviadoEm = typeof corpo.event_time === "number" ? Math.floor(corpo.event_time) : agora;
  // A Meta recusa evento com mais de 7 dias ou no futuro; relógio de visitante erra.
  const quando = Math.abs(agora - enviadoEm) > 6 * 24 * 60 * 60 ? agora : enviadoEm;

  const dadosUsuario: Record<string, string> = {
    client_user_agent: texto(request.headers.get("user-agent"), 512),
  };
  const ip = ipDoVisitante(request.headers);
  if (ip !== "") dadosUsuario["client_ip_address"] = ip;
  const fbp = texto(corpo.fbp, 128);
  if (fbp !== "") dadosUsuario["fbp"] = fbp;
  const fbc = texto(corpo.fbc, 512);
  if (fbc !== "") dadosUsuario["fbc"] = fbc;

  const payload: Record<string, unknown> = {
    data: [
      {
        event_name: nome,
        event_time: quando,
        event_id: eventId,
        event_source_url: origem,
        action_source: "website",
        user_data: dadosUsuario,
        ...(EVENTOS[nome] ? { custom_data: EVENTOS[nome] } : {}),
      },
    ],
  };

  /* Código de teste do Gerenciador de Eventos. Sai do ar removendo a env. */
  const codigoTeste = process.env["META_CAPI_TEST_CODE"] ?? "";
  if (codigoTeste !== "") payload["test_event_code"] = codigoTeste;

  try {
    const resposta = await fetch(
      `https://graph.facebook.com/${VERSAO_API}/${PIXEL_ID}/events?access_token=${encodeURIComponent(token)}`,
      {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      },
    );
    if (!resposta.ok) {
      /*
       * O corpo do erro da Meta vai só para o log da Vercel, nunca para a
       * resposta: ele repete trechos da requisição e pode citar o token.
       */
      console.error(`CAPI ${nome} falhou: ${resposta.status} ${await resposta.text()}`);
      return new Response(null, { status: 502 });
    }
  } catch (erro) {
    console.error("CAPI indisponível", erro);
    return new Response(null, { status: 502 });
  }

  return new Response(null, { status: 204 });
}
