// A different human enzyme every day, for the channel.
export default {
  id: "daily",

  posts: {
    async day(date, { sources }) {
      const all = await sources.uniprot.enzymes();
      if (!all.length) return null;
      // Stepping by a prime walks through the whole list before any repeat.
      const day = Math.floor(date.getTime() / 86400000);
      const p = await sources.uniprot.get(all[(day * 1009) % all.length]);
      if (!p) return null;
      // The picture is extra: the post goes out without it if this fails.
      const [structure] = await sources.uniprot.structures(p.accession).catch(() => []);

      return {
        title: `Enzyme of the day: ${p.name}`,
        icon: "⚙️",
        image: structure && `https://www.ebi.ac.uk/pdbe/static/entry/${structure.id.toLowerCase()}_deposited_chain_front_image-800x800.png`,
        fields: [
          { icon: "🧬", label: "Gene", value: p.gene, style: "code" },
          { icon: "🔢", label: "EC", value: p.ec.join(", "), style: "code" },
          { icon: "⚗️", label: "Reaction", value: p.reactions[0] && shorten(p.reactions[0], 250), style: "block" },
          { icon: "📖", label: "What it does", value: shorten(p.function, 350) },
        ].filter((f) => f.value),
        source: { name: `UniProt ${p.accession}`, url: p.url },
        open: { feature: "protein", data: p.accession },
      };
    },
  },
};

function shorten(text, max) {
  if (!text || text.length <= max) return text;
  return text.slice(0, text.lastIndexOf(" ", max)) + " …";
}
