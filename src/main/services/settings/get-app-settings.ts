import { getAppSettingsPath } from "@main/utils/appPaths";
import { readJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { AppSettingsSchema, type AppSettings } from "@shared/schemas/appSettings.schema";

export async function getAppSettings():Promise<Status<AppSettings>>{
    const result = await readJsonWithSchema(getAppSettingsPath(), AppSettingsSchema);
    if(result.status === 'invalid'){ return{
        status: 'error',
        code: 'ERR_SCHEMA_INVALID'
    }}else if(result.status === 'not-found')return{
        status: 'ok',
        data: AppSettingsSchema.parse({})
    }

    return{
        status: 'ok',
        data: result.data
    }
}