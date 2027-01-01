const r = await (await fetch("https://www.ebi.ac.uk/chebi/backend/api/public/compound/CHEBI%3A15422/")).json();
console.log("PROBE keys", Object.keys(r).join(","));
const o = r.ontology_relations ?? {};
console.log("PROBE relkeys", Object.keys(o).join(","));
for (const [k, v] of Object.entries(o)) console.log("PROBE", k, JSON.stringify(v.filter?.((x) => /conjugate|tautomer/.test(JSON.stringify(x)))).slice(0, 900), "| first:", JSON.stringify(v[0]));
