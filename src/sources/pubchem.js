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

// ChEBI numbers, which other databases use to name the same molecule. Pathway
// databases often list the charged form, so forms sharing its parent are included.
export async function chebiIds(cid) {
  if (!/^\d{1,12}$/.test(String(cid))) return [];
  const related = await get(`cid/${cid}/cids/JSON?cids_type=same_parent_stereo`).catch(() => null);
  const cids = [...new Set([Number(cid), ...(related?.IdentifierList?.CID ?? [])])].slice(0, 30);
  const data = await get(`cid/${cids.join(",")}/synonyms/JSON`);
  const names = (data?.InformationList?.Information ?? []).flatMap((i) => i.Synonym ?? []);
  const ids = names.map((n) => /^CHEBI:(\d+)$/i.exec(n)?.[1]).filter(Boolean);
  return [...new Set(ids)].slice(0, 12);
}
