export default {
  id: "structure",

  links: {
    protein: (p) => [{ label: "🧊 3D structure", feature: "structure", data: p.accession }],
  },

  // data: "ACCESSION" or "ACCESSION.PDBID"
  async onAction(data, { sources }) {
    const [accession, wanted] = data.split(".");
    const found = await sources.uniprot.structures(accession);
    const back = { label: "⬅️ Back to protein", feature: "protein", data: accession };
    if (!found.length) return { text: "No experimental structure in PDB for this protein.", buttons: [back] };

    // Simplest groups first; the order within a group stays as UniProt source sorted it.
    const groups = await sources.rcsb.contents(found.map((x) => x.id), accession);
    const rank = (x) => {
      const i = sources.rcsb.GROUPS.indexOf(groups[x.id]);
      return i < 0 ? sources.rcsb.GROUPS.length : i;
    };
    const list = [...found].sort((a, b) => rank(a) - rank(b));

    const i = Math.max(0, list.findIndex((x) => x.id === wanted));
    const s = list[i];
    const title = await sources.pdbe.title(s.id);
    const open = (label, x) => ({ label, feature: "structure", data: `${accession}.${x.id}` });

    const jumps = sources.rcsb.GROUPS.filter((g) => g !== groups[s.id]).flatMap((g) => {
      const members = list.filter((x) => groups[x.id] === g);
      return members.length ? [open(`${g} (${members.length})`, members[0])] : [];
    });

    return {
      title: `PDB ${s.id}`,
        crumb: "Structure",
      icon: "🧊",
      text: title.slice(0, 300),
      // Extra hints for interfaces that can show them; Telegram ignores these.
      model: s.id,
      list: list.map((x) => ({
        ...open(`${x.id} · ${x.resolution && x.resolution !== "-" ? x.resolution : x.method} · ${x.covered} aa`, x),
        group: groups[x.id] || x.method || "Other",
      })),
      image: `https://www.ebi.ac.uk/pdbe/static/entry/${s.id.toLowerCase()}_deposited_chain_front_image-800x800.png`,
      fields: [
        { icon: "🧪", label: "Contains", value: groups[s.id] },
        { icon: "🔬", label: "Method", value: s.method },
        { icon: "🎯", label: "Resolution", value: s.resolution !== "-" && s.resolution },
        { icon: "🧩", label: "Residues covered", value: s.chains },
        { icon: "🗂", label: "Structure", value: `${i + 1} of ${list.length}` },
      ].filter((f) => f.value),
      source: { name: "Rotate it on RCSB PDB", url: `https://www.rcsb.org/3d-view/${s.id}` },
      buttons: [
        ...(list.length > 1 ? [open("➡️ Another structure", list[(i + 1) % list.length])] : []),
        ...jumps,
        back,
      ],
    };
  },
};
