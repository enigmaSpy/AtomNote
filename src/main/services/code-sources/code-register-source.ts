import { getCodeSourceRegistryPath, normalizeRootPathDir } from "@main/utils/appPaths";
import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { CodeSourceRegistrySchema, type CodeSource } from "@shared/schemas/codeSources.schema";
import type { CodeSourceId } from "@shared/schemas/ids.schema";
import { getCodeSourceRegistry } from "./code-get-source";

export async function registerCodeSource(id:CodeSourceId, label:string, rootPath:string):Promise<Status<CodeSource>>{
    const pathDirNormalization = await normalizeRootPathDir(rootPath);
    if(pathDirNormalization.status === 'error') return pathDirNormalization;

    const normalizedRootPath = pathDirNormalization.data;
    const codeSourceRegistry = await getCodeSourceRegistry();
    if(codeSourceRegistry.status==='error') return codeSourceRegistry;

    const codeSources = codeSourceRegistry.data.sources;
    if(Object.hasOwn(codeSources, id))return{
        status: 'error',
        code: 'ERR_CODESOURCE_ALREADY_EXISTS'
    }
    codeSources[id]={
        id,
        label: label,
        rootPath: normalizedRootPath
    }
    const codeSourceWrite = await writeJsonWithSchema(getCodeSourceRegistryPath(), CodeSourceRegistrySchema,codeSourceRegistry.data);
    if(codeSourceWrite.status ==='invalid'){return{
        status: 'error',
        code: 'ERR_CODESOURCE_INVALID'
    }}else if(codeSourceWrite.status === 'write-failed')return{
        status: 'error',
        code: 'ERR_CODESOURCE_WRITE_FAILED'
    }
    return {status: 'ok', data: codeSources[id]}
}