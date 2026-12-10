import { inspectWorldline } from "@main/services/worldline/inspect-worldline";
import type { Status } from "@shared/domain/status.types";
import type { RegistryEntryView } from "@shared/domain/worldlineRegistry.types";
import { getRegistry } from "@main/services/registry/get-registry";

export async function listWorldlines():Promise<Status<RegistryEntryView[]>>{
    const registry = await getRegistry();
    if(registry.status === 'error') return registry;
    const worldlines = registry.data.worldlines;
    const views: RegistryEntryView[] = await Promise.all(worldlines.map(async(entry): Promise<RegistryEntryView>=>{
        try {
            const inspection = await inspectWorldline(entry.rootPath);
            if(inspection.status !== 'available') return{
                ...entry,
                availability: inspection.status
            }
            if(inspection.data.id !== entry.id)return{
                ...entry,
                availability: 'id-mismatch'
            }
            return{
                ...entry,
                name: inspection.data.name,
                availability: 'available'
            }
        } catch (error) {
            console.warn(error);
            return{
                ...entry,
                availability: 'inaccessible'
            }
        }
    }));
    views.sort((a,b)=>{
        if(a.lastOpenedAt === null && b.lastOpenedAt === null) return 0;
        if(a.lastOpenedAt === null) return -1;
        if(b.lastOpenedAt === null) return 1;
        return b.lastOpenedAt.localeCompare(a.lastOpenedAt);
    })
    return{
        status: 'ok',
        data: views
    }
}