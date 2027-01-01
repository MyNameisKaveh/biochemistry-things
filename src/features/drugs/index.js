const MAX = 15;

export default {
  id: "drugs",

  links: {
    protein: (p) => [{ label: "💊 Drugs", feature: "drugs", data: p.accession }],
  },

  async onAction(accession, { sources }) {
    const { drugs, url } = await sources.chembl.drugs(accession);
    const back = { label: "⬅️ Back to protein", feature: "protein", data: accession };
    const source = url && { name: "ChEMBL", url };
    if (!drugs.length) {
      return { crumb: "Drugs", text: "ChEMBL lists no drug that acts on this protein.", source, buttons: [back] };
    }

    const approved = drugs.filter((d) => d.phase === 4);
    const trials = drugs.filter((d) => d.phase < 4 && d.phase > 0);
    const fields = [
      { icon: "✅", label: `Approved drugs (${approved.length})`, value: lines(approved, false), style: "block" },
      { icon: "🧪", label: `In clinical trials (${trials.length})`, value: lines(trials, true), style: "fold" },
    ].filter((f) => f.value);

    return {
      title: "Drugs",
      crumb: "Drugs",
      icon: "💊",
      text: "Drugs that act on this protein. For learning, not medical advice.",
      fields: fields.length ? fields : [{ label: "Other compounds", value: lines(drugs, false), style: "block" }],
      source,
      buttons: [back],
    };
  },
};

// One line per drug; "group target" means the record covers a family or complex.
function lines(list, withPhase) {
  const out = list.slice(0, MAX).map((d) => {
    const notes = [
      d.action?.toLowerCase(),
      withPhase && (d.phase >= 1 ? `phase ${d.phase}` : "early phase 1"),
      !d.direct && "group target",
    ].filter(Boolean);
    return `• ${d.name}${notes.length ? `: ${notes.join(", ")}` : ""}`;
  });
  if (list.length > MAX) out.push(`+ ${list.length - MAX} more on ChEMBL`);
  return out.join("\n");
}
