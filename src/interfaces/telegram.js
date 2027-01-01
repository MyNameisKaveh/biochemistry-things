export function createTelegram(token, app) {
  const api = async (method, body) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) console.error(method, res.status, await res.text());
    return res.ok;
  };

  // "@bot name" typed in any chat: offer the matching card as a message.
  async function inline({ id, query }) {
    const results = [];
    const text = query.trim();
    if (text.length >= 2 && !text.startsWith("/")) {
      try {
        const reply = await app.handle({ type: "text", text });
        // Only real records (with a source), not help or suggestion messages.
        if (reply.source) {
          const { buttons, ...card } = reply;
          const { text: body, parse_mode, link_preview_options } = render(card);
          results.push({
            type: "article",
            id: "1",
            title: reply.title,
            description: (reply.fields ?? []).slice(0, 3).map((f) => f.value).join(" · ").slice(0, 100),
            input_message_content: { message_text: body, parse_mode, link_preview_options },
          });
        }
      } catch (err) {
        console.error(err);
      }
    }
    await api("answerInlineQuery", { inline_query_id: id, results, cache_time: results.length ? 3600 : 10 });
  }

  async function handleUpdate(update) {
    if (update.inline_query) return inline(update.inline_query);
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
    await send(message.chat.id, reply);
  }

  async function send(chat_id, reply) {
    const { text, link_preview_options, ...rest } = render(reply);
    // Photo captions are limited to 1024 characters; fall back to text if the photo fails.
    if (reply.image && text.length <= 1024) {
      if (await api("sendPhoto", { chat_id, photo: reply.image, caption: text, ...rest })) return;
    }
    await api("sendMessage", { chat_id, text, link_preview_options, ...rest });
  }

  return { handleUpdate };
}

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export function render(reply) {
  const parts = [];
  if (reply.title) parts.push(`${reply.icon ? reply.icon + " " : ""}<b>${esc(reply.title)}</b>`);
  if (reply.text) parts.push(esc(reply.text));
  for (const f of reply.fields ?? []) parts.push(field(f));
  if (reply.source) parts.push(`🔗 <a href="${esc(reply.source.url)}">${esc(reply.source.name)}</a>`);

  const out = {
    text: parts.join("\n\n"),
    parse_mode: "HTML",
    link_preview_options: { is_disabled: true },
  };
  if (reply.buttons?.length) {
    out.reply_markup = {
      inline_keyboard: rows(reply.buttons),
    };
  }
  return out;
}

// Short buttons share a row, long ones get their own.
function rows(buttons) {
  const out = [];
  let open = null;
  for (const b of buttons) {
    const key = { text: b.label, callback_data: `${b.feature}:${b.data}` };
    if (b.label.length > 20) {
      out.push([key]);
      open = null;
    } else if (open) {
      open.push(key);
      open = null;
    } else {
      open = [key];
      out.push(open);
    }
  }
  return out;
}

// A field with items lists one linked name per line.
function linked({ items, more }) {
  const lines = items.map((i) => `• <a href="${esc(i.url)}">${esc(i.name)}</a>${i.note ? `: ${esc(i.note)}` : ""}`);
  if (more) lines.push(esc(more));
  return lines.join("\n");
}

function field({ icon, label, value, style, items, more }) {
  const head = `${icon ? icon + " " : ""}<b>${esc(label)}</b>`;
  if (items) return `${head}\n<blockquote${style === "fold" ? " expandable" : ""}>${linked({ items, more })}</blockquote>`;
  if (style === "code") return `${head}: <code>${esc(value)}</code>`;
  if (style === "mono") return `${head}\n<pre>${esc(value)}</pre>`;
  if (style === "block") return `${head}\n<blockquote>${esc(value)}</blockquote>`;
  if (style === "fold") return `${head}\n<blockquote expandable>${esc(value)}</blockquote>`;
  return `${head}: ${esc(value)}`;
}
