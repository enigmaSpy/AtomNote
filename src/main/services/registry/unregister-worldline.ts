import type { WorldlineId } from "@shared/schemas/ids.schema";
import { getRegistry } from "./get-registry";
import { WorldlineRegistrySchema } from "@shared/schemas/worldlineRegistry.schema";
import { getWorldlineRegistryPath } from "@main/utils/appPaths";
import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";


export async function unregisterWorldline(id: WorldlineId):Promise<Status>{
    const registryRead = await getRegistry();
    if (registryRead.status === 'error') return registryRead;

    let wordlines = registryRead.data.worldlines;
    const lengthBefore = wordlines.length;
    wordlines = wordlines.filter(({id:wId})=>wId!==id);
    if(lengthBefore === wordlines.length) return {status: 'ok'}

    const registryWrite = await writeJsonWithSchema(getWorldlineRegistryPath(), WorldlineRegistrySchema, registryRead.data);
        if(registryWrite.status === 'invalid'){return{
            status: 'error',
            code: 'ERR_REGISTRY_INVALID'
        }}else if(registryWrite.status === 'write-failed')return{
            status: 'error',
            code: 'ERR_REGISTRY_WRITE_FAILED'
        }
        return {status: 'ok'}
}