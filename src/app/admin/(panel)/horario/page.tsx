import { EditorHorario } from "@/components/admin/editor-horario";
import { requerirAdmin } from "@/lib/auth";
import { getHorarioSemanal } from "@/lib/datos/admin";

export const metadata = { title: "Horario" };

export default async function Horario() {
  const admin = await requerirAdmin();
  const horarios = await getHorarioSemanal(admin);

  return (
    <div className="mx-auto grid max-w-xl gap-6">
      <div>
        <h1 className="text-2xl font-bold">Horario semanal</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Hora de Cancún. Para la hora de comida divide el día en dos rangos, o usa un bloqueo si
          es solo un día. Las citas ya agendadas no cambian.
        </p>
      </div>
      <EditorHorario horarios={horarios} />
    </div>
  );
}
