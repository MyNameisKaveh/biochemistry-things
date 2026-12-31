export function createTelegram(token, app) {
  const api = async (method, body) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error(method, res.status, await res.text());
  };

  async function handleUpdate(update) {
    const callback = update.callback_query;
    const message = callback?.message ?? update.message;
    if (!message) return;

    let event;
    if (callback) {
      await api("answerCallbackQuery", { callback_query_id: callback.id });
      const [feature, ...data] = callback.data.split(":");
      event = { type: "action", feature, data: data.join(":") };
    } else {
      if (!message.text || message.via_bot) return;
      event = { type: "text", text: message.text };
    }

    let reply;
    try {
      reply = await app.handle(event);
    } catch (err) {
      console.error(err);
      reply = { text: "The data source did not answer. Please try again." };
    }
    await api("sendMessage", { chat_id: message.chat.id, ...render(reply) });
  }

  return { handleUpdate };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function render(reply) {
  const parts = [];
  if (reply.title) parts.push(`<b>${esc(reply.title)}</b>`);
  if (reply.text) parts.push(esc(reply.text));
  for (const f of reply.fields ?? []) parts.push(`<b>${esc(f.label)}:</b> ${esc(f.value)}`);
  if (reply.source) parts.push(`Source: <a href="${esc(reply.source.url)}">${esc(reply.source.name)}</a>`);

  const out = {
    text: parts.join("\n\n"),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  };
  if (reply.buttons?.length) {
    out.reply_markup = {
      inline_keyboard: reply.buttons.map((b) => [{ text: b.label, callback_data: `${b.feature}:${b.data}` }]),
    };
  }
  return out;
}
