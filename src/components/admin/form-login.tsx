"use client";

import { useActionState } from "react";
import { Loader2 } from "lucide-react";
import { iniciarSesion } from "@/actions/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function FormLogin() {
  const [estado, accion, enviando] = useActionState(iniciarSesion, null);

  return (
    <form action={accion} className="grid gap-5 rounded-xl border border-border bg-card p-6">
      <div className="grid gap-2">
        <Label htmlFor="email">Correo</Label>
        <Input id="email" name="email" type="email" autoComplete="email" required className="h-11" />
      </div>
      <div className="grid gap-2">
        <Label htmlFor="password">Contraseña</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="h-11"
        />
      </div>
      {estado?.error && (
        <p role="alert" className="text-sm text-destructive">
          {estado.error}
        </p>
      )}
      <Button type="submit" disabled={enviando} className="h-11 font-semibold">
        {enviando && <Loader2 className="size-4 animate-spin" aria-hidden />}
        Entrar
      </Button>
    </form>
  );
}
