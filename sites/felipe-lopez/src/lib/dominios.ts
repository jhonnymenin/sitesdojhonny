/*
 * Os domínios em que este site responde.
 *
 * Hoje é um só. A lista existe mesmo assim porque é dela que o pixel depende
 * para decidir se pode disparar, e porque no dr-rahal o mesmo controle estava
 * duplicado em dois arquivos: um domínio ficou de fora de uma das cópias e a
 * tag simplesmente não carregava naquele endereço, sem erro nenhum aparecendo.
 *
 * **Ao acrescentar domínio na Vercel, acrescentar aqui.** É o único lugar.
 */
export const HOSTS_DE_PRODUCAO = ["felipe.on-dig.online"];

/**
 * True quando o código está rodando num domínio de produção.
 *
 * Sempre false no servidor e em qualquer ambiente que não seja um dos domínios
 * acima — localhost e os previews da Vercel incluídos. É o que impede que um
 * `npm run dev` mande evento para a conta de anúncios real do cliente.
 */
export function emProducao(): boolean {
  if (typeof window === "undefined") return false;
  return HOSTS_DE_PRODUCAO.includes(window.location.hostname);
}
