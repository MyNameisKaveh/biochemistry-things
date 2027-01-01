// Runs only when earlier features found nothing: tries to fix a typing mistake.
export default {
  id: "suggest",

  async onText(text, { sources }) {
    const word = text.trim().toLowerCase();
    if (!/^[a-z0-9-]{4,20}$/.test(word)) return null;

    const found = await sources.uniprot.searchAny(spellings(word));
    if (!found.length) return null;

    return {
      title: "Did you mean…?",
      icon: "🤔",
      text: `Nothing matched “${text.trim()}” exactly.`,
      buttons: found.map((p) => ({
        label: `${p.gene || p.accession} · ${p.name}`.slice(0, 48),
        feature: "protein",
        data: p.accession,
      })),
    };
  },
};

// Two swapped neighbouring letters, or one extra letter.
function spellings(word) {
  const out = new Set();
  for (let i = 0; i < word.length; i++) {
    out.add(word.slice(0, i) + word.slice(i + 1));
    if (i + 1 < word.length) out.add(word.slice(0, i) + word[i + 1] + word[i] + word.slice(i + 2));
  }
  out.delete(word);
  return [...out];
}
