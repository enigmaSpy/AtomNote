import { readJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import type { AtomReferencesDisk } from "@shared/schemas/edges.schema";
import { ElectronsDiscSchema } from "@shared/schemas/electron.schema";
import type { AtomId, ElectronId } from "@shared/schemas/ids.schema";
import { isEnoent } from "@shared/utils/warning";
import { rm } from "node:fs/promises";
import { join } from "node:path";
import { purgeFromReferences } from "../references/purge-from-references";


export async function deleteAtom(rootPath: string, name: string, atomId: AtomId):Promise<Status<AtomReferencesDisk | undefined>>{
    const atomPath =join(rootPath, name)
    const electronMetaPath = join(atomPath, '.atom_data', 'electrons.json');
    

    const readResult = await readJsonWithSchema(electronMetaPath, ElectronsDiscSchema);
    
    const electronIds = readResult.status === 'ok'? Object.keys(readResult.data) as ElectronId[]:[];

    try {
        await rm(atomPath, {recursive: true})
    } catch (error) {
        if(isEnoent(error)){
            return {status: 'error',code: 'ERR_PATH_NOT_FOUND' ,details: `${atomPath} - delete Atom failed`}
        }
        return {status: 'error',code: 'ERR_ATOM_INVALID' ,details: (error as Error).message}
    }

    const purgeRes = await purgeFromReferences(rootPath, [atomId], electronIds);
    if(purgeRes.status !== 'ok') return {
        status: 'ok',
        data: undefined
    };


    return {
        status: 'ok', 
        data: purgeRes.data
    }
}