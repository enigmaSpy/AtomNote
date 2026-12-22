import type { Worldline } from "@shared/domain/worldline.types";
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
export interface BuildGraphRes {atomNodes: AtomGraphNode[], electronNodes: ElectronGraphNode[], links: WorldlineGraphLink[]}
export type WorldlineGraphInput = Pick<Worldline, 'atoms'|'domains'|'references'|'links'>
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
                weight: 1.8
            });

            const electronLinks = links[electron.id];
            if(electronLinks){
                for(const target of electronLinks.atoms){
                    worldlineGraphLinks.push({
                        source: electron.id,
                        target,
                        type: 'link',
                        weight: 1
                    });
                }
                for(const target of electronLinks.electrons){
                    worldlineGraphLinks.push({
                        source: electron.id,
                        target,
                        type: 'link',
                        weight: 1
                    });
                }
            }
        }

        const atomRefs = references[atom.meta.id];
        if(atomRefs){
            for(const target of atomRefs.atoms){
                worldlineGraphLinks.push({
                    source: atom.meta.id,
                    target,
                    type: 'reference',
                    weight: 1.5
                });
            }
            for(const target of atomRefs.electrons){
                worldlineGraphLinks.push({
                    source: atom.meta.id,
                    target,
                    type: 'reference',
                    weight: 1
                });
            }
        }
        
    }
    const validNodeIds = new Set<AtomId|ElectronId>([...atomGraphNodes.map(node=>node.id), ...electronGraphNodes.map(node=>node.id)]);
    const validLinks = worldlineGraphLinks.filter(link=>validNodeIds.has(link.source)&&validNodeIds.has(link.target));
    return { atomNodes: atomGraphNodes, electronNodes: electronGraphNodes, links: validLinks }
}