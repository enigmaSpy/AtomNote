import { readJsonWithSchema, writeJsonWithSchema } from "@main/utils/json";
import type { NodeRef } from "@shared/domain/edges.types";
import type { Status } from "@shared/domain/status.types";
import { AtomReferencesSchema, ElectronLinksSchema, type AtomReferencesDisk, type ElectronLinksDisk, type ReferenceObject } from "@shared/schemas/edges.schema";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import { join } from "node:path";

type Op = 'add'|'remove';
function isReferenceEmpty(ref:ReferenceObject):boolean{
    return ref.atoms.length === 0 && ref.electrons.length === 0;
}
function applyOp(obj: ReferenceObject, op: Op, target: NodeRef): ReferenceObject{
    const key = target.type === 'atom'? 'atoms':'electrons';
    const current = obj[key];
    const updated = op === 'add'? [...new Set([...current, target.id])]
                                : current.filter(id=>id!==target.id);
    return {
        ...obj,
        [key]: updated
    }
}

async function mutateReference(rootPath:string, source: NodeRef, target: NodeRef, op: Op):Promise<Status<ReferenceObject>>{
    if(source.type===target.type&&source.id === target.id)return{
        status: 'error',
        code: 'ERR_INVALID_INPUT',
        details: 'source id cannot be the same as target id'
    }
    
    const isSourceAtom = source.type === 'atom';
    const sourceFile = isSourceAtom? 'references.json': 'links.json'
    const sourceSchema = isSourceAtom? AtomReferencesSchema:ElectronLinksSchema;
    const sourcePath = join(rootPath, '.worldline_data', sourceFile)
    const sourceResult = await readJsonWithSchema<AtomReferencesDisk|ElectronLinksDisk>(sourcePath, sourceSchema);

    let referenceObject:ReferenceObject={ atoms: [], electrons: [] };
    let referenceRoot: Record<AtomId, ReferenceObject>|Record<ElectronId, ReferenceObject> = {};
    if(sourceResult.status === 'invalid'){return{
        status: 'error',
        code: 'ERR_SCHEMA_INVALID',
        details: `${sourcePath}`
    }}else if(sourceResult.status === 'ok') {
        referenceRoot = sourceResult.data
        if(Object.hasOwn(referenceRoot, source.id)){
            referenceObject = referenceRoot[source.id];
        }
    }
    if(op === 'remove' && sourceResult.status === 'not-found')return{
        status: 'ok',
        data: {atoms: [], electrons: []}
    }
    if(op === 'remove' && sourceResult.status === 'ok' && !Object.hasOwn(referenceRoot, source.id))return{
        status: 'ok',
        data: {atoms: [], electrons: []}
    }

    const updatedReferences = applyOp(referenceObject, op, target);
    if(isReferenceEmpty(updatedReferences)){
        delete referenceRoot[source.id];
    }else{
        referenceRoot[source.id] = updatedReferences;
    }
    
    const writeResult = await writeJsonWithSchema<AtomReferencesDisk|ElectronLinksDisk>(sourcePath,sourceSchema, referenceRoot);
    if(writeResult.status === 'invalid'){return{
        status: 'error',
        code: 'ERR_SCHEMA_INVALID',
        details: `${sourcePath}`
    }}else if(writeResult.status === 'write-failed'){return{
        status: 'error',
        code: 'ERR_WRITE_FAILED',
        details: `${sourcePath}`
    }};
    return {status: 'ok', data: updatedReferences}
}

export function addReference(rootPath:string, source: NodeRef, target: NodeRef):Promise<Status<ReferenceObject>>{
    return mutateReference(rootPath, source, target, 'add');
}

export async function removeReference(rootPath:string, source: NodeRef, target: NodeRef):Promise<Status<ReferenceObject|null>>{
    const removeResult = await mutateReference(rootPath, source, target, 'remove');
    if(removeResult.status !== 'ok') return removeResult;
    const isEmpty = isReferenceEmpty(removeResult.data);
    return {status: 'ok', data:isEmpty? null:removeResult.data};
}