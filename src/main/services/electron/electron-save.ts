import { writeContentFile } from "@main/utils/file";
import type { LinksSyncResult } from "@shared/domain/edges.types";
import type { Status } from "@shared/domain/status.types";
import type { ElectronId } from "@shared/schemas/ids.schema";
import { syncElectronLinks } from "../wormhole/sync-electron-links";

export async function saveElectron(
    rootPath: string,
    atomName: string,
    filename: string, 
    content: string,
    electronId: ElectronId
): Promise<Status<LinksSyncResult>> {

    const writeResult = await writeContentFile(content, rootPath, atomName, filename);
    if(writeResult.status === 'error')return{
        status: 'error',
        code: writeResult.code==='ERR_WRITE_FAILED'?'ERR_ELECTRON_WRITE_FAILED':'ERR_UNKNOWN'
    }
    return syncElectronLinks(rootPath, electronId, content);
}

