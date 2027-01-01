const P = "https://pubchem.ncbi.nlm.nih.gov/rest/pug/compound/cid/5793";
for (const u of [`${P}/PNG?image_size=large`, `${P}/SDF?record_type=3d`]) {
  const r = await fetch(u, { headers: { origin: "https://example.com", referer: "https://example.com/" } });
  console.log("PROBE", r.status, u, JSON.stringify([...r.headers].filter(([k]) => /content-type|content-length|cross-origin|access-control|x-frame|content-security|location|throttl/i.test(k))));
}
const C = "https://reactome.org/ContentService/data";
const t = await (await fetch(`${C}/pathway/R-HSA-1430728/containedEvents/stId`)).text();
console.log("PROBE events", t.length, t.slice(0, 200));
const list = await (await fetch(`${C}/mapping/ChEBI/4167/pathways?species=9606`)).json();
for (const p of list) console.log("PROBE", t.includes(p.stId) ? "METAB" : "     ", p.stId, p.displayName);
for (const id of ["17234", "17634"]) {
  const r = await fetch(`${C}/mapping/ChEBI/${id}/pathways?species=9606`);
  for (const p of r.ok ? await r.json() : []) console.log("PROBE", id, t.includes(p.stId) ? "METAB" : "     ", p.stId, p.displayName);
}
