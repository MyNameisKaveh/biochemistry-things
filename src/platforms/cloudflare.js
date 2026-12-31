// The only file that depends on Cloudflare.
import { createApp } from "../core/app.js";
import { createTelegram } from "../interfaces/telegram.js";
import { features, services } from "../registry.js";

const app = createApp(features, services);

export default {
  async fetch(request, env, ctx) {
    const { pathname } = new URL(request.url);
    if (request.method !== "POST" || pathname !== "/webhook") {
      return new Response("Biochemistry Things is running");
    }
    if (request.headers.get("x-telegram-bot-api-secret-token") !== env.WEBHOOK_SECRET) {
      return new Response("Forbidden", { status: 403 });
    }
    const update = await request.json();
    ctx.waitUntil(createTelegram(env.TELEGRAM_BOT_TOKEN, app).handleUpdate(update));
    return new Response("OK");
  },
};
