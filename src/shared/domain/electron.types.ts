import type { AtomReferencesDisk } from "@shared/schemas/edges.schema";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";

export interface ElectronView {
    id: ElectronId;
    ownerAtomId: AtomId;
    filename: string;
    tags: string[];
    mastery: number;
    createdAt: string;
    updatedAt: string;
    masteryEvaluatedAt: string | null;
}

export type ElectronsViewDict = Record<ElectronId, ElectronView>;

export interface UpdateElectronTagsReturn {
    electronTags: string[];
    atomTags: string[];
}

export interface DeleteElectronResult {
    references: AtomReferencesDisk | undefined;
    atomTags: string[];
}

export type ElectronToAtom = Record<ElectronId,AtomId>

export interface ElectronSavePayload {
    rootPath: string;
    atomName: string;
    filename: string;
    electronId: ElectronId;
    content: string;
}