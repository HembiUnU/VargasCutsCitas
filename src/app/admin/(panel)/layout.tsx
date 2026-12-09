import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { BarraAdmin } from "@/components/admin/barra-admin";
import { requerirAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: { default: "Panel", template: "%s · Panel" },
  robots: { index: false },
};

export default function PanelLayout({ children }: LayoutProps<"/admin">) {
  return (
    <Suspense fallback={<Cargando />}>
      <Protegido>{children}</Protegido>
    </Suspense>
  );
}

/** Verifica en el servidor que sea administrador antes de mostrar nada. */
async function Protegido({ children }: { children: React.ReactNode }) {
  const admin = await requerirAdmin();
  return (
    <>
      <BarraAdmin email={admin.email} />
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-6">{children}</main>
    </>
  );
}

function Cargando() {
  return (
    <p className="flex flex-1 items-center justify-center py-20 text-muted-foreground" role="status">
      <Loader2 className="size-5 animate-spin" aria-label="Cargando" />
    </p>
  );
}
