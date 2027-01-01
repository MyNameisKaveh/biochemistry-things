// Runs only when earlier features found nothing: tries to fix a typing mistake.
export default {
  id: "suggest",

  async onText(text, { sources }) {
    const word = text.trim().toLowerCase();
    if (!/^[a-z0-9][a-z0-9 -]{2,38}[a-z0-9]$/.test(word)) return null;

    // Each source is optional: one that fails adds no suggestion.
    const safe = (promise, empty) => promise.catch((err) => (console.error(err), empty));
    const [proteins, corrected, molecules] = await Promise.all([
      word.includes(" ") ? [] : safe(sources.uniprot.searchAny(spellings(word)), []),
      safe(sources.ncbi.spelling(word), null),
      safe(sources.pubchem.complete(word), []),
    ]);

    const names = [...new Map([corrected, ...molecules].filter(Boolean).map((n) => [n.toLowerCase(), n])).values()]
      .filter((n) => n.toLowerCase() !== word && n.length <= 50)
      .slice(0, 4);
    const buttons = [
      ...names.map((n) => ({ label: n, feature: "suggest", data: n })),
      ...proteins.map((p) => ({
        label: `${p.gene || p.accession} · ${p.name}`.slice(0, 48),
        feature: "protein",
        data: p.accession,
      })),
    ];
    if (!buttons.length) return null;

    return {
      title: "Did you mean…?",
      icon: "🤔",
      text: `Nothing matched “${text.trim()}” exactly.`,
      buttons,
    };
  },

  // A suggested word was chosen: search for it like typed text.
  async onAction(word, services) {
    return (await services.search(word)) ?? { text: `Nothing found for “${word}”.` };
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
