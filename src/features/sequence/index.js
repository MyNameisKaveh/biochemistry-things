const LIMIT = 3000; // keeps the message inside Telegram's size limit

export default {
  id: "sequence",

  links: {
    protein: (p) => [{ label: "🔤 Sequence", feature: "sequence", data: p.accession }],
  },

  async onAction(accession, { sources }) {
    const s = await sources.uniprot.sequence(accession);
    if (!s?.value) return null;

    const shown = s.value.slice(0, LIMIT).match(/.{1,10}/g).join(" ");
    const cut = s.value.length > LIMIT;
    return {
      title: `${s.gene ?? accession} sequence`,
      crumb: "Sequence",
      icon: "🔤",
      text: cut ? `First ${LIMIT} of ${s.value.length} amino acids. Full sequence in the FASTA link.` : undefined,
      fields: [{ label: `${s.value.length} amino acids`, value: shown, style: "mono" }],
      source: { name: "FASTA from UniProt", url: `https://rest.uniprot.org/uniprotkb/${accession}.fasta` },
      buttons: [{ label: "⬅️ Back to protein", feature: "protein", data: accession }],
    };
  },
};
