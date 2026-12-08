import type { AtomReferencesDisk, ElectronLinksDisk } from "@shared/schemas/edges.schema";
import type { AtomId, DomainId, ElectronId, WorldlineId } from "@shared/schemas/ids.schema";
import type { WorldlineMeta } from "@shared/schemas/worldline.schema";
import type { AtomDict } from "./atom.types";
import type { StructuralWarning } from "./warning.types";

export interface Domain {
    name: string;
    color: string;
}
export type DomainsDict = Record<DomainId, Domain>;

export interface Worldline extends WorldlineMeta {
    //id: WorldlineId
    //name: string
    rootPath: string;
    //domains: DomainsDict
    atoms: AtomDict;
    references: AtomReferencesDisk;
    links: ElectronLinksDisk;
}

export interface ParsedWorldline {
    worldline: Worldline;
    warnings: StructuralWarning[];
    electronToAtom: Record<ElectronId, AtomId>;
}

export interface CreateWorldlineRes{
    id: WorldlineId,
    name: string,
    rootPath: string
}