import { app } from 'electron';
import { join } from 'node:path';

export function getAppDataPath(): string {
    return join(app.getPath('userData'), 'app-data');
}

export function getWorldlineRegistryPath(): string {
    return join(getAppDataPath(), 'worldlines.json');
}