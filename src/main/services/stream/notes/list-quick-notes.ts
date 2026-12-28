import type { Status } from "@shared/domain/status.types";
import type { QuickNote } from "@shared/domain/stream.types";
import { isEnoent } from "@shared/utils/warning";
import { readdir, stat } from "node:fs/promises";
import { extname, join } from "node:path";

export async function listQuickNotes(rootPath: string): Promise<Status<QuickNote[]>>{
    const notesPath = join(rootPath, 'notes');
    try {
        const entries = await readdir(notesPath, {withFileTypes:true});
        const allowedExt = new Set(['.md', '.txt']);

        const files = entries.filter(entry => entry.isFile() &&
            allowedExt.has(extname(entry.name).toLowerCase())
        );
        const notes = await Promise.all(
            files.map(async entry=>{
                const stats = await stat(join(notesPath, entry.name));
                return {
                    filename: entry.name,
                    updatedAt: stats.mtime.toISOString()
                }
            })
        );
        notes.sort((a,b)=>(b.updatedAt.localeCompare(a.updatedAt)));
        return {
            status: 'ok',
            data: notes
        };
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