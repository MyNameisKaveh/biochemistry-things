const BASE = "https://reactome.org/ContentService";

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
