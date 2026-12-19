import { getCodeSourceRegistryPath, normalizeRootPathDir } from "@main/utils/appPaths";
import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { CodeSourcePatchSchema, CodeSourceRegistrySchema, type CodeSource, type CodeSourcePatch } from "@shared/schemas/codeSources.schema";
import type { CodeSourceId } from "@shared/schemas/ids.schema";
import { getCodeSourceRegistry } from "./code-get-source";

export async function updateCodeSource(id:CodeSourceId, patch:CodeSourcePatch):Promise<Status<CodeSource>>{
    const parsedPatch = CodeSourcePatchSchema.safeParse(patch);
    if(!parsedPatch.success) return{status: 'error', code: 'ERR_CODESOURCE_INVALID'}
    const {rootPath, label}=parsedPatch.data;
   
    const codeSourceRegistry = await getCodeSourceRegistry();
    if(codeSourceRegistry.status==='error') return codeSourceRegistry;

    const codeSources = codeSourceRegistry.data.sources;
    const existingCS = Object.hasOwn(codeSources, id)?codeSources[id]:undefined;
    if(!existingCS)return{
        status: 'error',
        code: 'ERR_CODESOURCE_NOT_FOUND'
    }
    if(!rootPath&&!label)return{'status':'ok', data: existingCS}
    let nextRootPath = existingCS.rootPath;
    if(nextRootPath===existingCS.rootPath&&(label??existingCS.label)===existingCS.label)return{
        status: 'ok',
        data:existingCS
    }
    if(rootPath){
        const resolved = await normalizeRootPathDir(rootPath);
        if(resolved.status === 'error') return resolved;
        nextRootPath=resolved.data;
    }
    codeSources[id]={
        ...existingCS,
        label: label??existingCS.label,
        rootPath: nextRootPath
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