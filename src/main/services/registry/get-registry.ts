import { getWorldlineRegistryPath } from "@main/utils/appPaths";
import { readJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { WorldlineRegistrySchema, type WorldlineRegistry } from "@shared/schemas/worldlineRegistry.schema";

export async function getRegistry():Promise<Status<WorldlineRegistry>>{
    const registryResult = await readJsonWithSchema(getWorldlineRegistryPath(), WorldlineRegistrySchema);
    if(registryResult.status === 'not-found'){ return{
        status: 'ok',
        data:{
            version: 1,
            worldlines: []
        }
    }}else if(registryResult.status === 'invalid')return{
        status: 'error',
        code: 'ERR_REGISTRY_INVALID'
    }
    return{
        status: 'ok',
        data: registryResult.data
    }
}