import { getCodeSourceRegistryPath } from "@main/utils/appPaths";
import { readJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { CodeSourceRegistrySchema, type CodeSourceRegistry } from "@shared/schemas/codeSources.schema";

export async function getCodeSourceRegistry():Promise<Status<CodeSourceRegistry>>{
    const registryResult = await readJsonWithSchema(getCodeSourceRegistryPath(), CodeSourceRegistrySchema);
    if(registryResult.status === 'not-found'){return{
        status: 'ok',
        data: {
            version: 1,
            sources: {}
        }
    }}else if(registryResult.status === 'invalid')return{
        status: 'error',
        code: 'ERR_CODESOURCE_INVALID'
    }
    return{
        status: 'ok',
        data: registryResult.data
    }
}