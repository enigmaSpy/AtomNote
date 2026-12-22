import type { Worldline } from "@shared/domain/worldline.types";
import type { WorldlineGraphLink, WorldlineGraphNode } from "./buildWorldlineGraph";
import type { ElectronToAtom } from "@shared/domain/electron.types";
import type { AtomId } from "@shared/schemas/ids.schema";

export type  AtomNoteRole = 
    | 'nucleus'
    | 'satellite'
    | 'owned'
    | 'referenced'
export type AtomViewNode = WorldlineGraphNode &{
    role: AtomNoteRole;
    x?: number;
    y?: number;
    fx?: number;
    fy?: number;
}
interface AtomGraphResult{
    nodes:AtomViewNode[],
    links:WorldlineGraphLink[]
}
type AtomGraphInput = Pick<Worldline, 'atoms'|'domains'|'references'|'links'>
export const buildAtomGraph=(worldline: AtomGraphInput ,electronToAtom: ElectronToAtom, atomId: AtomId):AtomGraphResult=>{
    const nodes: AtomViewNode[] = [];
    const links: WorldlineGraphLink[] = [];
    const atoms =worldline.atoms;
    const atom = atoms[atomId]
    if(!atom) return {nodes: [], links:[]};
    const domain =  atom?.meta.domainId ? worldline.domains[atom?.meta.domainId]:null;
    const electrons = Object.values(atom.electrons);
    nodes.push({
        type: 'atom',
        role: 'nucleus',
        id: atomId,
        domainId: atom?.meta.domainId,
        domainName: domain?.name??null,
        color: domain?.color??"#888888",
        electronCount: electrons.length,
        name:atom.name,
        mastery: atom.mastery,
        tags: atom.tags,
        x:0,
        y: 0,
        fx: 0,
        fy: 0
    });
    const electronLinks = worldline.links;
    for(const electron of electrons){
        nodes.push({
            type: 'electron',
            role: 'owned',
            id: electron.id,
            ownerAtomId: atomId,
            domainName: domain?.name??null,
            color: domain?.color??"#888888",
            name:electron.filename,
            mastery: electron.mastery,
            tags: electron.tags,
        });
        
    }
    const references = worldline.references[atomId];
    const atomRefs =references?.atoms??[];
    const electronRefs = references?.electrons??[];

    for(const atomRefId of atomRefs){
        if(!atoms[atomRefId]) continue;
        const currentAtom = atoms[atomRefId];
        const domainRef = currentAtom.meta.domainId? worldline.domains[currentAtom.meta.domainId]:null;
        nodes.push({
                type: 'atom',
                role: 'satellite',
                id: currentAtom.meta.id,
                domainId: currentAtom?.meta.domainId,
                domainName: domainRef?.name??null,
                color: domainRef?.color??"#888888",
                electronCount: Object.keys(currentAtom.electrons).length,
                name:currentAtom.name,
                mastery: currentAtom.mastery,
                tags: currentAtom.tags,
        });
        links.push({
            source: atomId,
            target:atomRefId,
            type: 'reference',
            weight: 1
        });
    }
    for(const electronRefId of electronRefs){
        const ownerAtomId = electronToAtom[electronRefId];
        if (!ownerAtomId) continue;
        const ownerAtom = atoms[ownerAtomId];
        if (!ownerAtom) continue;
        const electron = ownerAtom.electrons[electronRefId];
        if (!electron) continue;
        const ownerDomain = ownerAtom.meta.domainId? worldline.domains[ownerAtom.meta.domainId]:null;

        nodes.push({
            type: 'electron',
            role: 'referenced',
            id: electron.id,
            ownerAtomId,
            domainName: ownerDomain?.name ?? null,
            color: ownerDomain?.color ?? '#888888',
            name: electron.filename,
            mastery: electron.mastery,
            tags: electron.tags
        });
        links.push({
            source: atomId,
            target: electronRefId,
            type: 'reference',
            weight: 1
        });
    }
    return { nodes, links };
}