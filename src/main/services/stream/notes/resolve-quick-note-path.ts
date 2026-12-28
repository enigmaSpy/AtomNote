import type { Status } from "@shared/domain/status.types";
import { validateQuickNoteFilename } from "@shared/utils/fileName";
import { isEnoent } from "@shared/utils/warning";
import { lstat } from "node:fs/promises";
import { join } from "node:path";

export async function resolveQuickNotePath(rootPath: string, filename: string):Promise<Status<string>>{
    const validation = validateQuickNoteFilename(filename);
    if (!validation.valid) return {
        status: 'error',
        code: 'ERR_INVALID_NAME',
        details: validation.reason
    };
    const notesPath = join(rootPath, 'notes');
    const filePath = join(notesPath, filename);
    try {
        const directory = await lstat(notesPath);
        const file = await lstat(filePath);
        if (!directory.isDirectory() || !file.isFile()) return {
            status: 'error',
            code: 'ERR_INVALID_INPUT'
        };
        return{
            status: 'ok',
            data: filePath
        }
    } catch (error) {
        return {
            status: 'error',
            code: isEnoent(error)
                ? 'ERR_PATH_NOT_FOUND'
                : 'ERR_READ_FAILED',
            details: String(error)
        };
    }
}