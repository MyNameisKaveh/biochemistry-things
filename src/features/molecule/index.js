export default {
  id: "molecule",

  // A plain search may name a molecule. Runs before the protein feature.
  async onText(text, { sources }) {
    const term = text.trim().toLowerCase();
    if (term.length < 2) return null;

    let cid, proteins;
    try {
      [cid, proteins] = await Promise.all([sources.pubchem.find(term), sources.uniprot.search(term)]);
    } catch (err) {
      console.error(err);
      return null;
    }
    if (!cid) return null;
    // A gene symbol or a full protein name wins over a molecule.
    if (proteins.some((p) => (p.gene ?? "").toLowerCase() === term || p.name.toLowerCase() === term)) return null;

    const reply = card(await sources.pubchem.compound(cid));
    if (!reply) return null;
    for (const p of proteins.slice(0, 2)) {
      reply.buttons.push({ label: `Protein: ${p.gene || p.accession}`, feature: "protein", data: p.accession });
    }
    return reply;
  },

  // data: "CID", "CID.3d", "CID.paths" or "CID.paths.page"
  async onAction(data, { sources }) {
    const [cid, view, page] = data.split(".");
    const m = await sources.pubchem.compound(cid);
    if (!m) return null;
    const back = { label: "⬅️ Back to molecule", feature: "molecule", data: m.cid };
    const source = { name: `PubChem ${m.cid}`, url: m.url };

    if (view === "3d") {
      return {
        title: `${m.name} in 3D`,
        crumb: "3D shape",
        model: { url: m.model, format: "sdf" },
        image: m.image,
        text: "One computed 3D shape. Large or charged molecules may have none.",
        source,
        buttons: [back],
      };
    }
    if (view === "paths") return pathways(m, Number(page) || 0, back, sources);
    return card(m);
  },
};

const PAGE = 12;

async function pathways(m, page, back, sources) {
  const named = await sources.pubchem.chebiIds(m.cid);
  const ids = [...new Set((await Promise.all(named.map((id) => sources.chebi.forms(id)))).flat())].slice(0, 10);
  const lists = await Promise.all(ids.map((id) => sources.reactome.pathwaysOfChebi(id)));
  const found = await sources.reactome.ordered([...new Map(lists.flat().map((p) => [p.id, p])).values()]);
  if (!found.length) {
    return { crumb: "Pathways", text: "No human pathway was found in Reactome for this molecule.", buttons: [back] };
  }
  const start = page * PAGE < found.length ? page * PAGE : 0;
  const short = (name) => (name.length > 45 ? name.slice(0, 44) + "…" : name);
  const buttons = found.slice(start, start + PAGE).map((p) => ({ label: short(p.name), feature: "pathway", data: p.id }));
  if (start + PAGE < found.length) {
    buttons.push({ label: "➡️ More pathways", feature: "molecule", data: `${m.cid}.paths.${page + 1}` });
  }
  return {
    title: "Pathways",
    crumb: "Pathways",
    icon: "🗺",
    text: `${found.length} found. Metabolism first.`,
    source: { name: "Reactome", url: `https://reactome.org/content/query?q=${encodeURIComponent(m.name)}&species=Homo+sapiens` },
    buttons: [...buttons, back],
  };
}

function card(m) {
  if (!m) return null;
  const fields = [
    { icon: "🧪", label: "Formula", value: m.formula, style: "code" },
    { icon: "⚖️", label: "Mass", value: m.mass && `${m.mass} g/mol` },
    { icon: "⚡", label: "Charge", value: m.charge ? String(m.charge) : "0" },
    { icon: "🤝", label: "H-bond donors / acceptors", value: m.donors != null && `${m.donors} / ${m.acceptors}` },
    { icon: "🔤", label: "IUPAC name", value: m.iupac },
    { icon: "📖", label: m.describedBy ? `About (${m.describedBy})` : "About", value: m.description?.slice(0, 1200), style: "fold" },
  ].filter((f) => f.value);
  return {
    title: m.name,
    crumb: m.name,
    icon: "⚛️",
    image: m.image,
    fields,
    source: { name: `PubChem ${m.cid}`, url: m.url },
    buttons: [
      { label: "🧊 3D shape", feature: "molecule", data: `${m.cid}.3d`, nav: true },
      { label: "🗺 Pathways", feature: "molecule", data: `${m.cid}.paths`, nav: true },
    ],
  };
}
