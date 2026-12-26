import type { AtomMeta } from "@shared/schemas/atom.schema";
import type { AtomId } from "@shared/schemas/ids.schema";
import type { ElectronsViewDict } from "./electron.types";
import type { DomainsDict } from "./worldline.types";

export interface AtomView {
    name: string;
    meta: AtomMeta;
    tags: string[];
    mastery: number;

    electrons: ElectronsViewDict;
}
export type AtomDict = Record<AtomId, AtomView>;

export type AtomCreatePayload = Omit<AtomMeta, 'id' | 'domainId' | 'createdAt' | 'updatedAt'>;

export type AtomMutationOutput  = {
    atomMeta: AtomMeta;
    domain: DomainsDict | null;
};