// PDB-101 "Molecule of the Month". Article 1 appeared in January 2000, one per month since.
export async function article(date) {
  const number = (date.getUTCFullYear() - 2000) * 12 + date.getUTCMonth() + 1;
  const url = `https://pdb101.rcsb.org/motm/${number}`;
  const res = await fetch(url);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error(`PDB-101 ${res.status}`);
  const html = await res.text();
  const title = /<title>[^<]*Molecule of the Month:\s*([^<|]+)/i.exec(html)?.[1];
  return title ? { number, title: decode(title.trim()), url } : null;
}

function decode(text) {
  return text.replace(/&amp;/g, "&").replace(/&#39;|&apos;/g, "'").replace(/&quot;/g, '"');
}
