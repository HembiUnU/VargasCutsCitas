// Verifica la conexión con Supabase y que las reglas de seguridad (RLS) funcionen.
// Uso: npm run db:verificar   (lee .env.local)
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !anonKey || !serviceKey) {
  console.error("✗ Faltan variables en .env.local (URL, ANON_KEY o SERVICE_ROLE_KEY).");
  process.exit(1);
}

const opciones = { auth: { persistSession: false } };
const anon = createClient(url, anonKey, opciones);
const admin = createClient(url, serviceKey, opciones);

let fallos = 0;
const ok = (msg) => console.log(`✓ ${msg}`);
const mal = (msg) => {
  fallos++;
  console.log(`✗ ${msg}`);
};

// 1. Público puede leer servicios activos y horarios
const servicios = await anon.from("servicios").select("nombre, precio").eq("activo", true);
if (servicios.error) mal(`Público no puede leer servicios: ${servicios.error.message}`);
else if (servicios.data.length === 0) mal("No hay servicios activos (¿ejecutaste seed.sql?)");
else ok(`Público lee servicios: ${servicios.data.map((s) => `${s.nombre} $${s.precio}`).join(", ")}`);

const horarios = await anon.from("horarios").select("id");
if (horarios.error) mal(`Público no puede leer horarios: ${horarios.error.message}`);
else ok(`Público lee horarios: ${horarios.data.length} rangos`);

// 2. Público NO puede leer citas ni bloqueos (RLS devuelve lista vacía)
for (const tabla of ["citas", "bloqueos"]) {
  const r = await anon.from(tabla).select("id").limit(1);
  if (r.error || r.data.length === 0) ok(`Público no ve ${tabla}`);
  else mal(`¡Público puede leer ${tabla}! Revisa las políticas RLS.`);
}

// 3. Público NO puede crear citas
const insercion = await anon.from("citas").insert({
  servicio_id: "11111111-1111-1111-1111-000000000001",
  cliente_nombre: "Prueba RLS",
  cliente_telefono: "9980000000",
  precio: 0,
  inicio: "2030-01-01T15:00:00Z",
  fin: "2030-01-01T15:30:00Z",
});
if (insercion.error) ok("Público no puede crear citas directamente");
else mal("¡Público pudo crear una cita! Revisa las políticas RLS.");

// 4. El servidor (service role) sí accede a citas
const citas = await admin.from("citas").select("id", { count: "exact", head: true });
if (citas.error) mal(`Service role no puede leer citas: ${citas.error.message}`);
else ok(`Service role lee citas (${citas.count ?? 0} en total)`);

console.log(fallos ? `\n${fallos} verificación(es) fallaron.` : "\nTodo en orden.");
process.exit(fallos ? 1 : 0);
