import type { AtomId, DomainId, ElectronId } from "@shared/schemas/ids.schema";

interface BaseGraphNode{
    name: string;
    color: string;
    mastery: number;
    tags: string[];
    domainName: string | null;
}
export interface AtomGraphNode extends BaseGraphNode{
    type: 'atom';
    id: AtomId;
    domainId: DomainId|null;
    electronCount: number;
}
export interface ElectronGraphNode extends BaseGraphNode{
    type: 'electron';
    id: ElectronId;
    ownerAtomId: AtomId;
}
export interface WorldlineGraphLink {
    source: AtomId | ElectronId;
    target: AtomId | ElectronId;
    type: 'reference' | 'link' | 'ownership';
    weight: number;
}
export type WorldlineGraphNode =
    | AtomGraphNode
    | ElectronGraphNode;

export type GraphSearchMode =
    | 'all'
    | 'name'
    | 'domain'
    | 'tags';
    
export const buildWorldlineGraph = ()=>{}