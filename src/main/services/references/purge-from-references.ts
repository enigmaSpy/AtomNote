import { readJsonWithSchema, writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { AtomReferencesSchema, type AtomReferencesDisk } from "@shared/schemas/edges.schema";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import { join } from "path";

export async function purgeFromReferences(rootPath: string, atomIds: AtomId[], electronIds: ElectronId[]):Promise<Status<AtomReferencesDisk|undefined>>{
    if(atomIds.length === 0 && electronIds.length === 0) return{
        status: 'ok',
        data: undefined
    };
    const atomIdsSet = new Set(atomIds);
    const electronIdsSet = new Set(electronIds);

    const referencePath =join(rootPath, '.worldline_data', 'references.json');
    const readResult = await readJsonWithSchema(
        referencePath,
        AtomReferencesSchema
    );
    if(readResult.status === 'not-found') {return{
        status: 'ok',
        data: undefined
    }}else if(readResult.status === 'invalid'){return{
        status: 'error',
        code: 'ERR_REFERENCE_INVALID'
    }}
    const references= readResult.data;
    if(!references) return{
        status: 'error',
        code: 'ERR_REFERENCE_READ_FAILED'
    }

    let hasChanged = false;

    for(const [id, refs] of Object.entries(references)){
        if(atomIdsSet.has(id as AtomId)){
            delete references[id];
            hasChanged = true;
            continue;
        }
        const atoms= refs.atoms.filter((atomId)=>!atomIdsSet.has(atomId));
        const electrons =refs.electrons.filter((electronId)=>!electronIdsSet.has(electronId));

        if(atoms.length===0&&electrons.length===0){
            delete references[id];
            hasChanged = true;
            continue;
        }
        if(refs.atoms.length !== atoms.length || refs.electrons.length !==electrons.length){
            references[id] = {atoms,electrons}
            hasChanged = true;
        }
    }

    if(!hasChanged){
        return {status: 'ok', data: undefined}
    }
    const writeResult = await writeJsonWithSchema(referencePath, AtomReferencesSchema, references);
    if(writeResult.status === 'write-failed'){return{
        status: 'error',
        code: 'ERR_REFERENCE_WRITE_FAILED'
    }}else if(writeResult.status === 'invalid')return{
        status: 'error',
        code: 'ERR_REFERENCE_INVALID'
    }

    return{
        status: 'ok',
        data: references
    }
}