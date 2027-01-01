// Calls the real data sources once, to catch a changed or misread format.
import { createApp } from "../src/core/app.js";
import { features, services } from "../src/registry.js";

const app = createApp(features, services);
const action = (feature, data) => ({ type: "action", feature, data });
const cases = [
  ["protein search", { type: "text", text: "TP53" }],
  ["start link", { type: "text", text: "/start protein_P19367" }, "Hexokinase"],
  ["gene", action("gene", "7157.P04637")],
  ["structures", action("structure", "P04637")],
  ["pathways", action("pathway", "P19367")],
  ["sequence", action("sequence", "P04637")],
  ["partners", action("network", "TP53.P04637")],
  ["drugs EGFR", action("drugs", "P00533")],
  ["drugs FGFR1", action("drugs", "P11362")],
  ["glucose pathways", action("molecule", "5793.paths")],
  ["ATP pathways", action("molecule", "5957.paths")],
  ["protein pathways order", action("pathway", "P04637")],
  ["ATP 3D", action("molecule", "5957.3d")],
  // PubChem itself knows some misspellings and answers with the molecule.
  ["typo known to PubChem", { type: "text", text: "cholestrol" }, "Cholesterol"],
  ...["astma", "hexokinse", "insuln"].map((w) => [`typo "${w}"`, { type: "text", text: w }, "Did you mean"]),
  ["chosen suggestion", action("suggest", "asthma"), "Diseases"],
  ["disease", { type: "text", text: "/disease asthma" }],
  ...[
    ["asthma", "Diseases"], ["diabetes", "Diseases"], ["breast cancer", "Diseases"],
    ["glucose", "Glucose"], ["ATP", "Atp"], ["cholesterol", "Cholesterol"], ["aspirin", "Aspirin"],
    ["insulin", "Insulin"], ["hexokinase", "Hexokinase"], ["TP53", "p53"],
  ].map(([text, expect]) => [`plain "${text}"`, { type: "text", text }, expect]),
];

// The 3D file of a molecule must really exist.
const sdf = await fetch(services.sources.pubchem.compound ? "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/5793/SDF?record_type=3d" : "");
console.log("3D file", sdf.status, sdf.headers.get("access-control-allow-origin"));
console.log("ChEBI of ATP", await services.sources.pubchem.chebiIds("5957"), "of glucose", await services.sources.pubchem.chebiIds("5793"));

let failed = 0;
for (const [name, event, expect] of cases) {
  try {
    const reply = await app.handle(event);
    if (/pathways/i.test(name)) console.log("  first:", reply.buttons.slice(0, 8).map((b) => b.label).join(" / "));
    if (name.startsWith("typo")) console.log("  offers:", reply.buttons?.map((b) => b.label).join(" / "));
    const fields = (reply.fields ?? []).map((f) => `  ${f.label}: ${String(f.value).slice(0, 300)}`);
    console.log(`\n== ${name}: ${reply.title ?? ""} | ${reply.text ?? ""}\n${fields.join("\n")}\n  buttons: ${(reply.buttons ?? []).length}`);
    if (expect && !reply.title?.includes(expect)) throw new Error(`expected ${expect}, got ${reply.title ?? reply.text}`);
    if (!expect && !reply.source && name !== "disease") throw new Error("no record came back");
  } catch (err) {
    failed++;
    console.log(`\n== ${name}: FAILED ${err.message}`);
  }
}
process.exit(failed ? 1 : 0);
