import { inspectDirectory } from "@main/utils/inspectDirectory";
import { readJsonWithSchema } from "@main/utils/json";
import type { InspectionStatus, } from "@shared/domain/status.types";
import { WorldlineMetaSchema } from "@shared/schemas/worldline.schema";
import path, { join } from "node:path";

export async function inspectWorldline(rootPath:string):Promise<InspectionStatus>{
    const inspectionResult = await inspectDirectory(rootPath);
    if(inspectionResult !== 'available') return {status: inspectionResult}

    const worldlinePath = join(rootPath, '.worldline_data', 'worldline.json');
    const readResult = await readJsonWithSchema(worldlinePath, WorldlineMetaSchema);
    if(readResult.status === 'invalid'){
        return {status: 'invalid'}
    }else if(readResult.status === 'not-found')return{status: 'invalid'}

    return {status: 'available', data:{
        id: readResult.data.id,
        name: path.basename(rootPath),
        rootPath
    }}
}