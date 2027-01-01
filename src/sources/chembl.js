const BASE = "https://www.ebi.ac.uk/chembl/api/data";
const PROTEIN_TARGETS = ["SINGLE PROTEIN", "PROTEIN FAMILY", "PROTEIN COMPLEX", "PROTEIN COMPLEX GROUP"];

async function get(path, params) {
  const res = await fetch(`${BASE}/${path}.json?${new URLSearchParams(params)}`);
  if (!res.ok) throw new Error(`ChEMBL ${res.status}`);
  return res.json();
}

// Drugs whose recorded mechanism of action is on this protein, most advanced first.
export async function drugs(accession) {
  const { targets = [] } = await get("target", { target_components__accession: accession, limit: "50" });
  const usable = targets.filter((t) => PROTEIN_TARGETS.includes(t.target_type));
  if (!usable.length) return { drugs: [] };
  const single = usable.find((t) => t.target_type === "SINGLE PROTEIN");
  const url = `https://www.ebi.ac.uk/chembl/explore/target/${(single ?? usable[0]).target_chembl_id}`;

  const { mechanisms = [] } = await get("mechanism", {
    target_chembl_id__in: usable.map((t) => t.target_chembl_id).join(","),
    limit: "500",
  });
  // Salt forms of one drug share a parent molecule.
  const found = new Map();
  for (const m of mechanisms) {
    const id = m.parent_molecule_chembl_id || m.molecule_chembl_id;
    if (!id) continue;
    const direct = m.target_chembl_id === single?.target_chembl_id;
    const old = found.get(id);
    if (!old || (direct && !old.direct)) found.set(id, { id, action: m.action_type, direct });
  }
  if (!found.size) return { drugs: [], url };

  const ids = [...found.keys()];
  const molecules = [];
  // Long lists are asked for in pieces so the address stays short.
  for (let i = 0; i < ids.length && i < 200; i += 50) {
    const page = await get("molecule", { molecule_chembl_id__in: ids.slice(i, i + 50).join(","), limit: "50" });
    molecules.push(...(page.molecules ?? []));
  }
  const list = molecules
    .filter((m) => m.pref_name)
    .map((m) => ({
      ...found.get(m.molecule_chembl_id),
      name: m.pref_name.charAt(0) + m.pref_name.slice(1).toLowerCase(),
      phase: Number(m.max_phase) || 0,
      year: m.first_approval,
    }))
    .sort((a, b) => b.phase - a.phase || a.name.localeCompare(b.name));
  return { drugs: list, url };
}
