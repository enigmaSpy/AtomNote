import path from "node:path";
import { getRegistry } from "./get-registry";
import type { Status } from "@shared/domain/status.types";
import { writeJsonWithSchema } from "@main/utils/json";
import { WorldlineRegistrySchema } from "@shared/schemas/worldlineRegistry.schema";
import type { WorldlineId } from "@shared/schemas/ids.schema";
import { getWorldlineRegistryPath } from "@main/utils/appPaths";

const isWin = process.platform === 'win32';
const normalizeRootPath=(p:string):string=>{
    const resolved = path.resolve(p);
    return isWin ? resolved.toLowerCase(): resolved;
}

export async function registerWorldline(rootPath: string, id: WorldlineId, name: string):Promise<Status>{
    const normalizedRootPath = normalizeRootPath(rootPath);
    const registryRead = await getRegistry();
    if (registryRead.status === 'error') return registryRead;

    const worldlines = registryRead.data.worldlines;
    const exists = worldlines.some(w => w.id === id ||normalizeRootPath(w.rootPath) === normalizedRootPath);
    if (exists) return { status: 'error', code: 'ERR_WORLDLINE_ALREADY_REGISTERED' };

    worldlines.push({
        id,
        rootPath: path.resolve(rootPath),
        name,
        lastOpenedAt: null
    });

    const registryWrite = await writeJsonWithSchema(getWorldlineRegistryPath(), WorldlineRegistrySchema, registryRead.data);
    if(registryWrite.status === 'invalid'){return{
        status: 'error',
        code: 'ERR_REGISTRY_INVALID'
    }}else if(registryWrite.status === 'write-failed')return{
        status: 'error',
        code: 'ERR_REGISTRY_WRITE_FAILED'
    }
    return {status: 'ok'}
}