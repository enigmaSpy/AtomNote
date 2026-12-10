import { getRegistry } from "@main/services/registry/get-registry";
import { touchLastOpened } from "@main/services/registry/touch-last-opened";
import { parseWorldline } from "@main/services/worldline/worldline-parser";
import type { Status } from "@shared/domain/status.types";
import type { ParsedWorldline } from "@shared/domain/worldline.types";
import type { WorldlineId } from "@shared/schemas/ids.schema";

export async function openWorldline(id: WorldlineId):Promise<Status<ParsedWorldline>> {
    const registry = await getRegistry();
    if(registry.status === 'error') return registry;

    const entry = registry.data.worldlines.find(w=>w.id===id);
    if(!entry) return { status: 'error', code: 'ERR_WORLDLINE_NOT_FOUND' }

    const parsed = await parseWorldline(entry.rootPath)
    if(parsed.status === 'error') return parsed;

    if(parsed.data.worldline.id !== id)return {status: 'error', code: 'ERR_WORLDLINE_ID_MISMATCH'}
    await touchLastOpened(id);
    return{
        status: 'ok',
        data: parsed.data
    }
}