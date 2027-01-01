// Publishes a reply to a Telegram channel. Buttons become a link that opens the Mini App.
import { render } from "./telegram.js";

export async function publish({ token, chat, bot }, reply) {
  const { text, parse_mode, link_preview_options } = render(reply);
  const reply_markup = reply.open && {
    inline_keyboard: [[{ text: "Open in the app", url: `https://t.me/${bot}?startapp=${reply.open.feature}_${reply.open.data}` }]],
  };
  const send = async (method, body) => {
    const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ chat_id: chat, parse_mode, reply_markup, ...body }),
    });
    const detail = res.ok ? "" : await res.text();
    if (!res.ok) console.error(method, res.status, detail);
    return res.ok;
  };

  // Photo captions are limited to 1024 characters; fall back to text if the photo fails.
  if (reply.image && text.length <= 1024 && (await send("sendPhoto", { photo: reply.image, caption: text }))) return true;
  return send("sendMessage", {
    text,
    link_preview_options: reply.preview ? { url: reply.preview } : link_preview_options,
  });
}
