const BASE = "https://eutils.ncbi.nlm.nih.gov/entrez/eutils";

export async function getGene(id) {
  if (!/^\d+$/.test(id)) return null;
  const res = await fetch(`${BASE}/esummary.fcgi?db=gene&id=${id}&retmode=json&tool=biochemistry-things`);
  if (!res.ok) throw new Error(`NCBI ${res.status}`);
  const g = (await res.json()).result?.[id];
  if (!g?.name) return null;
  return {
    id,
    symbol: g.name,
    name: g.description,
    organism: g.organism?.scientificname,
    chromosome: g.chromosome,
    location: g.maplocation,
    aliases: g.otheraliases,
    summary: g.summary,
    url: `https://www.ncbi.nlm.nih.gov/gene/${id}`,
  };
}
