// Web interface (Telegram Mini App or any browser). Renders the same replies as the bot.
import page from "./web-page.js";

// Pictures and models from these places are passed through our own address,
// because some networks cannot reach them directly.
const RELAYED = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/";

function relay(reply, origin) {
  const through = (u) => (typeof u === "string" && u.startsWith(RELAYED) ? `${origin}/file?u=${encodeURIComponent(u)}` : u);
  const out = { ...reply };
  if (out.image) out.image = through(out.image);
  if (out.model?.url) out.model = { ...out.model, url: through(out.model.url) };
  return out;
}

async function file(target) {
  // Resolving the address first stops paths that climb out of the allowed folder.
  let address;
  try {
    address = new URL(target).href;
  } catch {
    return new Response("Bad request", { status: 400 });
  }
  if (!address.startsWith(RELAYED)) return new Response("Not allowed", { status: 403 });
  const res = await fetch(address);
  return new Response(res.body, {
    status: res.status,
    headers: {
      "content-type": res.headers.get("content-type") ?? "application/octet-stream",
      "cache-control": res.ok ? "public, max-age=86400" : "no-store",
      "x-content-type-options": "nosniff",
    },
  });
}

export function createWeb(app) {
  async function handle(request) {
    const url = new URL(request.url);
    if (request.method !== "GET") return null;
    if (url.pathname === "/app") {
      return new Response(page, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-cache" } });
    }
    if (url.pathname === "/file") return file(url.searchParams.get("u") ?? "");
    if (url.pathname !== "/api") return null;

    const q = url.searchParams;
    const feature = q.get("feature");
    const event = feature
      ? { type: "action", feature, data: (q.get("data") ?? "").slice(0, 60) }
      : { type: "text", text: (q.get("q") ?? "").slice(0, 80) || "/start" };
    try {
      return Response.json(relay(await app.handle(event), url.origin));
    } catch (err) {
      console.error(err);
      return Response.json({ text: "The data source did not answer. Please try again." }, { status: 502 });
    }
  }

  return { handle };
}
