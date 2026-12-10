import type { Metadata } from "next";
import Image from "next/image";
import { FormLogin } from "@/components/admin/form-login";
import { NEGOCIO } from "@/config/negocio";

export const metadata: Metadata = { title: "Entrar al panel", robots: { index: false } };

export default function Login() {
  return (
    <main className="flex flex-1 items-center justify-center px-4 py-16">
      <div className="w-full max-w-sm">
        <div className="mb-8 text-center">
          <Image src="/monograma.png" alt="" width={56} height={72} className="mx-auto h-18 w-auto" />
          <h1 className="mt-4 text-2xl font-bold">Panel de {NEGOCIO.nombre}</h1>
          <p className="mt-1 text-sm text-muted-foreground">Solo para el barbero.</p>
        </div>
        <FormLogin />
      </div>
    </main>
  );
}
