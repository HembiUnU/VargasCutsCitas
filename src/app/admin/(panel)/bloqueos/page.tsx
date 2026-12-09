import { FormBloqueo } from "@/components/admin/form-bloqueo";
import { ListaBloqueos } from "@/components/admin/lista-bloqueos";
import { requerirAdmin } from "@/lib/auth";
import { getBloqueosVigentes } from "@/lib/datos/admin";
import { fechaCancun } from "@/lib/fechas";

export const metadata = { title: "Bloqueos" };

export default async function Bloqueos() {
  const admin = await requerirAdmin();
  const bloqueos = await getBloqueosVigentes(admin);
  const hoy = fechaCancun(new Date());

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      <section aria-labelledby="titulo-nuevo">
        <h1 id="titulo-nuevo" className="mb-1 text-2xl font-bold">
          Bloquear horario
        </h1>
        <p className="mb-4 text-sm text-muted-foreground">
          Comida, vacaciones o imprevistos. Los clientes no podrán agendar en ese tiempo.
        </p>
        <FormBloqueo hoy={hoy} />
      </section>

      <section aria-labelledby="titulo-lista">
        <h2 id="titulo-lista" className="mb-4 text-xl font-bold">
          Próximos bloqueos
        </h2>
        <ListaBloqueos bloqueos={bloqueos} />
      </section>
    </div>
  );
}
