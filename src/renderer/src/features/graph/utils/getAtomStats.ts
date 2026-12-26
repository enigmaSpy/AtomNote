import type { AtomView } from "@shared/domain/atom.types";
import type { ElectronLinksDisk, ReferenceObject } from "@shared/schemas/edges.schema";

function countConnections(refs?: ReferenceObject):number{
    if(!refs)return 0;
    return refs.atoms.length + refs.electrons.length;
}

export function getAtomStats(atom: AtomView, references: ReferenceObject|undefined, links:ElectronLinksDisk|undefined){
    const electrons = Object.values(atom.electrons);
    const electronCount = electrons.length;

    const referenceCount = countConnections(references);
    const wormholeCount = links?electrons.reduce((total, electron)=>
            total+countConnections(links[electron.id]),0):0;
    return{
        electronCount,
        referenceCount,
        wormholeCount
    }
}