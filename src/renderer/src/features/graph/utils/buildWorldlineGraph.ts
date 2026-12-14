import type { AtomDict, AtomView } from "@shared/domain/atom.types";
import type { ElectronToAtom, ElectronView } from "@shared/domain/electron.types";
import type { DomainsDict, Worldline } from "@shared/domain/worldline.types";
import type { AtomReferencesDisk } from "@shared/schemas/edges.schema";
import type { AtomId, DomainId, ElectronId } from "@shared/schemas/ids.schema";
import { removeFileExt } from "@shared/utils/fileName";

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
export interface BuildGraphRes {atomNodes: AtomGraphNode[], electronNodes: ElectronGraphNode[], links: WorldlineGraphLink[]}
type WorldlineGraphInput = Pick<Worldline, 'atoms'|'domains'|'references'|'links'>
export const buildWorldlineGraph = ({atoms, references, links, domains}:WorldlineGraphInput):BuildGraphRes=>{
    const atomGraphNodes:AtomGraphNode[] = [];
    const electronGraphNodes:ElectronGraphNode[] = [];

    const worldlineGraphLinks: WorldlineGraphLink[] = [];

    for(const atom of Object.values(atoms)){
        const domain =atom.meta.domainId===null?null:domains[atom.meta.domainId];
        const electrons = Object.values(atom.electrons)
        atomGraphNodes.push({
            type: "atom",
            id: atom.meta.id,
            domainId: atom.meta.domainId,
            electronCount: electrons.length,
            name: atom.name,
            color: domain?.color ?? "#888",
            mastery:atom.mastery,
            tags: atom.tags,
            domainName: domain?.name ?? null
        });
        for(const electron of electrons){
            electronGraphNodes.push({
                type: "electron",
                id: electron.id,
                ownerAtomId: electron.ownerAtomId,
                name:electron.filename,
                color: domain?.color??"#888",
                mastery: electron.mastery,
                tags: electron.tags,
                domainName: domain?.name??null,
            });
            worldlineGraphLinks.push({
                source: atom.meta.id,
                target: electron.id,
                type: 'ownership',
                weight: 1
            });
        }
        const atomRefs = references[atom.meta.id]?.atoms;
            if(atomRefs){
                for(const atomRef of atomRefs){
                    worldlineGraphLinks.push({
                        source: atom.meta.id,
                        target: atomRef,
                        type: 'reference',
                        weight: 1
                    });
                }
            }
        const electronRefs = references[atom.meta.id]?.electrons;
            if(electronRefs){
                for(const electronRef of electronRefs){
                    worldlineGraphLinks.push({
                        source: atom.meta.id,
                        target: electronRef,
                        type: 'reference',
                        weight: 1
                    });
            }
        }   
        
    }

    //TODO: linki
    return { atomNodes: atomGraphNodes, electronNodes: electronGraphNodes, links: worldlineGraphLinks }
}