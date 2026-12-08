import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import type { WorldlineId } from "@shared/schemas/ids.schema";
import { WorldlineMetaSchema, type WorldlineMeta } from "@shared/schemas/worldline.schema";
import { validateFileName } from "@shared/utils/fileName";
import { randomUUID } from "node:crypto";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { rm } from "node:fs/promises";
import type { CreateWorldlineRes } from "@shared/domain/worldline.types";
import { isEexist } from "@shared/utils/warning";

export async function createWorldline(parentDir: string, name: string):Promise<Status<CreateWorldlineRes>>{
    if(!validateFileName(name).valid)return{
        status: 'error',
        code: 'ERR_INVALID_NAME'
    }
    const worldlinePath = join(parentDir, name);
    try{
        await mkdir(worldlinePath, {recursive: false});
    }catch (error) {
        if(isEexist(error)){
            return { 
                status: 'error', 
                code: 'ERR_WORLDLINE_ALREADY_EXISTS',
            };
        }
        return { 
            status: 'error', 
            code: 'ERR_WORLDLINE_INVALID',
        };
    }
    let committed = false;
    
    try {
        const wId = randomUUID() as WorldlineId;
        const newWorldline:WorldlineMeta = {
            id: wId,
            domains: {},
            settings: {}
        }
        const writeWorldline = await writeJsonWithSchema(
            join(worldlinePath, '.worldline_data', 'worldline.json'),
            WorldlineMetaSchema,
            newWorldline
        );
        if(writeWorldline.status === 'invalid'){
            return {
                status: 'error',
                code: 'ERR_WORLDLINE_INVALID'
            }
        }else if(writeWorldline.status === 'write-failed'){
            return {
                status: 'error',
                code: 'ERR_WRITE_FAILED'
            }
        }
        committed = true;
        return {
            status: 'ok',
            data:{
                id: wId,
                name,
                rootPath: worldlinePath
            }
        }
    } catch (error) {
        console.warn(error);
        return {
            status: 'error',
            code: 'ERR_WRITE_FAILED'
        }
    }finally{
        if(!committed){
            try {
                await rm(worldlinePath, {recursive: true, force: true});
            } catch (error) {
                console.error('Worldline rollback failed: '+error);
            }
        }
    }
    
}