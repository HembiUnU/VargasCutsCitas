# Royalty Barbershop · Sitio web y agenda de citas

Sitio para una barbería en Cancún. Los clientes ven la información y agendan su cita en línea. El barbero recibe los avisos por Telegram y administra todo desde un panel.

**Costo mensual: $0.** Se usan los planes gratuitos de Vercel, Supabase y Telegram. Solo se paga el dominio, si se quiere uno propio.

## Contenido

1. [Qué hace](#qué-hace)
2. [Tecnologías](#tecnologías)
3. [Instalación local](#instalación-local)
4. [Configurar Supabase](#configurar-supabase)
5. [Configurar el bot de Telegram](#configurar-el-bot-de-telegram)
6. [Desplegar en Vercel](#desplegar-en-vercel)
7. [Personalizar el sitio](#personalizar-el-sitio)
8. [Scripts](#scripts)
9. [Estructura del proyecto](#estructura-del-proyecto)
10. [Antes de entregar al cliente](#antes-de-entregar-al-cliente)
11. [Problemas comunes](#problemas-comunes)

---

## Qué hace

**Página pública (`/`)**
Hero, servicios y precios, galería, horarios, mapa con botón "Cómo llegar", redes sociales y WhatsApp. Los servicios y horarios se leen de la base de datos.

**Agendar (`/agendar`)**
1. El cliente elige el servicio.
2. Elige el día. No se pueden elegir días pasados, días cerrados, días sin lugar ni días a más de 30 días.
3. Elige la hora. Solo aparecen los horarios libres, cada 15 minutos, y la cita completa tiene que caber.
4. Escribe su nombre y teléfono (10 dígitos). No necesita cuenta.
5. Ve la confirmación, con botones "Agregar a Google Calendar" y "Descargar .ics" y el link para cancelar.

Si dos personas eligen la misma hora al mismo tiempo, la base de datos solo acepta la primera. La segunda ve el mensaje "Ese horario se acaba de ocupar, elige otro".

**Cancelación (`/cita/[token]`)**
Con su link, el cliente puede ver su cita y cancelarla si faltan más de 2 horas.

**Panel del barbero (`/admin`)**
Agenda del día y de la semana; marcar citas como completada, no asistió o cancelada; bloquear horas o días; editar servicios y el horario semanal.

**Telegram**
Avisos de cita nueva y de cancelación, y un resumen de las citas del día cada mañana a las 8:00 am (hora de Cancún).

## Tecnologías

- **Next.js 16** (App Router, TypeScript, Cache Components)
- **Tailwind CSS 4** y **shadcn/ui**
- **Supabase** (Postgres y Auth) con `@supabase/supabase-js` y `@supabase/ssr`
- **Vercel** para el hosting y el cron diario
- **API de bots de Telegram**, con `fetch` directo y sin librerías extra

**Zona horaria:** todo se guarda en UTC (`timestamptz`) y se muestra en hora de Cancún (`America/Cancun`, UTC-5 todo el año, sin horario de verano).

---

## Instalación local

Requisitos: **Node.js 20.9 o superior** (recomendado 22+) y una cuenta de Supabase.

```bash
git clone https://github.com/HembiUnU/VargasCutsCitas.git
cd VargasCutsCitas
npm install
cp .env.example .env.local     # luego llena los valores (ver abajo)
npm run dev
```

Abre http://localhost:3000.

Sin las variables de Supabase, la página de inicio muestra datos de ejemplo, pero `/agendar` y `/admin` no funcionan.

### Variables de entorno (`.env.local`)

| Variable | Dónde se obtiene | ¿Secreta? |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase → **Connect** o **Settings → Data API** (`https://xxxx.supabase.co`) | No |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase → **Settings → API Keys** → *Publishable key* (`sb_publishable_...`) | No |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase → **Settings → API Keys** → *Secret key* (`sb_secret_...`) | **Sí** |
| `TELEGRAM_BOT_TOKEN` | @BotFather (ver [Telegram](#configurar-el-bot-de-telegram)) | **Sí** |
| `TELEGRAM_CHAT_ID` | `npm run telegram:chatid` | No |
| `CRON_SECRET` | Genéralo con el comando de abajo | **Sí** |
| `NEXT_PUBLIC_SITE_URL` | *(Opcional)* Tu dominio propio, p. ej. `https://vargascuts.com` | No |

Para generar el `CRON_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

> La **secret key** de Supabase solo se usa en el servidor, nunca llega al navegador. `.env.local` está en `.gitignore`: **nunca lo subas a git**.

---

## Configurar Supabase

### 1. Crear el proyecto

En [supabase.com](https://supabase.com) crea un proyecto con el plan gratuito. Elige la región más cercana, por ejemplo *East US*.

### 2. Crear las tablas

1. Abre **SQL Editor → New query**.
2. Pega todo el contenido de [`supabase/schema.sql`](supabase/schema.sql) y presiona **Run**.
3. En otra consulta, pega [`supabase/seed.sql`](supabase/seed.sql) y presiona **Run**.

Los dos archivos se pueden ejecutar más de una vez sin duplicar datos.

El esquema crea:

| Tabla | Para qué |
|---|---|
| `servicios` | Nombre, descripción, precio, duración, activo, orden |
| `horarios` | Horario semanal, con varios rangos por día (para la hora de comida) |
| `bloqueos` | Vacaciones, comida, imprevistos |
| `citas` | Citas de clientes, con un `token_cancelacion` aleatorio |
| `barberos` | Hoy uno solo. Deja la base lista para tener varios barberos en el futuro |
| `administradores` | Usuarios con acceso al panel |

Protecciones que trae el esquema:

- **No se pueden empalmar citas.** Un *exclusion constraint* (`citas_sin_empalmes`) lo impide a nivel base de datos.
- **Row Level Security en todas las tablas.** El público solo puede **leer** servicios activos y horarios. Crear y cancelar citas pasa por el servidor de Next.js. Solo los usuarios de la tabla `administradores` tienen acceso completo.

### 3. Comprobar la conexión

Llena las 3 variables de Supabase en `.env.local` y ejecuta:

```bash
npm run db:verificar
```

Debe mostrar puras ✓ y terminar con "Todo en orden". El script también confirma que el público **no** puede leer ni crear citas.

### 4. Crear el usuario del barbero

1. Supabase → **Authentication → Users → Add user → Create new user**. Escribe correo y contraseña y marca **Auto Confirm User**.
2. En el **SQL Editor**, dale acceso al panel (cambia el correo):

   ```sql
   insert into public.administradores (user_id)
   select id from auth.users where email = 'correo@delbarbero.com'
   on conflict do nothing;
   ```

3. **Importante:** en **Authentication → Sign In / Providers**, desactiva **Allow new users to sign up** para que nadie más pueda crear cuentas.

Para entrar al panel: `/admin` → correo y contraseña.

---

## Configurar el bot de Telegram

Solo el barbero usa el bot. Los clientes no reciben mensajes.

### 1. Crear el bot

1. En Telegram busca **@BotFather** y envíale `/newbot`.
2. Escribe un nombre (p. ej. "Vargas Cuts Citas") y un usuario que termine en `bot` (p. ej. `vargascuts_citas_bot`).
3. BotFather te responde con un **token** (`123456789:AAH...`). Ponlo en `TELEGRAM_BOT_TOKEN`.

### 2. Obtener el `chat_id` del barbero

1. El **barbero** abre el bot en su Telegram y presiona **Iniciar** (`/start`).
2. Ejecuta:

   ```bash
   npm run telegram:chatid
   ```

3. Copia el número que aparece junto a su nombre en `TELEGRAM_CHAT_ID`.

### 3. Probar

```bash
npm run telegram:probar
```

Debe llegar el mensaje "✅ Prueba de Royalty Barbershop".

### Avisos que se envían

```
✂️ Nueva cita
👤 Juan Pérez · 998 123 4567
💈 Fade / Corte clásico ($170)
📅 Jueves 10 dic · 5:00 pm
```

- **Nueva cita:** cuando un cliente agenda.
- **Cita cancelada:** cuando un cliente cancela desde su link.
- **Resumen del día:** cada mañana a las 8:00 am, vía el cron de Vercel.

Si Telegram falla, **la cita se guarda igual**. El error solo queda en los logs (Vercel → *Logs*).

---

## Desplegar en Vercel

1. Sube el código a GitHub.
2. En [vercel.com](https://vercel.com), con el plan **Hobby** (gratis), ve a **Add New → Project** e importa el repositorio.
3. Revisa en **Settings → Build and Deployment** que **Framework Preset = Next.js**. [`vercel.json`](vercel.json) ya lo indica.
4. Agrega las variables en **Settings → Environment Variables** (o en **Settings → Environments → Production**):

   | Key | Type |
   |---|---|
   | `NEXT_PUBLIC_SUPABASE_URL` | Config |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Config |
   | `SUPABASE_SERVICE_ROLE_KEY` | **Secret** |
   | `TELEGRAM_BOT_TOKEN` | **Secret** |
   | `TELEGRAM_CHAT_ID` | Config |
   | `CRON_SECRET` | **Secret** |

   Escribe los valores **sin comillas**. Las variables solo se aplican en un despliegue nuevo: después de agregarlas, haz **Deployments → ⋯ → Redeploy**.

5. Abre `https://<tu-proyecto>.vercel.app`.

> No hace falta crear "Custom Environments" (son de pago). Basta con Production.

### Cron diario

[`vercel.json`](vercel.json) programa `/api/cron/resumen` a las **13:00 UTC**, que son las **8:00 am en Cancún**. En el plan Hobby, Vercel lo ejecuta en algún momento dentro de esa hora.

- Se ve en **Observability → Schedules → Cron Jobs**. Con el menú **⋯** se puede ejecutar a mano.
- Además del resumen, hace una consulta diaria a Supabase, lo que **evita que el proyecto gratuito se pause** por inactividad.
- Para probarlo desde la terminal:

  ```bash
  curl -H "Authorization: Bearer TU_CRON_SECRET" https://<tu-proyecto>.vercel.app/api/cron/resumen
  ```

### Dominio propio (opcional)

1. Vercel → **Settings → Domains** → agrega el dominio y sigue las instrucciones de DNS.
2. Agrega la variable `NEXT_PUBLIC_SITE_URL=https://tudominio.com` y haz **Redeploy**. Es la URL que usan el link de cancelación y los eventos de calendario.

---

## Personalizar el sitio

Casi todo se cambia en **[`src/config/negocio.ts`](src/config/negocio.ts)**. Los datos de ejemplo están marcados con `TODO`.

| Qué | Dónde |
|---|---|
| Nombre, eslogan, descripción | `NEGOCIO` |
| Dirección escrita y coordenadas del mapa | `NEGOCIO.direccion`, `NEGOCIO.coordenadas` |
| WhatsApp (52 + 10 dígitos, sin `+`) | `NEGOCIO.whatsapp` |
| Instagram, Facebook, TikTok (`""` para ocultar) | `NEGOCIO.redes` |
| Días máximos para agendar, intervalo, anticipación mínima, horas para cancelar | `REGLAS_AGENDA` |
| Fotos de la galería | `GALERIA` y los archivos en `public/galeria/` |
| **Servicios y horario** | Desde el panel `/admin` (no en código) |

**Logo:** pon el archivo en `public/logo.png` y cambia `logo: "/logo.png"` en `negocio.ts`. Se usa en el encabezado, el hero y como ícono de la pestaña.

**Galería:** copia las fotos a `public/galeria/` (jpg, png o webp) y actualiza la lista `GALERIA` con su `src` y una descripción (`alt`). Lo ideal es que sean verticales, proporción 4:5.

**Colores:** el tema negro / dorado / blanco está en `src/app/globals.css` (`--primary` es el dorado).

---

## Scripts

| Comando | Qué hace |
|---|---|
| `npm run dev` | Servidor de desarrollo |
| `npm run build` | Compila para producción |
| `npm start` | Sirve la versión compilada |
| `npm run lint` | Revisa el código con ESLint |
| `npm test` | Pruebas: cálculo de horarios, fechas, .ics, avisos y validaciones |
| `npm run db:verificar` | Comprueba la conexión con Supabase y las reglas RLS |
| `npm run telegram:chatid` | Muestra el `chat_id` de quien le escribió al bot |
| `npm run telegram:probar` | Envía un mensaje de prueba al barbero |

---

## Estructura del proyecto

```
supabase/
  schema.sql            Tablas, exclusion constraint y RLS
  seed.sql              Servicios y horario iniciales
scripts/                Ayudas: verificar Supabase y configurar Telegram
public/                 Logo y galería
vercel.json             Framework y cron diario
src/
  config/negocio.ts     Datos del negocio y reglas de la agenda
  proxy.ts              Protege /admin (antes "middleware")
  app/
    page.tsx            Página pública
    agendar/            Asistente y confirmación
    cita/[token]/       Ver / cancelar cita
    admin/login/        Entrar al panel
    admin/(panel)/      Agenda, bloqueos, servicios, horario
    api/disponibilidad/ Horas libres (GET)
    api/cita/[token]/ics/  Descarga del .ics
    api/cron/resumen/   Resumen diario por Telegram
  actions/              Server Actions: citas, panel, sesión
  components/           publico/, agendar/, cita/, admin/, ui/ (shadcn)
  lib/
    disponibilidad.ts   Cálculo de horarios libres (función pura)
    fechas.ts           UTC ↔ hora de Cancún
    calendario.ts       Google Calendar y .ics
    telegram.ts         notificarBarbero(mensaje)
    mensajes.ts         Textos de los avisos
    datos/              Consultas a la base de datos
    supabase/           Clientes: navegador, servidor y admin (service role)
  types/                Tipos de la base de datos
```

**Cómo se calculan los horarios libres** ([`src/lib/disponibilidad.ts`](src/lib/disponibilidad.ts)):

```
horas libres = horario del día − bloqueos − citas confirmadas
```

Se ofrecen inicios cada 15 minutos desde la apertura de cada rango. Una hora aparece solo si la cita completa cabe antes del cierre, no choca con nada y empieza al menos 30 minutos después de "ahora". Al confirmar, el servidor vuelve a calcularlo todo; nunca confía en lo que manda el navegador.

---

## Antes de entregar al cliente

- [ ] Reemplazar los `TODO` de `negocio.ts`: WhatsApp, redes y dirección escrita.
- [ ] Logo real en `public/logo.png` y fotos reales en `public/galeria/`.
- [ ] Revisar servicios, precios, duraciones y horario desde `/admin`.
- [ ] Crear el usuario del barbero y desactivar los registros en Supabase.
- [ ] Cambiar `TELEGRAM_CHAT_ID` al del barbero (en `.env.local` y en Vercel) y hacer Redeploy.
- [ ] **Rotar llaves** que se hayan compartido durante el desarrollo:
  - Supabase → **Settings → API Keys** → *New secret key* y borrar la anterior.
  - @BotFather → `/revoke` → elegir el bot → nuevo token.
  - Actualizar `.env.local` y Vercel, y hacer Redeploy.
- [ ] Borrar las citas y los bloqueos de prueba (Supabase → *Table Editor*).
- [ ] (Opcional) Conectar el dominio propio y definir `NEXT_PUBLIC_SITE_URL`.

---

## Problemas comunes

**Vercel muestra "404: NOT_FOUND".**
El proyecto no se detectó como Next.js. Revisa **Settings → Build and Deployment → Framework Preset = Next.js**, con el Root Directory vacío y sin overrides, y haz Redeploy.

**`/agendar` da error en Vercel pero en local funciona.**
Faltan variables de entorno en Vercel, o no se hizo Redeploy después de agregarlas.

**`npm run db:verificar` dice "Faltan variables".**
Guarda `.env.local` (Ctrl+S) y revisa que no haya espacios después del `=`.

**No llegan los avisos de Telegram.**
Ejecuta `npm run telegram:probar`. Si responde *chat not found*, el barbero no ha presionado **Iniciar** en el bot o el `TELEGRAM_CHAT_ID` es incorrecto. En producción, revisa los logs de Vercel buscando `[telegram]`.

**El panel me regresa al login aunque la contraseña es correcta.**
Ese usuario no está en la tabla `administradores`. Ejecuta el `insert` del paso [Crear el usuario del barbero](#4-crear-el-usuario-del-barbero).

**Cambié un precio directamente en Supabase y no se ve.**
La página pública guarda esos datos hasta 1–2 minutos. Los cambios hechos desde `/admin` se ven al instante.

**Supabase pausó el proyecto.**
Pasa tras 7 días sin actividad en el plan gratuito. El cron diario lo evita. Si ya está pausado, reactívalo desde el panel de Supabase y revisa que el cron esté activo en Vercel.
