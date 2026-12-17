import { materias } from "@/content/materias";

import thumbRTDSusjtfO8 from "../assets/imprensa/RTDSusjtfO8.webp";
import thumbk9YcnvdSNi8 from "../assets/imprensa/k9YcnvdSNi8.webp";
import thumbNOSTABgfKYU from "../assets/imprensa/NOSTABgfKYU.webp";
import thumbFDXFfWfbkk0 from "../assets/imprensa/FDXFfWfbkk0.webp";
import thumbZHmnU41ezA4 from "../assets/imprensa/ZHmnU41ezA4.webp";
import thumbL7xPJVymEuE from "../assets/imprensa/L7xPJVymEuE.webp";
import thumb8fgVe86ChIY from "../assets/imprensa/8fgVe86ChIY.webp";
import thumbJD9eBZZQsSU from "../assets/imprensa/JD9eBZZQsSU.webp";
import thumbXnAGQ3UJqWQ from "../assets/imprensa/XnAGQ3UJqWQ.webp";
import thumbJx1rngWxpJ0 from "../assets/imprensa/Jx1rngWxpJ0.webp";
import thumbQuJEJkZkfTM from "../assets/imprensa/QuJEJkZkfTM.webp";
import thumbNh8qCqQpPFc from "../assets/imprensa/Nh8qCqQpPFc.webp";
import thumbR7GdR6ZD5k from "../assets/imprensa/R7G-dR6ZD5k.webp";

/*
 * Participações do Dr. Rahal na imprensa, em vídeo.
 *
 * Os treze itens abaixo foram conferidos um a um na descrição do próprio
 * vídeo em 15/12/2026: só entra aqui o que diz, com todas as letras, de que
 * programa é o trecho. O canal tem trinta vídeos, mas dezessete são conteúdo
 * próprio dele — e esses não são "reconhecimento da imprensa".
 *
 * A seção antes prometia doze veículos em cards com `href="#"` e títulos de
 * rascunho ("Entrevista 1 —"). Seis desses veículos não têm nenhum vídeo que
 * os comprove. Numa página de médico, nome de veículo é credencial: o que não
 * se sustenta saiu.
 */
export type Participacao = {
  id: string;
  programa: string;
  titulo: string;
  duracao: string;
  thumb: string;
};

/*
 * A ordem não é cronológica: os quatro programas distintos vêm primeiro.
 * Os nove trechos do Você Bonita são o grosso do material, e abrir com eles
 * faria o carrossel parecer um programa só repetido nove vezes.
 */
export const participacoes: Participacao[] = [
  {
    id: "k9YcnvdSNi8",
    programa: "Revista Oeste · Oeste com Elas",
    titulo: "Revolução no tratamento do câncer de tireoide sem cirurgia",
    duracao: "4:59",
    thumb: thumbk9YcnvdSNi8,
  },
  {
    id: "RTDSusjtfO8",
    // Título corrigido: no YouTube está "despensa". O erro é de lá, mas numa
    // página de autoridade médica ele é lido como descuido nosso.
    programa: "SBT Brasil",
    titulo: "A técnica que dispensa a cirurgia",
    duracao: "2:16",
    thumb: thumbRTDSusjtfO8,
  },
  {
    id: "NOSTABgfKYU",
    // No YouTube o título é o nome do arquivo, em caixa alta.
    programa: "Record · Tha Com Tudo",
    titulo: "A borboleta do equilíbrio",
    duracao: "1:31",
    thumb: thumbNOSTABgfKYU,
  },
  {
    id: "FDXFfWfbkk0",
    programa: "Jovem Pan · JP Saúde",
    titulo: "Câncer de tireoide: quais são os principais sintomas?",
    duracao: "1:04",
    thumb: thumbFDXFfWfbkk0,
  },
  {
    id: "ZHmnU41ezA4",
    programa: "Gazeta · Você Bonita",
    titulo: "Como é feita a ablação de nódulo na tireoide",
    duracao: "1:31",
    thumb: thumbZHmnU41ezA4,
  },
  {
    id: "L7xPJVymEuE",
    programa: "Gazeta · Você Bonita",
    titulo: "Ultrassom da tireoide: como funciona o exame",
    duracao: "1:26",
    thumb: thumbL7xPJVymEuE,
  },
  {
    id: "8fgVe86ChIY",
    programa: "Gazeta · Você Bonita",
    titulo: "Como funcionam a tireoide e a paratireoide",
    duracao: "1:26",
    thumb: thumb8fgVe86ChIY,
  },
  {
    id: "JD9eBZZQsSU",
    programa: "Gazeta · Você Bonita",
    titulo: "O que é bócio: tamanhos, nódulos e tratamentos",
    duracao: "1:21",
    thumb: thumbJD9eBZZQsSU,
  },
  {
    id: "XnAGQ3UJqWQ",
    programa: "Gazeta · Você Bonita",
    titulo: "Ablação por radiofrequência: o tratamento sem cortes",
    duracao: "1:06",
    thumb: thumbXnAGQ3UJqWQ,
  },
  {
    id: "Jx1rngWxpJ0",
    programa: "Gazeta · Você Bonita",
    titulo: "Problema na tireoide é genético?",
    duracao: "1:11",
    thumb: thumbJx1rngWxpJ0,
  },
  {
    id: "QuJEJkZkfTM",
    programa: "Gazeta · Você Bonita",
    titulo: "Problemas na tireoide podem causar tontura?",
    duracao: "1:16",
    thumb: thumbQuJEJkZkfTM,
  },
  {
    id: "Nh8qCqQpPFc",
    programa: "Gazeta · Você Bonita",
    titulo: "Vitamina D desregulada e as paratireoides",
    duracao: "1:16",
    thumb: thumbNh8qCqQpPFc,
  },
  {
    id: "R7G-dR6ZD5k",
    programa: "Gazeta · Você Bonita",
    titulo: "Ajuste de hormônio depois da cirurgia",
    duracao: "1:16",
    thumb: thumbR7GdR6ZD5k,
  },
];

/**
 * Os veículos do letreiro da seção.
 *
 * Derivado, nunca escrito à mão: sai dos vídeos acima e das matérias em
 * `content/materias.ts`. Assim o letreiro não consegue citar veículo sem
 * lastro — para um nome aparecer ali, tem de existir um vídeo ou uma matéria
 * com link. Era exatamente o problema da versão anterior, que anunciava doze
 * veículos e comprovava nenhum.
 */
export const veiculosComprovados = Array.from(
  new Set([...participacoes.map((p) => p.programa), ...materias.map((m) => m.veiculo)]),
);
