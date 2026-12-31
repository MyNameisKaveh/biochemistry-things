// Short description of a structure. Optional: returns "" if unavailable.
export async function title(id) {
  try {
    const res = await fetch(`https://www.ebi.ac.uk/pdbe/api/pdb/entry/summary/${id.toLowerCase()}`);
    if (!res.ok) return "";
    return (await res.json())[id.toLowerCase()]?.[0]?.title ?? "";
  } catch {
    return "";
  }
}
