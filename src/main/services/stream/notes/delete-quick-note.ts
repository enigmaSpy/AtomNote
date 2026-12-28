import type { Status } from "@shared/domain/status.types";
import { resolveQuickNotePath } from "./resolve-quick-note-path";
import { unlink } from "node:fs/promises";
import { isEnoent } from "@shared/utils/warning";

export async function deleteQuickNote(rootPath: string, filename: string): Promise<Status> {
    const pathResult = await resolveQuickNotePath(rootPath, filename);
    if(pathResult.status === 'error') return pathResult;

    try {
        await unlink(pathResult.data);
        return {status: 'ok'}
    } catch (error) {
        return {
            status: 'error',
            code: isEnoent(error)
                ? 'ERR_PATH_NOT_FOUND'
                : 'ERR_DELETE_FAILED',
            details: String(error)
        };
    }
}