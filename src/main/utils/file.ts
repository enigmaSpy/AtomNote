import type { Status } from "@shared/domain/status.types";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { isEexist, isEnotEmpty, isEperm } from "../../shared/utils/warning";
import { randomUUID } from "node:crypto";



export function readFileApp(...segments:string[]):Promise<string>{
    const filePath = join(...segments);
    return readFile(filePath, {encoding:'utf-8'});
}

export async function writeContentFile(content: string,...segments:string[]):Promise<Status>{
    const filePath = join(...segments);
    const tmp = `${filePath}.${process.pid}.${randomUUID}.tmp`
    try {
        await mkdir(dirname(filePath), {recursive: true});
        await writeFile(tmp, content, 'utf8');
        await rename(tmp, filePath);

        return {status: 'ok'}
    } catch (error) {
        await unlink(tmp).catch(()=>{});
        return{
            status: 'error',
            code: 'ERR_WRITE_FAILED',
            details: String(error)
        }
    }
}

export async function renameFile(rootPath: string,oldName: string,newName: string):Promise<Status>{
    try {
        await rename(join(rootPath, oldName),join(rootPath, newName));
        return { status: 'ok' };
    } catch (error) {
        if (isEexist(error) || isEnotEmpty(error)) {
            return {
                status: 'error',
                code: 'ERR_ALREADY_EXISTS',
                details: `${newName} exists`
            };
        }
        if (isEperm(error)) {
            return {
                status: 'error',
                code:'ERR_PERMISSION_DENIED',
                details: `${oldName}`
            };
        }
        return {
            status: 'error',
            code:'ERR_UNKNOWN',
            details: (error as Error).message
        };
    }
};