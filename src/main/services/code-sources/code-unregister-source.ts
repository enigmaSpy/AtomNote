import { getCodeSourceRegistryPath } from "@main/utils/appPaths";
import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { CodeSourceRegistrySchema } from "@shared/schemas/codeSources.schema";
import type { CodeSourceId } from "@shared/schemas/ids.schema";
import { getCodeSourceRegistry } from "./code-get-source";

export async function unregisterCodeSource(id:CodeSourceId):Promise<Status>{
    const codeSourceRegistry = await getCodeSourceRegistry();
    if(codeSourceRegistry.status === 'error') return codeSourceRegistry;
    const codeSources = codeSourceRegistry.data.sources
    if(!Object.hasOwn(codeSources,id)) return{
        status: 'error',
        code: 'ERR_CODESOURCE_NOT_FOUND'
    }
    delete codeSources[id];
    const codeSourceWrite = await writeJsonWithSchema(getCodeSourceRegistryPath(),CodeSourceRegistrySchema, codeSourceRegistry.data);

    if(codeSourceWrite.status === 'invalid'){return{
        status: 'error',
        code: 'ERR_CODESOURCE_INVALID'
    }}else if(codeSourceWrite.status === 'write-failed')return{
        status: 'error',
        code: 'ERR_CODESOURCE_WRITE_FAILED'
    }
    return {status: 'ok'}
}