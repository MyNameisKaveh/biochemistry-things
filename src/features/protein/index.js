export default {
  id: "protein",

  async onText(text, { sources, links }) {
    const results = await sources.uniprot.search(text);
    if (!results.length) return null;
    return card(results[0], results.slice(1), links);
  },

  async onAction(accession, { sources, links }) {
    const protein = await sources.uniprot.get(accession);
    return protein ? card(protein, [], links) : null;
  },
};

function card(p, others, links) {
  const fields = [
    { icon: "🧬", label: "Gene", value: p.gene, style: "code" },
    { icon: "🧍", label: "Organism", value: p.organism },
    { icon: "📏", label: "Length", value: p.length && `${p.length} aa` },
    { icon: "🔢", label: "EC", value: p.ec.join(", "), style: "code" },
    { icon: "⚗️", label: "Reactions", value: p.reactions.slice(0, 3).map((r) => `• ${r}`).join("\n\n"), style: "block" },
    { icon: "📖", label: "Function", value: shorten(p.function, 1500), style: "fold" },
  ].filter((f) => f.value);

  return {
    title: p.name,
    icon: p.ec.length ? "⚙️" : "🔬",
    fields,
    source: { name: `UniProt ${p.accession}`, url: p.url },
    buttons: [...links("protein", p), ...others.map((o) => ({
      label: shorten(`${o.gene || o.accession} · ${o.name}`, 40),
      feature: "protein",
      data: o.accession,
    }))],
  };
}

function shorten(text, max) {
  if (!text || text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)) + " …";
}
