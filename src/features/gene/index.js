export default {
  id: "gene",

  // Adds a "Gene" button to any protein card that has an NCBI gene ID.
  links: {
    protein: (p) =>
      p.geneId ? [{ label: "🧬 About the gene", feature: "gene", data: `${p.geneId}.${p.accession}` }] : [],
  },

  async onAction(data, { sources }) {
    const [id, accession] = data.split(".");
    const g = await sources.ncbi.getGene(id);
    if (!g) return null;

    const fields = [
      { icon: "📛", label: "Name", value: g.name },
      { icon: "🧍", label: "Organism", value: g.organism },
      { icon: "📍", label: "Chromosome", value: g.chromosome },
      { icon: "🗺", label: "Location", value: g.location, style: "code" },
      { icon: "🔁", label: "Also known as", value: g.aliases },
      { icon: "📖", label: "Summary", value: g.summary, style: "fold" },
    ].filter((f) => f.value);

    return {
      title: g.symbol,
      crumb: "Gene",
      icon: "🧬",
      fields,
      source: { name: `NCBI Gene ${g.id}`, url: g.url },
      buttons: accession ? [{ label: "⬅️ Back to protein", feature: "protein", data: accession }] : [],
    };
  },
};
