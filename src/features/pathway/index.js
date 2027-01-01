const PAGE = 8;

export default {
  id: "pathway",

  links: {
    protein: (p) => [{ label: "🗺 Pathways", feature: "pathway", data: p.accession }],
  },

  // data: "ACCESSION", "ACCESSION.page" or "R-HSA-123.ACCESSION"
  async onAction(data, { sources }) {
    const [first, second] = data.split(".");
    return first.startsWith("R-")
      ? show(await sources.reactome.pathway(first), second)
      : list(await sources.reactome.ordered(await sources.reactome.pathwaysOf(first)), first, Number(second) || 0);
  },
};

function list(pathways, accession, page) {
  const back = { label: "⬅️ Back to protein", feature: "protein", data: accession };
  if (!pathways.length) return { text: "Reactome has no human pathway for this protein.", buttons: [back] };

  const start = page * PAGE < pathways.length ? page * PAGE : 0;
  const buttons = pathways.slice(start, start + PAGE).map((p) => ({
    label: p.name.length > 45 ? p.name.slice(0, 44) + "…" : p.name,
    feature: "pathway",
    data: `${p.id}.${accession}`,
  }));
  if (start + PAGE < pathways.length) {
    buttons.push({ label: "➡️ More pathways", feature: "pathway", data: `${accession}.${page + 1}` });
  }
  const source = { name: "Reactome", url: `https://reactome.org/content/query?q=${accession}&species=Homo+sapiens` };
  return { title: "Pathways", crumb: "Pathways", icon: "🗺", text: `${pathways.length} found. Metabolism first.`, source, buttons: [...buttons, back] };
}

function show(p, accession) {
  if (!p) return null;
  return {
    title: p.name,
    icon: "🗺",
    image: p.image,
    fields: p.summary ? [{ icon: "📖", label: "Summary", value: p.summary.slice(0, 1500), style: "fold" }] : [],
    source: { name: `Reactome ${p.id}`, url: p.url },
    buttons: accession
      ? [
          { label: "⬅️ All pathways", feature: "pathway", data: accession },
          { label: "⬅️ Back to protein", feature: "protein", data: accession },
        ]
      : [],
  };
}
