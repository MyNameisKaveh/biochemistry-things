const BASE = "https://www.ebi.ac.uk/chebi/backend/api/public/compound";

// The molecule and its charged forms (conjugate acids and bases). Pathway
// databases usually list the form found in the cell, such as ATP(4−).
export async function forms(id) {
  const seen = new Set([Number(id)]);
  let wave = [Number(id)];
  for (let step = 0; step < 3 && wave.length && seen.size < 8; step++) {
    const found = await Promise.all(wave.map(related));
    wave = found.flat().filter((n) => !seen.has(n));
    wave.forEach((n) => seen.add(n));
  }
  return [...seen].map(String);
}

async function related(id) {
  const res = await fetch(`${BASE}/CHEBI%3A${id}/`);
  if (!res.ok) return [];
  const { ontology_relations: r = {} } = await res.json();
  return [...(r.outgoing_relations ?? []), ...(r.incoming_relations ?? [])]
    .filter((x) => /^is conjugate (acid|base) of$/.test(x.relation_type))
    .map((x) => (x.init_id === id ? x.final_id : x.init_id));
}
