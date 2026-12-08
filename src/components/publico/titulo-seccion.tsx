type Props = {
  id: string;
  antetitulo: string;
  titulo: string;
  descripcion?: string;
};

/** Encabezado común de las secciones de la página pública. */
export function TituloSeccion({ id, antetitulo, titulo, descripcion }: Props) {
  return (
    <header className="mx-auto mb-10 max-w-2xl text-center">
      <p className="text-xs font-semibold tracking-[0.3em] text-primary uppercase">
        {antetitulo}
      </p>
      <h2 id={id} className="mt-3 text-3xl font-bold sm:text-4xl">
        {titulo}
      </h2>
      <div className="mx-auto mt-4 h-px w-16 bg-primary" aria-hidden />
      {descripcion && <p className="mt-4 text-muted-foreground">{descripcion}</p>}
    </header>
  );
}
