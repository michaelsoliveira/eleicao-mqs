import { MagicCard } from "@/components/magic";
import { Badge } from "@/components/ui/badge";
import { CARGO_LABEL } from "@/components/election/cargo-label";
import { resolveStaticUrl } from "@/lib/static-url";
import { cn } from "@/lib/utils";
import type { Chapa } from "@/types/api";

const COR_HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

interface ChapaCardProps {
  chapa: Chapa;
  /** Quando presente, o card vira um botão selecionável (Modo Terminal). */
  onSelecionar?: () => void;
  /** Destaque visual de seleção — só tem efeito junto de `onSelecionar`. */
  selecionada?: boolean;
}

/**
 * Card de preview de uma chapa: número em destaque, nome, slogan e
 * lista de candidatos. Usa `cor_destaque` da chapa na borda esquerda,
 * com fallback para `--primary` se ausente ou inválida.
 *
 * Quando `onSelecionar` é informado (Modo Terminal), o card inteiro se
 * torna clicável (touch target ≥48px) e recebe destaque visual quando
 * `selecionada` é verdadeiro.
 */
export function ChapaCard({ chapa, onSelecionar, selecionada }: ChapaCardProps) {
  const corValida = chapa.cor_destaque && COR_HEX_REGEX.test(chapa.cor_destaque);
  const corBorda = corValida ? chapa.cor_destaque! : "hsl(var(--primary))";
  const selecionavel = typeof onSelecionar === "function";
  const fotoUrl = resolveStaticUrl(chapa.foto_url);

  const conteudo = (
    <>
      <div className="flex items-start gap-4">
        {fotoUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={fotoUrl}
            alt={`Foto da chapa ${chapa.nome}`}
            className="h-14 w-14 shrink-0 rounded-full object-cover"
          />
        ) : (
          <span
            className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-muted text-muted-foreground"
            aria-hidden="true"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={1.5}
              className="h-7 w-7"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
              />
            </svg>
          </span>
        )}
        <span className="text-4xl font-bold text-accent" aria-label={`Número ${chapa.numero}`}>
          {chapa.numero}
        </span>
        <div className="flex-1 space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold leading-tight">{chapa.nome}</h3>
            {!chapa.ativa && <Badge variant="outline">Inativa</Badge>}
          </div>
          {chapa.slogan && (
            <p className="text-sm text-muted-foreground">{chapa.slogan}</p>
          )}
        </div>
      </div>

      {chapa.candidatos.length > 0 && (
        <ul className="mt-4 space-y-1 border-t border-border pt-3">
          {chapa.candidatos.map((candidato) => (
            <li key={candidato.id} className="flex justify-between text-sm">
              <span className="text-foreground">{candidato.nome}</span>
              <span className="text-muted-foreground">
                {CARGO_LABEL[candidato.cargo]}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );

  if (selecionavel) {
    return (
      <button
        type="button"
        onClick={onSelecionar}
        aria-pressed={selecionada}
        className={cn(
          "min-h-12 w-full rounded-[var(--radius)] text-left transition-all duration-200",
          selecionada && "scale-[1.02]",
        )}
      >
        <MagicCard
          className={cn(
            "border-l-4 transition-all duration-200",
            selecionada && "ring-2 ring-[#7C3AED] ring-offset-2",
          )}
          style={{ borderLeftColor: corBorda }}
        >
          {conteudo}
        </MagicCard>
      </button>
    );
  }

  return (
    <MagicCard
      className="border-l-4"
      style={{ borderLeftColor: corBorda }}
    >
      {conteudo}
    </MagicCard>
  );
}
