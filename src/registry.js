// To add a feature or a data source, add one import and one entry here.
import help from "./features/help.js";
import protein from "./features/protein/index.js";
import gene from "./features/gene/index.js";
import structure from "./features/structure/index.js";
import * as ncbi from "./sources/ncbi.js";
import * as pdbe from "./sources/pdbe.js";
import * as uniprot from "./sources/uniprot.js";

export const features = [help, protein, gene, structure];
export const services = {
  sources: { uniprot, ncbi, pdbe },
  // Buttons that other features add to a card of the given kind.
  links: (kind, record) => features.flatMap((f) => f.links?.[kind]?.(record) ?? []),
};
