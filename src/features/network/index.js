export default {
  id: "network",

  links: {
    protein: (p) => (p.gene ? [{ label: "🕸 Partners", feature: "network", data: `${p.gene}.${p.accession}` }] : []),
  },

  // data: "GENE.ACCESSION"
  async onAction(data, { sources }) {
    const [gene, accession] = data.split(".");
    if (!sources.string.isGene(gene)) return null;
    const partners = await sources.string.partners(gene);
    const back = { label: "⬅️ Back to protein", feature: "protein", data: accession };
    if (!partners.length) return { text: "STRING has no partners for this protein.", buttons: [back] };

    return {
      title: `${gene} partners`,
      crumb: "Partners",
      icon: "🕸",
      image: sources.string.networkImage(gene),
      fields: [
        {
          icon: "📊",
          label: "Confidence (0 to 1)",
          value: partners.map((p) => `• ${p.gene}: ${p.score.toFixed(2)}`).join("\n"),
          style: "block",
        },
      ],
      source: { name: "STRING", url: `https://string-db.org/network/9606/${encodeURIComponent(gene)}` },
      // "=GENE" asks the protein feature to look the gene up by name.
      buttons: [...partners.map((p) => ({ label: p.gene, feature: "protein", data: `=${p.gene}` })), back],
    };
  },
};
