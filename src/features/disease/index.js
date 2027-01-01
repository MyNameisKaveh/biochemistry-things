export default {
  id: "disease",

  commands: {
    async disease(name, { sources }) {
      if (name.trim().length < 3) return { text: "Write a disease after the command, e.g. /disease asthma" };
      const hits = await sources.opentargets.findDiseases(name.trim());
      if (!hits.length) return { text: "No disease found with that name." };
      return {
        title: "Diseases",
        icon: "🩺",
        text: "Choose one:",
        buttons: hits.map((h) => ({ label: h.name.slice(0, 48), feature: "disease", data: h.id })),
      };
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
