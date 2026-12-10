import { cn } from "@/lib/utils";

type Props = {
  id: string;
  titulo: string;
  descripcion?: string;
  className?: string;
};

/**
 * Encabezado de las secciones públicas: título en letra gótica (como el logo),
 * alineado a la izquierda y con una línea que separa el contenido.
 */
export function TituloSeccion({ id, titulo, descripcion, className }: Props) {
  return (
    <header
      className={cn(
        "mb-10 flex flex-col gap-3 border-b border-border pb-5 sm:flex-row sm:items-end sm:justify-between sm:gap-10",
        className,
      )}
    >
      <h2 id={id} className="font-gothic text-5xl leading-none font-bold sm:text-6xl">
        {titulo}
      </h2>
      {descripcion && (
        <p className="max-w-sm text-muted-foreground sm:pb-1 sm:text-right">{descripcion}</p>
      )}
    </header>
  );
}
