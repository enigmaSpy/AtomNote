import type { Status } from "@shared/domain/status.types";
import { resolveQuickNotePath } from "./resolve-quick-note-path";
import { readFileApp } from "@main/utils/file";

export async function readQuickNote(rootPath: string, filename: string):Promise<Status<string>>{
    const pathResult = await resolveQuickNotePath(rootPath, filename);
    if(pathResult.status === 'error') return pathResult;
    try {
        const content = await readFileApp(pathResult.data);
        return{
            status: 'ok',
            data: content
        }
    } catch (error) {
        return {
            status: 'error',
            code: 'ERR_READ_FAILED',
            details: String(error)
        };
    }
}