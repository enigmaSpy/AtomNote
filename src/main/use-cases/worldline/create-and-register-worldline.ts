import { registerWorldline } from "@main/services/registry/register-worldline";
import { createWorldline } from "@main/services/worldline/create-worldline";
import type { Status } from "@shared/domain/status.types";
import type { CreateWorldlineRes } from "@shared/domain/worldline.types";
import { validateFileName } from "@shared/utils/fileName";
import { join } from "node:path";

export async function createAndRegisterWorldline(dirName: string, name: string):Promise<Status<CreateWorldlineRes>>{
    if(!validateFileName(name).valid) return {
        status: 'error',
        code: 'ERR_INVALID_NAME'
    }
    const targetPath = join(dirName, name)
    const created = await createWorldline(targetPath, name);
    if(created.status === 'error') return created;
    const createdWorldline = created.data;
    const registered = await registerWorldline(createdWorldline.rootPath, createdWorldline.id, createdWorldline.name);
    if(registered.status === 'error') return registered;

    return{
        status: 'ok',
        data: created.data
    }
}