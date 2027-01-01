// Web interface (Telegram Mini App or any browser). Renders the same replies as the bot.
import page from "./web-page.js";

export function createWeb(app) {
  async function handle(request) {
    const url = new URL(request.url);
    if (request.method !== "GET") return null;
    if (url.pathname === "/app") {
      return new Response(page, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
    }
    if (url.pathname !== "/api") return null;

    const q = url.searchParams;
    const feature = q.get("feature");
    const event = feature
      ? { type: "action", feature, data: (q.get("data") ?? "").slice(0, 60) }
      : { type: "text", text: (q.get("q") ?? "").slice(0, 80) || "/start" };
    try {
      return Response.json(await app.handle(event));
    } catch (err) {
      console.error(err);
      return Response.json({ text: "The data source did not answer. Please try again." }, { status: 502 });
    }
  }

  return { handle };
}
