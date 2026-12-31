export default {
  id: "protein",

  async onText(text, { sources }) {
    const results = await sources.uniprot.search(text);
    if (!results.length) return null;
    return card(results[0], results.slice(1));
  },

  async onAction(accession, { sources }) {
    const protein = await sources.uniprot.get(accession);
    return protein ? card(protein, []) : null;
  },
};

function card(p, others) {
  const fields = [
    { label: "Gene", value: p.gene },
    { label: "Organism", value: p.organism },
    { label: "Length", value: p.length && `${p.length} aa` },
    { label: "EC", value: p.ec.join(", ") },
    { label: "Reaction", value: p.reactions.slice(0, 3).join("\n") },
    { label: "Function", value: shorten(p.function, 700) },
  ].filter((f) => f.value);

  return {
    title: p.name,
    fields,
    source: { name: `UniProt ${p.accession}`, url: p.url },
    buttons: others.map((o) => ({
      label: `${o.gene || o.accession}: ${o.name}`.slice(0, 60),
      feature: "protein",
      data: o.accession,
    })),
  };
}

function shorten(text, max) {
  if (!text || text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)) + " …";
}
