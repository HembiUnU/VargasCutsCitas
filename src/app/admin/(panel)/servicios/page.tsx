import { FormServicio } from "@/components/admin/form-servicio";
import { requerirAdmin } from "@/lib/auth";
import { getTodosServicios } from "@/lib/datos/admin";

export const metadata = { title: "Servicios" };

export default async function Servicios() {
  const admin = await requerirAdmin();
  const servicios = await getTodosServicios(admin);
  const siguienteOrden = Math.max(0, ...servicios.map((s) => s.orden)) + 1;

  return (
    <div className="mx-auto grid max-w-3xl gap-6">
      <div>
        <h1 className="text-2xl font-bold">Servicios</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Lo que guardes aquí se ve de inmediato en la página. El orden define cómo aparecen
          (menor primero). La duración decide cuánto tiempo ocupa cada cita.
        </p>
      </div>

      <ul className="grid gap-4">
        {servicios.map((s) => (
          <li key={s.id}>
            {/* key con los valores: si cambian en el servidor, el formulario se reinicia */}
            <FormServicio key={`${s.id}-${s.precio}-${s.duracion_min}-${s.activo}`} servicio={s} />
          </li>
        ))}
      </ul>

      <section aria-labelledby="titulo-nuevo-servicio">
        <h2 id="titulo-nuevo-servicio" className="mb-3 text-lg font-bold">
          Nuevo servicio
        </h2>
        <FormServicio ordenSugerido={siguienteOrden} />
      </section>
    </div>
  );
}
