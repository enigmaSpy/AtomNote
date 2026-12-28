import type { Status } from "@shared/domain/status.types";
import { resolveQuickNotePath } from "./resolve-quick-note-path";
import { extname, join } from "node:path";
import { validateQuickNoteFilename } from "@shared/utils/fileName";
import { link, unlink } from "node:fs/promises";
import { isEexist } from "@shared/utils/warning";

export async function renameQuickNote(rootPath: string, filename: string, newName: string): Promise<Status<string>> {
    const pathResult = await resolveQuickNotePath(rootPath, filename);
    if(pathResult.status === 'error') return pathResult;

    const extension = extname(filename);
    const trimmedName = newName.trim();

    const newFilename = trimmedName.toLowerCase().endsWith(extension.toLowerCase())?trimmedName:`${trimmedName}${extension}`;
    const validation = validateQuickNoteFilename(newFilename);
    if(!validation.valid)return{
        status: 'error',
        code: 'ERR_INVALID_NAME',
        details: validation.reason
    }

    if(filename === newFilename)return{
        status: 'ok',
        data: filename
    }

    const oldPath = pathResult.data;
    const newPath = join(rootPath, 'notes', newFilename);
    try {
        await link(oldPath, newPath);
        try {
            await unlink(oldPath);
        } catch (error) {
            await unlink(newPath).catch(console.error);
            throw error;
        }
        return {
            status: 'ok',
            data: newFilename
        };
    } catch (error) {
        return {
            status: 'error',
            code: isEexist(error)
                ? 'ERR_ALREADY_EXISTS'
                : 'ERR_RENAME_FAILED',
            details: String(error)
        };
    }
}