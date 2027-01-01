// To add a feature or a data source, add one import and one entry here.
import help from "./features/help.js";
import protein from "./features/protein/index.js";
import gene from "./features/gene/index.js";
import structure from "./features/structure/index.js";
import pathway from "./features/pathway/index.js";
import * as rcsb from "./sources/rcsb.js";
import * as reactome from "./sources/reactome.js";
import suggest from "./features/suggest/index.js";
import sequence from "./features/sequence/index.js";
import network from "./features/network/index.js";
import disease from "./features/disease/index.js";
import * as string from "./sources/string.js";
import * as opentargets from "./sources/opentargets.js";
import drugs from "./features/drugs/index.js";
import * as chembl from "./sources/chembl.js";
import molecule from "./features/molecule/index.js";
import * as pubchem from "./sources/pubchem.js";
import * as chebi from "./sources/chebi.js";
import daily from "./features/daily/index.js";
import motm from "./features/motm/index.js";
import * as pdb101 from "./sources/pdb101.js";
import * as ncbi from "./sources/ncbi.js";
import * as pdbe from "./sources/pdbe.js";
import * as uniprot from "./sources/uniprot.js";

export const features = [help, molecule, disease, protein, structure, pathway, drugs, network, gene, sequence, suggest, daily, motm];
export const services = {
  sources: { uniprot, ncbi, pdbe, rcsb, reactome, string, opentargets, chembl, pubchem, chebi, pdb101 },
  // Searches for a word as if it had been typed (used by spelling suggestions).
  search: async (text) => {
    for (const f of features) {
      const reply = f.id === "suggest" ? null : await f.onText?.(text, services);
      if (reply) return reply;
    }
    return null;
  },
  // Runs an action of another feature, for links that open the bot on a record.
  open: (feature, data) => features.find((f) => f.id === feature)?.onAction?.(data, services) ?? null,
  // Buttons that other features add to a card of the given kind.
  links: (kind, record) => features.flatMap((f) => f.links?.[kind]?.(record) ?? []),
};
