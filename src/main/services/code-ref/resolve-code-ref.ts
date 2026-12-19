import type { CodeRefSyncState, ResolvedCodeRef } from "@shared/domain/codeRef.types";
import type { Status } from "@shared/domain/status.types";
import type { CodeRef } from "@shared/schemas/codeSources.schema";
import { getCodeSourceRegistry } from "../code-sources/code-get-source";
import { normalizeRootPathDir } from "@main/utils/appPaths";
import { resolveSafeCodePath } from "./safe-path";
import { readFile, stat } from "node:fs/promises";
import { createHash } from "node:crypto";
import { extname } from "node:path";

export async function resolveCodeRef(ref:CodeRef):Promise<Status<ResolvedCodeRef>>{
    const {source:id, file, start, end, hash}=ref;
    const codeSourceRegistry = await getCodeSourceRegistry();
    if(codeSourceRegistry.status === 'error')return codeSourceRegistry;

    const codeSources = codeSourceRegistry.data.sources
    const codeSource = Object.hasOwn(codeSources, id)? codeSources[id]:null;
    if(!codeSource)return{
        status: 'error',
        code:'ERR_CODESOURCE_UNMAPPED'
    }
    const realPath = await normalizeRootPathDir(codeSource.rootPath);
    if(realPath.status === 'error')return realPath;
    const safePath = await resolveSafeCodePath(realPath.data,file);
    if(safePath.status==='error')return safePath;
    
    let buffer:Buffer;
    try {
        const stats = await stat(safePath.data);
        if(!stats.isFile())return{
            status:'error',
            code: 'ERR_CODEREF_FILE_NOT_FOUND'
        }
        if(stats.size > 1024*1024)return{
            status: 'error',
            code: 'ERR_CODEREF_FILE_TOO_LARGE'
        }
        buffer = await readFile(safePath.data);
        
    } catch (error) {
        console.warn(error);
        return {status: 'error', code:'ERR_CODEREF_FILE_NOT_FOUND'}
    }
    if(buffer.subarray(0,8192).includes(0))return{
        status: 'error',
        code: 'ERR_CODEREF_BINARY_FILE'
    }

    const rawFile = buffer.toString('utf8');
    const lines = rawFile ===''?[]:rawFile.split(/\r?\n/);
    if(lines.length>0&&rawFile.endsWith('\n')){lines.pop()}
    
    const totalLines = lines.length;
    if(totalLines===0||start>totalLines)return{
        status: 'error',
        code: 'ERR_CODEREF_OUT_OF_RANGE'
    }
    const checkedEnd = Math.min(end, totalLines,start+500-1);
    const truncated = end>checkedEnd;
    const slicedLines = lines.slice(start-1,checkedEnd);
    const normalizeForHash = slicedLines.map((line)=>line.trimEnd()).join('\n');
    const currentHash = createHash('sha256').update(normalizeForHash, 'utf8').digest('hex').slice(0,16);
    const syncState:CodeRefSyncState = !hash? 'unpinned': hash.toLowerCase() === currentHash?'matched':'drifted';
    return {
        status: 'ok',
        data:{
            code: slicedLines.join('\n'),
            start,
            end: checkedEnd,
            totalLines,
            truncated,
            currentHash,
            syncState,
            language: extname(file).slice(1).toLocaleLowerCase()||'txt'
        }
    }   
}