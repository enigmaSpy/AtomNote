import type { ReferenceObject } from "@shared/schemas/edges.schema";

function areIdsEqual<T extends string>(prev: T[], curr: T[]):boolean{
    const prevSet = new Set(prev);
    const curSet = new Set(curr);

    if(prevSet.size !== curSet.size) return false;

    return [...curSet].every(id=> prevSet.has(id));
}

export function areReferencesEqual(prev: ReferenceObject, curr: ReferenceObject):boolean{
    return(
        areIdsEqual(prev.atoms, curr.atoms)&&areIdsEqual(prev.electrons, curr.electrons)
    )
}