"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2 } from "lucide-react";
import { cancelarCita } from "@/actions/citas";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

/** Botón "Cancelar cita" con diálogo de confirmación. */
export function CancelarCita({ token }: { token: string }) {
  const router = useRouter();
  const [abierto, setAbierto] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [cancelando, startTransition] = useTransition();

  function confirmar() {
    setError(null);
    startTransition(async () => {
      const r = await cancelarCita(token);
      if (!r.ok) return setError(r.error);
      setAbierto(false);
      router.refresh();
    });
  }

  return (
    <Dialog open={abierto} onOpenChange={setAbierto}>
      <DialogTrigger render={<Button variant="destructive" className="h-11 w-full" />}>
        Cancelar cita
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>¿Cancelar tu cita?</DialogTitle>
          <DialogDescription>
            El horario quedará libre para alguien más. Esta acción no se puede deshacer.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <DialogClose render={<Button variant="outline" disabled={cancelando} />}>
            No, mantener
          </DialogClose>
          <Button variant="destructive" onClick={confirmar} disabled={cancelando}>
            {cancelando && <Loader2 className="size-4 animate-spin" aria-hidden />}
            Sí, cancelar
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
