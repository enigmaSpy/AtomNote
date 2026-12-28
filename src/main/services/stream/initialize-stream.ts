import { normalizeRootPathDir } from "@main/utils/appPaths";
import type { Status } from "@shared/domain/status.types";
import { mkdir } from "fs/promises";
import { join } from "path";
import { updateAppSettings } from "../settings/update-app-settings";

export async function initializeStream(rootPath: string): Promise<Status<string>>{
    const normalizedPath = await normalizeRootPathDir(rootPath);
    if(normalizedPath.status === 'error') return normalizedPath;

    try {
        await Promise.all([
            mkdir(join(normalizedPath.data, 'journal'), { recursive: true }),
            mkdir(join(normalizedPath.data, 'notes'), { recursive: true })
        ]);
        const settingsResult = await updateAppSettings({
            streamRootPath: normalizedPath.data
        });

        if (settingsResult.status === 'error') return settingsResult;
        return {
            status: 'ok',
            data: normalizedPath.data
        }
    } catch (error) {
        console.error(error);
        return {
            status: 'error',
            code: 'ERR_WRITE_FAILED',
            details: String(error)
        }
    }
}