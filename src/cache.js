// Keeps recent replies in this server's memory, so a repeated request does not
// ask the sources again. Wraps an app; platforms may use it or not.
export function cached(app, { size = 100, minutes = 30 } = {}) {
  const kept = new Map();

  async function handle(event) {
    const key = JSON.stringify(event);
    const hit = kept.get(key);
    if (hit && hit.until > Date.now()) return hit.reply;

    const reply = await app.handle(event);
    // Only replies that name their source are kept: a "nothing found" may be a passing fault.
    if (reply?.source) {
      kept.delete(key);
      if (kept.size >= size) kept.delete(kept.keys().next().value);
      kept.set(key, { reply, until: Date.now() + minutes * 60000 });
    }
    return reply;
  }

  return { handle };
}
