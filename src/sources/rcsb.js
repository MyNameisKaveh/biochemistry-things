export const GROUPS = ["Protein only", "With small molecules or ions", "With other proteins or DNA"];

// Says what else each structure contains. Optional: returns {} if unavailable.
export async function contents(ids, accession) {
  const query = `query($ids: [String!]!) {
    entries(entry_ids: $ids) {
      rcsb_id
      polymer_entities { uniprots { rcsb_uniprot_container_identifiers { uniprot_id } } }
      nonpolymer_entities { nonpolymer_comp { chem_comp { id } } }
    }
  }`;
  try {
    const res = await fetch("https://data.rcsb.org/graphql", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ query, variables: { ids: ids.slice(0, 500) } }),
    });
    if (!res.ok) return {};
    const entries = (await res.json()).data?.entries ?? [];
    return Object.fromEntries(entries.filter(Boolean).map((e) => [e.rcsb_id, classify(e, accession)]));
  } catch {
    return {};
  }
}

function classify(entry, accession) {
  const isSelf = (chain) =>
    chain.uniprots?.some((u) => u.rcsb_uniprot_container_identifiers?.uniprot_id === accession);
  if (!(entry.polymer_entities ?? []).every(isSelf)) return GROUPS[2];
  return entry.nonpolymer_entities?.length ? GROUPS[1] : GROUPS[0];
}
