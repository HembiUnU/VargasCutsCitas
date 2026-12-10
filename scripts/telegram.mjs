// Ayudas para configurar el bot de Telegram (leen .env.local).
//   npm run telegram:chatid  → muestra el chat_id de quien le escribió al bot
//   npm run telegram:probar  → envía un mensaje de prueba a TELEGRAM_CHAT_ID
const token = process.env.TELEGRAM_BOT_TOKEN;
const chatId = process.env.TELEGRAM_CHAT_ID;
const comando = process.argv[2];

if (!token) {
  console.error("✗ Falta TELEGRAM_BOT_TOKEN en .env.local");
  process.exit(1);
}

const api = (metodo, cuerpo) =>
  fetch(`https://api.telegram.org/bot${token}/${metodo}`, {
    method: cuerpo ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: cuerpo ? JSON.stringify(cuerpo) : undefined,
  }).then((r) => r.json());

if (comando === "chatid") {
  const r = await api("getUpdates");
  if (!r.ok) {
    console.error(`✗ Telegram respondió: ${r.description}`);
    process.exit(1);
  }
  const chats = new Map();
  for (const u of r.result) {
    const chat = (u.message ?? u.edited_message ?? u.my_chat_member)?.chat;
    if (chat) chats.set(chat.id, chat.first_name ?? chat.title ?? chat.username ?? "");
  }
  if (chats.size === 0) {
    console.log("No hay mensajes. Abre tu bot en Telegram, presiona Iniciar (o escribe /start) y vuelve a ejecutar.");
  } else {
    console.log("Chats que le escribieron al bot:");
    for (const [id, nombre] of chats) console.log(`  TELEGRAM_CHAT_ID=${id}   (${nombre})`);
  }
} else if (comando === "probar") {
  if (!chatId) {
    console.error("✗ Falta TELEGRAM_CHAT_ID en .env.local (usa npm run telegram:chatid)");
    process.exit(1);
  }
  const r = await api("sendMessage", {
    chat_id: chatId,
    text: "✅ Prueba de Royalty Barbershop\nSi ves este mensaje, las notificaciones funcionan.",
  });
  console.log(r.ok ? "✓ Mensaje enviado. Revisa Telegram." : `✗ Telegram respondió: ${r.description}`);
  process.exit(r.ok ? 0 : 1);
} else {
  console.log("Uso: npm run telegram:chatid | npm run telegram:probar");
}
