export default {
  id: "disease",

  // A plain search may name a disease. Runs before the protein feature, and
  // answers only when the words fit a disease better than a gene or protein.
  async onText(text, { sources }) {
    const term = text.trim().toLowerCase();
    // Short words and single words with a digit (TP53, HK1) are gene symbols.
    if (term.length < 4 || /^\S*\d\S*$/.test(term)) return null;

    let proteins, hits;
    try {
      [proteins, hits] = await Promise.all([sources.uniprot.search(term), sources.opentargets.findDiseases(term)]);
    } catch (err) {
      console.error(err);
      return null;
    }
    const names = proteins.map((p) => p.name.toLowerCase());
    if (proteins.some((p) => (p.gene ?? "").toLowerCase() === term) || names.includes(term)) return null;

    const words = (s) => ` ${s.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()} `;
    const exact = hits.some((h) => words(h.name) === words(term));
    const partial = hits.some((h) => words(h.name).includes(words(term)));
    if (!exact && (!partial || names.some((n) => n.startsWith(term)))) return null;

    const reply = list(hits);
    // Keep the protein reachable in case that was what the person meant.
    for (const p of proteins.slice(0, 2)) {
      reply.buttons.push({ label: `Protein: ${p.gene || p.accession}`, feature: "protein", data: p.accession });
    }
    return reply;
  },

  commands: {
    async disease(name, { sources }) {
      if (name.trim().length < 3) return { text: "Write a disease after the command, e.g. /disease asthma" };
      const hits = await sources.opentargets.findDiseases(name.trim());
      if (!hits.length) return { text: "No disease found with that name." };
      return list(hits);
    },
  },

  async onAction(id, { sources }) {
    const d = await sources.opentargets.disease(id);
    if (!d) return null;
    return {
      title: d.name,
      icon: "🩺",
      text: `Top ${d.genes.length} of ${d.total} associated genes. The score (0 to 1) shows the strength of evidence, not risk. For learning, not diagnosis.`,
      fields: [
        {
          icon: "🧬",
          label: "Genes",
          value: d.genes.map((g) => `• ${g.symbol} (${g.score.toFixed(2)}): ${g.name}`).join("\n"),
          style: "block",
        },
      ],
      source: { name: "Open Targets", url: d.url },
      buttons: d.genes.map((g) => ({ label: g.symbol, feature: "protein", data: `=${g.symbol}` })),
    };
  },
};

function list(hits) {
  return {
    title: "Diseases",
    icon: "🩺",
    text: "Choose one:",
    buttons: hits.map((h) => ({ label: h.name.slice(0, 48), feature: "disease", data: h.id })),
  };
}
