import { normalizeRootPath } from "@main/utils/appPaths";
import type { Status } from "@shared/domain/status.types";
import { realpath } from "node:fs/promises";
import path from "node:path";

function isInsideRoot(rootPath:string, targetPath: string):boolean{
    const rel = path.relative(
        normalizeRootPath(rootPath),
        normalizeRootPath(targetPath)
    );
    return (rel!==''&&rel!=='..'&&!rel.startsWith('..'+path.sep)&&!path.isAbsolute(rel));
}

export async function resolveSafeCodePath(realRoot: string, relativeFile: string):Promise<Status<string>>{
    if(path.isAbsolute(relativeFile))return{
        status: 'error',
        code: 'ERR_CODEREF_FORBIDDEN_PATH'
    }
    const candidate = path.resolve(realRoot, relativeFile);
    if(!isInsideRoot(realRoot,candidate))return{
        status:'error',
        code:'ERR_CODEREF_FORBIDDEN_PATH'
    }
    try {
        const realTarget = await realpath(candidate);
        if(!isInsideRoot(realRoot,realTarget))return{
            status: 'error',
            code: 'ERR_CODEREF_FORBIDDEN_PATH'
        }
        return {status:'ok',data: realTarget }
    } catch (error) {
        return{
            status: 'error',
            code: 'ERR_CODEREF_FILE_NOT_FOUND',
        }
    }
}