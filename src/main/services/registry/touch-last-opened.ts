import type { Status } from "@shared/domain/status.types";
import { getRegistry } from "./get-registry";
import { writeJsonWithSchema } from "@main/utils/json";
import { WorldlineRegistrySchema } from "@shared/schemas/worldlineRegistry.schema";
import { getWorldlineRegistryPath } from "@main/utils/appPaths";

export async function touchLastOpened(id):Promise<Status>{
    const registry = await getRegistry();
    if(registry.status === 'error') return registry;

    const worldline = registry.data.worldlines.find(w=>w.id===id);
    if(!worldline) return{
        status: 'error',
        code: 'ERR_WORLDLINE_NOT_FOUND'
    }
    worldline.lastOpenedAt = new Date().toISOString();
    
    const writeResult = await writeJsonWithSchema(getWorldlineRegistryPath(), WorldlineRegistrySchema, registry.data);
    if(writeResult.status !== 'ok'){
        console.warn(writeResult.status);
        return{
            status: 'error',
            code: 'ERR_WRITE_FAILED',
            details: writeResult.status
        }
    }
    return {status: 'ok'}
}