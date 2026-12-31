export default {
  id: "structure",

  links: {
    protein: (p) => [{ label: "🧊 3D structure", feature: "structure", data: p.accession }],
  },

  // data: "ACCESSION" or "ACCESSION.index"
  async onAction(data, { sources }) {
    const [accession, n = "0"] = data.split(".");
    const list = await sources.uniprot.structures(accession);
    const back = { label: "⬅️ Back to protein", feature: "protein", data: accession };
    if (!list.length) return { text: "No experimental structure in PDB for this protein.", buttons: [back] };

    const i = (Number(n) || 0) % list.length;
    const s = list[i];
    const title = await sources.pdbe.title(s.id);
    const next = { label: "➡️ Another structure", feature: "structure", data: `${accession}.${i + 1}` };

    return {
      title: `PDB ${s.id}`,
      icon: "🧊",
      text: title.slice(0, 300),
      // Extra hints for interfaces that can show them; Telegram ignores these.
      model: s.id,
      list: list.map((x, j) => ({
        label: `${x.id} · ${x.resolution && x.resolution !== "-" ? x.resolution : x.method} · ${x.covered} aa`,
        group: x.method || "Other",
        feature: "structure",
        data: `${accession}.${j}`,
      })),
      image: `https://www.ebi.ac.uk/pdbe/static/entry/${s.id.toLowerCase()}_deposited_chain_front_image-800x800.png`,
      fields: [
        { icon: "🔬", label: "Method", value: s.method },
        { icon: "🎯", label: "Resolution", value: s.resolution !== "-" && s.resolution },
        { icon: "🧩", label: "Residues covered", value: s.chains },
        { icon: "🗂", label: "Structure", value: `${i + 1} of ${list.length}` },
      ].filter((f) => f.value),
      source: { name: "Rotate it on RCSB PDB", url: `https://www.rcsb.org/3d-view/${s.id}` },
      buttons: list.length > 1 ? [next, back] : [back],
    };
  },
};
