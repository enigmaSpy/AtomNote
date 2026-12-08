import type { DirectoryStatus } from "@shared/domain/worldlineRegistry.types";
import { access, constants, stat } from "node:fs/promises";

export async function inspectDirectory(rootPath: string):Promise<DirectoryStatus>{
    try {
        const stats = await stat(rootPath);
        if(!stats.isDirectory()) return 'invalid';

        await access(rootPath, constants.R_OK| constants.X_OK);
        return 'available';
    } catch (error) {
        const err = error as NodeJS.ErrnoException;

        switch (err.code) {
            case 'ENOENT':
                return 'missing';
            case 'EACCES':
            case 'EPERM':
                return 'inaccessible';
            case 'ENOTDIR':
                return 'invalid'
            default:
                return 'inaccessible'
        }
    }
}