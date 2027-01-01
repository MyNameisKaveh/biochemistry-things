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
      section("✅", `Approved drugs (${approved.length})`, approved, false, "block"),
      section("🧪", `In clinical trials (${trials.length})`, trials, true, "fold"),
    ].filter((f) => f.items.length);

    return {
      title: "Drugs",
      crumb: "Drugs",
      icon: "💊",
      text: "Drugs that act on this protein. For learning, not medical advice.",
      fields: fields.length ? fields : [section("💊", "Other compounds", drugs, false, "block")],
      source,
      buttons: [back],
    };
  },
};

// One line per drug, each with its ChEMBL page; "group target" means the record covers a family or complex.
function section(icon, label, list, withPhase, style) {
  const items = list.slice(0, MAX).map((d) => ({
    name: d.name,
    url: `https://www.ebi.ac.uk/chembl/explore/compound/${d.id}`,
    note: [
      d.action?.toLowerCase(),
      withPhase && (d.phase >= 1 ? `phase ${d.phase}` : "early phase 1"),
      !d.direct && "group target",
    ].filter(Boolean).join(", "),
  }));
  const more = list.length > MAX ? `+ ${list.length - MAX} more on ChEMBL` : "";
  const lines = items.map((i) => `• ${i.name}${i.note ? `: ${i.note}` : ""}`);
  return { icon, label, value: [...lines, more].filter(Boolean).join("\n"), items, more, style };
}
