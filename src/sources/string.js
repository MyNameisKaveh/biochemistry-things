const BASE = "https://string-db.org/api";
const params = (gene, extra) =>
  new URLSearchParams({ identifiers: gene, species: "9606", caller_identity: "biochemistry-things", ...extra });

export const isGene = (gene) => /^[A-Za-z0-9-]{2,20}$/.test(gene);

export async function partners(gene) {
  const res = await fetch(`${BASE}/json/interaction_partners?${params(gene, { limit: "8" })}`);
  if (res.status === 404) return [];
  if (!res.ok) throw new Error(`STRING ${res.status}`);
  return (await res.json()).map((p) => ({ gene: p.preferredName_B, score: p.score }));
}

export function networkImage(gene) {
  return `${BASE}/image/network?${params(gene, { add_white_nodes: "8", network_flavor: "confidence" })}`;
}
