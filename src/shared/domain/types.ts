import type { AtomMeta } from "@shared/schemas/atom";
import type { AtomReferencesDisk, ElectronLinksDisk } from "@shared/schemas/edges";
import type { AtomId, DomainId, ElectronId } from "@shared/schemas/ids";
import type { ErrorCode } from "@shared/utils/errors";

type Brand<T, B extends string>= T & {readonly __brand:B};
export type WorldlineId = Brand<string, 'WorldlineId'>


export interface Domain {
    name: string;
    color: string;
}
export type DomainsDict = Record<DomainId, Domain>;

export interface AtomView{
    name: string
    meta: AtomMeta;
    tags: string[];
    mastery: number;

    electrons: ElectronsViewDict;
}
export type AtomDict = Record<AtomId, AtomView>


export interface ElectronView{
    id: ElectronId
    ownerAtomId: AtomId
    filename: string
    tags: string[];
    mastery: number
    createdAt: string
    updatedAt: string
}

export type ElectronsViewDict = Record<ElectronId, ElectronView>
export type AtomCreatePayload = Omit<AtomMeta, 'id'|'domainId'|'createdAt'|'updatedAt'>


export interface Worldline {
    id: WorldlineId
    name: string
    rootPath: string
    domains: DomainsDict
    atoms: AtomDict
    references: AtomReferencesDisk;
    links: ElectronLinksDisk;
}

export type WarningReason =
    | 'unexpected-subfolder'
    | 'schema-invalid'
    | 'orphan-file'
    | 'unreadable'
    | 'unreadable-atom'
    | 'missing-edge-target'
    | 'unexpected-file'
    | 'write-failed'
    | 'unexpected-domain-id'
export interface StructuralWarning{
    path: string
    reason: WarningReason
    message: string
}

export interface ParsedWorldline{
    worldline: Worldline
    warnings: StructuralWarning[]
    electronToAtom:Record<ElectronId,AtomId>
}


export type Status<T = void> =
    | (0 extends 1 & T
        ? { status: 'ok'; data: T } 
        : [T] extends [void]
            ? { status: 'ok' }
            : { status: 'ok'; data: T })
    | { status: 'error'; code: ErrorCode; details?: string };

export interface UpdateElectronTagsReturn {
    electronTags: string[],
    atomTags: string[]
}

export type NodeRef = 
    | {type: 'atom', id: AtomId}
    | {type: 'electron', id: ElectronId};

export interface DeleteElectronResult{
    references: AtomReferencesDisk | undefined;
    atomTags: string[]
}