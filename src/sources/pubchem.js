const BASE = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound";
const PROPERTIES = "Title,MolecularFormula,MolecularWeight,IUPACName,Charge,HBondDonorCount,HBondAcceptorCount";

async function get(path) {
  const res = await fetch(`${BASE}/${path}`);
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`PubChem ${res.status}`);
  return res.json();
}

// The compound that has exactly this name or synonym, or null.
export async function find(name) {
  const data = await get(`name/${encodeURIComponent(name)}/cids/JSON`);
  return data?.IdentifierList?.CID?.[0] ?? null;
}

export async function compound(cid) {
  if (!/^\d{1,12}$/.test(String(cid))) return null;
  // The description is extra: the card still works without it.
  const [props, texts] = await Promise.all([
    get(`cid/${cid}/property/${PROPERTIES}/JSON`),
    get(`cid/${cid}/description/JSON`).catch(() => null),
  ]);
  const p = props?.PropertyTable?.Properties?.[0];
  if (!p) return null;
  const about = texts?.InformationList?.Information?.find((i) => i.Description);
  return {
    cid: String(cid),
    name: p.Title ?? p.IUPACName ?? `Compound ${cid}`,
    formula: p.MolecularFormula,
    mass: p.MolecularWeight,
    iupac: p.IUPACName,
    charge: p.Charge,
    donors: p.HBondDonorCount,
    acceptors: p.HBondAcceptorCount,
    description: about?.Description,
    describedBy: about?.DescriptionSourceName,
    image: `${BASE}/cid/${cid}/PNG?image_size=large`,
    model: `${BASE}/cid/${cid}/SDF?record_type=3d`,
    url: `https://pubchem.ncbi.nlm.nih.gov/compound/${cid}`,
  };
}

// ChEBI numbers, which other databases use to name the same molecule.
export async function chebiIds(cid) {
  if (!/^\d{1,12}$/.test(String(cid))) return [];
  const data = await get(`cid/${cid}/synonyms/JSON`);
  const names = data?.InformationList?.Information?.[0]?.Synonym ?? [];
  return names.map((n) => /^CHEBI:(\d+)$/i.exec(n)?.[1]).filter(Boolean).slice(0, 4);
}

// Compound names close to what was typed.
export async function complete(term) {
  const res = await fetch(`https://pubchem.ncbi.nlm.nih.gov/rest/autocomplete/compound/${encodeURIComponent(term)}/json?limit=3`);
  if (!res.ok) throw new Error(`PubChem ${res.status}`);
  return (await res.json()).dictionary_terms?.compound ?? [];
}
