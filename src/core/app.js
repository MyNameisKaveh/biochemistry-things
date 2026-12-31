// Core: knows nothing about Telegram, Cloudflare or proteins.
// A feature may define: id, commands {name: fn}, onText(text, services), onAction(data, services).
// A handler returns a reply object, or null to pass to the next feature.

export function createApp(features, services = {}) {
  async function handle(event) {
    if (event.type === "action") {
      const feature = features.find((f) => f.id === event.feature);
      return (await feature?.onAction?.(event.data, services)) ?? notFound();
    }

    const [first, ...rest] = event.text.trim().split(/\s+/);
    if (first.startsWith("/")) {
      const name = first.slice(1).split("@")[0].toLowerCase();
      const feature = features.find((f) => f.commands?.[name]);
      if (!feature) return { text: "Unknown command. Try /start" };
      return (await feature.commands[name](rest.join(" "), services)) ?? notFound();
    }

    for (const feature of features) {
      const reply = await feature.onText?.(event.text, services);
      if (reply) return reply;
    }
    return notFound();
  }

  return { handle };
}

function notFound() {
  return { text: "Nothing found. Try a gene or protein name, e.g. TP53 or insulin." };
}
