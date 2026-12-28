import type { Status } from "@shared/domain/status.types";
import type { QuickNote } from "@shared/domain/stream.types";
import { validateQuickNoteFilename } from "@shared/utils/fileName";
import { isEexist } from "@shared/utils/warning";
import { stat, writeFile } from "node:fs/promises";
import { join } from "node:path";

export async function createQuickNote(rootPath: string, name: string): Promise<Status<QuickNote>>{
    let filename = name.trim();
    if (!/\.(md|txt)$/i.test(filename)) {
        filename += '.md';
    }
    const validateName = validateQuickNoteFilename(filename);
    if (!validateName.valid) return {
        status: 'error',
        code: 'ERR_INVALID_NAME',
        details: validateName.reason
    };

    const filePath = join(rootPath, 'notes', filename);
    try {
        await writeFile(filePath, '',{
            encoding: 'utf8',
            flag: 'wx'
        });
        const stats =await stat(filePath);
        return{
            status: 'ok',
            data: {
                filename,
                updatedAt: stats.mtime.toISOString()
            }
        }
    } catch (error) {
        if(isEexist(error))return{
            status: 'error',
            code: 'ERR_ALREADY_EXISTS'
        }
        return{
            status:'error',
            code: 'ERR_WRITE_FAILED',
            details: String(error)
        }
    }

}