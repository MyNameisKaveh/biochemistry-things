// To add a feature or a data source, add one import and one entry here.
import help from "./features/help.js";
import protein from "./features/protein/index.js";
import * as uniprot from "./sources/uniprot.js";

export const features = [help, protein];
export const services = { sources: { uniprot } };
