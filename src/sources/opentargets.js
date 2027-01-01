const URL_ = "https://api.platform.opentargets.org/api/v4/graphql";

async function gql(query, variables) {
  const res = await fetch(URL_, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ query, variables }),
  });
  if (!res.ok) throw new Error(`Open Targets ${res.status}`);
  const body = await res.json();
  if (body.errors) throw new Error(`Open Targets: ${body.errors[0].message}`);
  return body.data;
}

export async function findDiseases(name) {
  const data = await gql(
    `query($q: String!) { search(queryString: $q, entityNames: ["disease"], page: {index: 0, size: 6}) { hits { id name } } }`,
    { q: name.slice(0, 80) },
  );
  return data.search.hits;
}

export async function disease(id) {
  if (!/^[A-Za-z]+_\d+$/.test(id)) return null;
  const data = await gql(
    `query($id: String!) { disease(efoId: $id) { name
       associatedTargets(page: {index: 0, size: 10}) { count rows { score target { approvedSymbol approvedName } } } } }`,
    { id },
  );
  const d = data.disease;
  if (!d) return null;
  return {
    id,
    name: d.name,
    total: d.associatedTargets.count,
    genes: d.associatedTargets.rows.map((r) => ({
      symbol: r.target.approvedSymbol,
      name: r.target.approvedName,
      score: r.score,
    })),
    url: `https://platform.opentargets.org/disease/${id}`,
  };
}
