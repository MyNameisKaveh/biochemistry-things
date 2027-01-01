const BASE = "https://rest.uniprot.org/uniprotkb";
const FIELDS = "accession,protein_name,gene_primary,organism_name,length,cc_function,ec,cc_catalytic_activity,xref_geneid,mass,cc_cofactor,cc_subcellular_location,cc_disease";
const HUMAN = "organism_id:9606 AND reviewed:true";

// Several features look at the same words, so recent searches are kept.
const recent = new Map();

export function search(input) {
  const key = input.trim().toLowerCase();
  if (!recent.has(key)) {
    if (recent.size >= 100) recent.delete(recent.keys().next().value);
    recent.set(key, find(input).catch((err) => {
      recent.delete(key);
      throw err;
    }));
  }
  return recent.get(key).then((found) => [...found]);
}

async function find(input) {
  const term = input.replace(/[^\p{L}\p{N} .,'()-]/gu, " ").trim().slice(0, 80);
  if (term.length < 2) return [];

  // 1) exact gene name, 2) protein name
  if (/^[A-Za-z0-9-]+$/.test(term)) {
    const byGene = await query(`gene_exact:${term} AND ${HUMAN}`);
    if (byGene.length) return byGene;
  }
  const byName = await query(`protein_name:"${term}" AND ${HUMAN}`);
  const exact = (p) => (p.name.toLowerCase() === term.toLowerCase() ? 0 : 1);
  return byName.sort((a, b) => exact(a) - exact(b));
}

export async function get(accession) {
  if (!/^[A-Z0-9]{6,10}$/.test(accession)) return null;
  const res = await fetch(`${BASE}/${accession}.json?fields=${FIELDS}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`UniProt ${res.status}`);
  return normalize(await res.json());
}

async function query(q) {
  const params = new URLSearchParams({ query: q, fields: FIELDS, size: "5", format: "json" });
  const res = await fetch(`${BASE}/search?${params}`);
  if (!res.ok) throw new Error(`UniProt ${res.status}`);
  return (await res.json()).results.map(normalize);
}

function normalize(e) {
  const desc = e.proteinDescription ?? {};
  const main = desc.recommendedName ?? desc.submissionNames?.[0];
  const comments = (type) => (e.comments ?? []).filter((c) => c.commentType === type);
  return {
    accession: e.primaryAccession,
    name: main?.fullName?.value ?? e.primaryAccession,
    gene: e.genes?.[0]?.geneName?.value,
    organism: e.organism?.scientificName,
    length: e.sequence?.length,
    ec: (main?.ecNumbers ?? []).map((n) => n.value),
    reactions: comments("CATALYTIC ACTIVITY").map((c) => c.reaction?.name).filter(Boolean),
    function: comments("FUNCTION").flatMap((c) => c.texts ?? []).map((t) => clean(t.value)).join(" "),
    mass: e.sequence?.molWeight,
    cofactors: unique(comments("COFACTOR").flatMap((c) => c.cofactors ?? []).map((c) => c.name)),
    locations: unique(
      comments("SUBCELLULAR LOCATION").flatMap((c) => c.subcellularLocations ?? []).map((l) => l.location?.value),
    ),
    diseases: unique(
      comments("DISEASE").map((c) => c.disease && `${c.disease.diseaseId} (${c.disease.acronym})`),
    ),
    geneId: (e.uniProtKBCrossReferences ?? []).find((x) => x.database === "GeneID")?.id,
    url: `https://www.uniprot.org/uniprotkb/${e.primaryAccession}`,
  };
}

// Removes literature references such as "(PubMed:123, PubMed:456)".
function clean(text) {
  return text.replace(/\s*\((?=[^()]*PubMed:)[^()]*\)/g, "");
}

// Experimental PDB structures of one protein, X-ray first, then NMR, then EM;
// within a method: most residues, fewest copies, best resolution.
// Fetched only on demand: some proteins have hundreds of entries.
export async function structures(accession) {
  if (!/^[A-Z0-9]{6,10}$/.test(accession)) return [];
  const res = await fetch(`${BASE}/${accession}.json?fields=xref_pdb`);
  if (!res.ok) throw new Error(`UniProt ${res.status}`);
  const refs = (await res.json()).uniProtKBCrossReferences ?? [];
  return refs
    .filter((x) => x.database === "PDB")
    .map((x) => {
      const prop = (key) => x.properties?.find((p) => p.key === key)?.value ?? "";
      const chains = prop("Chains");
      const covered = Math.max(0, ...[...chains.matchAll(/(\d+)-(\d+)/g)].map((m) => m[2] - m[1] + 1));
      const copies = chains.split("=")[0].split("/").length;
      return { id: x.id, method: prop("Method"), resolution: prop("Resolution"), chains, covered, copies };
    })
    .sort(
      (a, b) =>
        rank(a) - rank(b) ||
        b.covered - a.covered ||
        a.copies - b.copies ||
        (parseFloat(a.resolution) || 99) - (parseFloat(b.resolution) || 99),
    );
}

function rank(s) {
  const order = ["X-ray", "NMR", "EM"].indexOf(s.method);
  return order < 0 ? 3 : order;
}

// Human proteins matching any of several spellings (gene name or protein name).
export async function searchAny(words) {
  const safe = words.filter((w) => /^[A-Za-z0-9-]{3,25}$/.test(w));
  if (!safe.length) return [];
  const clauses = safe.flatMap((w) => [`gene_exact:${w}`, `protein_name:${w}`]);
  const found = await query(`(${clauses.join(" OR ")}) AND ${HUMAN}`);
  const wanted = new Set(safe.map((w) => w.toLowerCase()));
  const exact = (p) => (wanted.has((p.gene ?? "").toLowerCase()) || wanted.has(p.name.toLowerCase()) ? 0 : 1);
  return found.sort((a, b) => exact(a) - exact(b));
}

function unique(values) {
  return [...new Set(values.filter(Boolean))];
}

// The amino acid sequence is fetched only when asked for.
export async function sequence(accession) {
  if (!/^[A-Z0-9]{6,10}$/.test(accession)) return null;
  const res = await fetch(`${BASE}/${accession}.json?fields=sequence,gene_primary`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`UniProt ${res.status}`);
  const e = await res.json();
  return { gene: e.genes?.[0]?.geneName?.value, value: e.sequence?.value ?? "", mass: e.sequence?.molWeight };
}

// Accessions of all human enzymes with a recorded reaction. A long list, used by scheduled posts.
export async function enzymes() {
  const params = new URLSearchParams({ query: `cc_catalytic_activity:* AND ${HUMAN}`, format: "list" });
  const res = await fetch(`${BASE}/stream?${params}`);
  if (!res.ok) throw new Error(`UniProt ${res.status}`);
  return (await res.text()).split("\n").filter(Boolean).sort();
}
