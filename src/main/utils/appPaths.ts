import type { Status } from '@shared/domain/status.types';
import { app } from 'electron';
import {realpath, stat } from 'node:fs/promises';
import path, { join } from 'node:path';

export function getAppDataPath(): string {
    return join(app.getPath('userData'), 'app-data');
}

export function getWorldlineRegistryPath(): string {
    return join(getAppDataPath(), 'worldlines.json');
}
export function getCodeSourceRegistryPath(): string {
    return join(getAppDataPath(), 'code-sources.json');
}
export function getAppSettingsPath():string{
    return join(getAppDataPath(), 'settings.json')
}

const isWin = process.platform === 'win32';
export function normalizeRootPath(p:string):string{
    const resolved = path.resolve(p);
    return isWin ? resolved.toLowerCase(): resolved;
}

export async function normalizeRootPathDir(p:string):Promise<Status<string>>{
    try {
        const stats = await stat(p);
        if (!stats.isDirectory()) return {
                status: 'error',
                code: 'ERR_PATH_NOT_FOUND'
        };
        const canonicalPath = await realpath(p);
        return{
            status: 'ok',
            data: canonicalPath
        }
    } catch {
        return {
            status: 'error',
            code: 'ERR_PATH_NOT_FOUND'
        };
    }
}