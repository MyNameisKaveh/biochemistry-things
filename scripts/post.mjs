// Sends the scheduled channel posts. Usage: node scripts/post.mjs day|month
// With DRY_RUN=true the post is only printed.
import { features, services } from "../src/registry.js";
import { publish } from "../src/interfaces/channel.js";
import { render } from "../src/interfaces/telegram.js";

const kind = process.argv[2] ?? "day";
const { TELEGRAM_BOT_TOKEN: token, CHANNEL: chat, BOT: bot, DRY_RUN } = process.env;

let failed = false;
for (const feature of features) {
  const make = feature.posts?.[kind];
  if (!make) continue;
  try {
    const reply = await make(new Date(), services);
    if (!reply) throw new Error("nothing to post");
    if (DRY_RUN === "true") console.log(render(reply).text, reply.image ?? "");
    else if (!(await publish({ token, chat, bot }, reply))) failed = true;
  } catch (err) {
    console.error(feature.id, err.message);
    failed = true;
  }
}
process.exit(failed ? 1 : 0);
