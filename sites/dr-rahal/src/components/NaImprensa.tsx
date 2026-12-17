import { Reveal } from "./Reveal";
import { materias, dataPorExtenso } from "@/content/materias";

/*
 * Lista de matérias publicadas em outros veículos.
 *
 * É uma lista editorial, não cards com imagem, por dois motivos: a capa de uma
 * delas não existe, e as outras duas são fotos das próprias redações — buscá-las
 * do servidor deles seria usar imagem de terceiro e, de quebra, abrir uma
 * conexão externa em quem só abriu a página. Sem imagem nenhuma, a seção não
 * faz um único pedido para fora até alguém clicar.
 */
export function NaImprensa() {
  return (
    <section id="imprensa" className="py-24 sm:py-32 border-t hairline scroll-mt-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-10 bg-gold" />
            <span className="label-eyebrow text-[10px]">Na imprensa</span>
          </div>
        </Reveal>
        <Reveal delay={0.1}>
          <h2 className="mt-6 font-display font-light text-3xl sm:text-4xl leading-[1.05] max-w-3xl">
            O que escreveram <span className="italic gradient-gold">sobre o trabalho</span> do Dr.
            Rahal.
          </h2>
        </Reveal>
        <Reveal delay={0.15}>
          <p className="mt-6 max-w-xl text-sm text-muted-foreground font-light leading-relaxed">
            Matérias publicadas por outras redações. Os links abrem no site de origem.
          </p>
        </Reveal>

        <ul className="mt-14 border-t hairline">
          {materias.map((m, i) => (
            <Reveal key={m.url} delay={0.1 + i * 0.07}>
              <li className="border-b hairline">
                <a
                  href={m.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group block py-8 sm:py-10"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-5">
                    <span className="text-[10px] uppercase tracking-[0.28em] text-gold shrink-0">
                      {m.veiculo}
                    </span>
                    <time dateTime={m.data} className="text-xs tracking-wide text-muted-foreground">
                      {dataPorExtenso(m.data)}
                    </time>
                  </div>

                  <div className="mt-4 grid gap-6 sm:grid-cols-[1fr_auto] sm:items-end">
                    <div>
                      <h3 className="font-display text-xl sm:text-2xl leading-snug text-foreground transition-colors duration-500 group-hover:text-gold">
                        {m.titulo}
                      </h3>
                      <p className="mt-3 max-w-2xl text-sm text-muted-foreground font-light leading-relaxed">
                        {m.resumo}
                      </p>
                    </div>
                    <span className="text-gold text-xs tracking-wide whitespace-nowrap transition-transform duration-500 sm:group-hover:translate-x-1">
                      Ler a matéria ↗
                    </span>
                  </div>
                </a>
              </li>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
