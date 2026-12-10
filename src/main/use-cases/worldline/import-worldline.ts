import { registerWorldline } from "@main/services/registry/register-worldline";
import { inspectWorldline } from "@main/services/worldline/inspect-worldline";
import type { Status } from "@shared/domain/status.types";
import type { CreateWorldlineRes } from "@shared/domain/worldline.types";

export async function importWorldlineUseCase(rootPath: string): Promise<Status<CreateWorldlineRes>>{
    const inspected = await inspectWorldline(rootPath);
    if(inspected.status !== 'available') return {
        status: 'error',
        code: 'ERR_REGISTRY_LOAD_FAILED',
        details: inspected.status
    };
    const worldline = inspected.data
    const registered = await registerWorldline(worldline.rootPath, worldline.id, worldline.name);
    if(registered.status === 'error') return registered;
    return {
        status: 'ok',
        data: worldline
    }
}