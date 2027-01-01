export default {
  id: "protein",

  async onText(text, { sources, links }) {
    const results = await sources.uniprot.search(text);
    if (!results.length) return null;
    return card(results[0], results.slice(1), links);
  },

  async onAction(accession, { sources, links }) {
    // "=GENE" means: find by gene name (used by buttons from other features).
    const protein = accession.startsWith("=")
      ? (await sources.uniprot.search(accession.slice(1)))[0]
      : await sources.uniprot.get(accession);
    return protein ? card(protein, [], links) : null;
  },
};

function card(p, others, links) {
  const fields = [
    { icon: "🧬", label: "Gene", value: p.gene, style: "code" },
    { icon: "🧍", label: "Organism", value: p.organism },
    { icon: "📏", label: "Length", value: p.length && `${p.length} aa` },
    { icon: "⚖️", label: "Mass", value: p.mass && `${(p.mass / 1000).toFixed(1)} kDa` },
    { icon: "🔢", label: "EC", value: p.ec.join(", "), style: "code" },
    { icon: "⚗️", label: "Reactions", value: p.reactions.slice(0, 3).map((r) => `• ${r}`).join("\n\n"), style: "block" },
    { icon: "🧲", label: "Cofactors", value: p.cofactors.join(", ") },
    { icon: "📍", label: "Location in cell", value: p.locations.slice(0, 6).join(", ") },
    { icon: "🩺", label: "Linked diseases", value: bullets(p.diseases, 6), style: "fold" },
    { icon: "📖", label: "Function", value: shorten(p.function, 1200), style: "fold" },
  ].filter((f) => f.value);

  return {
    title: p.name,
    crumb: p.gene || p.accession,
    icon: p.ec.length ? "⚙️" : "🔬",
    fields,
    source: { name: `UniProt ${p.accession}`, url: p.url },
    buttons: [...links("protein", p).map((b) => ({ ...b, nav: true })), ...others.map((o) => ({
      label: shorten(`${o.gene || o.accession} · ${o.name}`, 40),
      feature: "protein",
      data: o.accession,
    }))],
  };
}

function bullets(items, max) {
  const lines = items.slice(0, max).map((i) => `• ${i}`);
  if (items.length > max) lines.push(`+ ${items.length - max} more on UniProt`);
  return lines.join("\n");
}

function shorten(text, max) {
  if (!text || text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)) + " …";
}
