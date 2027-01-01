const BASE = "https://reactome.org/ContentService";

// Order by Reactome's own top categories: metabolism first, disease last.
// The order inside each group is left as it came.
const METABOLISM = "R-HSA-1430728", DISEASE = "R-HSA-1643685";
const members = new Map();

async function membersOf(id) {
  if (!members.has(id)) {
    const res = await fetch(`${BASE}/data/pathway/${id}/containedEvents/stId`);
    if (!res.ok) throw new Error(`Reactome ${res.status}`);
    members.set(id, new Set((await res.text()).match(/R-HSA-\d+/g)));
  }
  return members.get(id);
}

export async function ordered(pathways) {
  if (pathways.length < 2) return pathways;
  try {
    const [metabolism, disease] = await Promise.all([membersOf(METABOLISM), membersOf(DISEASE)]);
    const rank = (p) => (metabolism.has(p.id) ? 0 : disease.has(p.id) ? 2 : 1);
    return [...pathways].sort((a, b) => rank(a) - rank(b));
  } catch (err) {
    console.error(err);
    return pathways;
  }
}

export async function pathwaysOf(accession) {
  if (!/^[A-Z0-9]{6,10}$/.test(accession)) return [];
  const res = await fetch(`${BASE}/data/mapping/UniProt/${accession}/pathways?species=9606`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Reactome ${res.status}`);
  return (await res.json()).map((p) => ({ id: p.stId, name: p.displayName }));
}

export async function pathwaysOfChebi(id) {
  if (!/^\d{1,9}$/.test(id)) return [];
  const res = await fetch(`${BASE}/data/mapping/ChEBI/${id}/pathways?species=9606`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`Reactome ${res.status}`);
  return (await res.json()).map((p) => ({ id: p.stId, name: p.displayName }));
}

export async function pathway(id) {
  if (!/^R-[A-Z]{3}-\d+$/.test(id)) return null;
  const res = await fetch(`${BASE}/data/query/${id}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`Reactome ${res.status}`);
  const p = await res.json();
  return {
    id,
    name: p.displayName,
    summary: (p.summation?.[0]?.text ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim(),
    image: `${BASE}/exporter/diagram/${id}.png`,
    url: `https://reactome.org/content/detail/${id}`,
  };
}
