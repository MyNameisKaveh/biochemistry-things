const P = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound";
const show = async (url, n = 600) => { const r = await fetch(url); console.log("PROBE", r.status, url, "->", (await r.text()).replace(/\s+/g, " ").slice(0, n)); await new Promise((f) => setTimeout(f, 400)); };
for (const t of ["same_parent_stereo", "same_parent", "same_connectivity"]) await show(`${P}/cid/5957/cids/JSON?cids_type=${t}`);
await show("https://reactome.org/ContentService/data/mapping/ChEBI/30616/pathways?species=9606", 300);
await show("https://reactome.org/ContentService/search/query?query=ATP&species=Homo%20sapiens&types=Chemical%20Compound&cluster=true", 1500);
await show("https://www.ebi.ac.uk/ols4/api/ontologies/chebi/terms?obo_id=CHEBI:15422", 3000);
await show("https://www.ebi.ac.uk/chebi/backend/api/public/compound/CHEBI%3A15422/", 2500);
