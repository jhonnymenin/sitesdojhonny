/**
 * Matérias sobre o Dr. Rahal publicadas fora daqui.
 *
 * Isto não é o blog: são textos de terceiros, escritos por outras redações.
 * Por isso vivem numa lista própria, com o veículo em destaque e link que
 * abre fora — nunca misturados aos artigos do Dr., que são autorais. A mesma
 * regra vale aqui e na seção de vídeos: cada item nomeia a fonte, e só entra
 * o que tem link que comprove.
 *
 * Enviadas pela Camila (ON) em 16/12/2026. As três foram abertas e conferidas:
 * todas citam o Dr. Rahal no corpo do texto.
 *
 * As URLs são as canônicas. A da Mariana Kotscho chegou em versão AMP
 * (`/amp/…`), que é uma cópia do Google para celular: além de dar URL
 * duplicada, ela pode sair do ar sem aviso. Guardamos a original.
 */
export interface Materia {
  veiculo: string;
  /** ISO, para `datetime`. A exibição é derivada daqui. */
  data: string;
  titulo: string;
  resumo: string;
  url: string;
}

export const materias: Materia[] = [
  {
    veiculo: "Márcia Dantas News",
    data: "2026-12-08",
    titulo:
      "Técnica que usa calor para destruir tumores da tireoide dispensa cortes e evita cicatriz no pescoço",
    resumo: "Alternativa minimamente invasiva que preserva a glândula e permite alta no mesmo dia.",
    url: "https://marciadantasnews.com.br/tecnica-que-usa-calor-para-destruir-tumores-da-tireoide-dispensa-cortes-e-evita-cicatriz-no-pescoco/",
  },
  {
    veiculo: "Mariana Kotscho · UOL",
    data: "2026-12-07",
    titulo:
      "Cansaço de fim de ano ou problema na tireoide? Sintomas podem passar despercebidos em meio à correria de dezembro",
    resumo:
      "Fadiga, alterações de peso, queda de cabelo e oscilações de humor podem indicar disfunção hormonal.",
    url: "https://marianakotscho.uol.com.br/saude/cansaco-de-fim-de-ano-ou-problema-na-tireoide-sintomas-podem-passar-despercebidos-em-meio-a-correria-de-dezembro.html",
  },
  {
    veiculo: "R7 · Viva a Vida",
    data: "2026-12-05",
    titulo: "Perfume no pescoço causa câncer? Entenda o que diz a ciência",
    resumo:
      "Especialista em tireoide esclarece se as substâncias das fragrâncias oferecem risco à saúde.",
    url: "https://entretenimento.r7.com/vivaavida/prisma/rafael-ferraz/perfume-no-pescoco-causa-cancer-entenda-o-que-diz-a-ciencia-05122026/",
  },
];

const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/**
 * "2026-12-08" → "8 de dezembro de 2026".
 *
 * A data é montada na mão, sem `new Date`: `new Date("2026-12-08")` é lido como
 * UTC e, no fuso de Brasília, volta um dia — a matéria apareceria com a data
 * errada, e o leitor não teria como saber.
 */
export function dataPorExtenso(iso: string): string {
  const [ano, mes, dia] = iso.split("-").map(Number);
  return `${dia} de ${MESES[(mes ?? 1) - 1]} de ${ano}`;
}
