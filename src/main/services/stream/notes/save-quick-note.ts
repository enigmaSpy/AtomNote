import type { Status } from "@shared/domain/status.types";
import type { QuickNote } from "@shared/domain/stream.types";
import { resolveQuickNotePath } from "./resolve-quick-note-path";
import { writeContentFile } from "@main/utils/file";

export async function saveQuickNote(rootPath: string, filename: string, content: string):Promise<Status<QuickNote>> {
    const pathResult = await resolveQuickNotePath(rootPath, filename);
    if(pathResult.status === 'error') return pathResult;

    const saveResult = await writeContentFile(content, pathResult.data);
    if(saveResult.status === 'error') return saveResult;
    return {
        status: 'ok',
        data: {
            filename,
            updatedAt: new Date().toISOString()
        }
    };
}