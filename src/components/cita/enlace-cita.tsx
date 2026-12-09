"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Muestra el link para ver/cancelar la cita, con botón para copiarlo. */
export function EnlaceCita({ token }: { token: string }) {
  const [copiado, setCopiado] = useState(false);
  const ruta = `/cita/${token}`;

  async function copiar() {
    await navigator.clipboard.writeText(`${window.location.origin}${ruta}`);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 2000);
  }

  return (
    <div className="rounded-xl border border-primary/40 bg-primary/5 p-4">
      <p className="text-sm font-medium">Guarda este enlace para ver o cancelar tu cita:</p>
      <div className="mt-3 flex items-center gap-2">
        <Link
          href={ruta}
          className="min-w-0 flex-1 truncate rounded-md bg-background px-3 py-2 font-mono text-xs text-primary underline-offset-4 hover:underline"
        >
          {ruta}
        </Link>
        <Button type="button" variant="outline" onClick={copiar} className="h-9 shrink-0 gap-1.5">
          {copiado ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          {copiado ? "Copiado" : "Copiar"}
        </Button>
      </div>
      <p className="mt-2 text-xs text-muted-foreground" aria-live="polite">
        También viene dentro del evento de calendario.
      </p>
    </div>
  );
}
