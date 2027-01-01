// The monthly article of PDB-101, announced in the channel with a link.
export default {
  id: "motm",

  posts: {
    async month(date, { sources }) {
      const a = await sources.pdb101.article(date);
      if (!a) return null;
      return {
        title: `Molecule of the Month: ${a.title}`,
        icon: "🧬",
        text: "This month's article from PDB-101 (RCSB PDB).",
        source: { name: "Read it on PDB-101", url: a.url },
        preview: a.url,
      };
    },
  },
};
