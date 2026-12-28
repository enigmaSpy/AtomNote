import { getAppSettingsPath } from "@main/utils/appPaths";
import { writeJsonWithSchema } from "@main/utils/json";
import type { Status } from "@shared/domain/status.types";
import { AppSettingsPatchSchema, AppSettingsSchema, type AppSettings, type AppSettingsPatch } from "@shared/schemas/appSettings.schema";
import { safeParse } from "zod";
import { getAppSettings } from "./get-app-settings";

export async function updateAppSettings(patch: AppSettingsPatch): Promise<Status<AppSettings>>{
    const parsedPatch = safeParse(AppSettingsPatchSchema, patch);
    if(!parsedPatch.success)return{
        status: 'error',
        code: 'ERR_INVALID_INPUT'
    }

    const settings = await getAppSettings();
    if(settings.status === 'error') return settings;
    
    const { streamRootPath, lastView, lastWorldlineId } = parsedPatch.data;

    const updatedSettings: AppSettings = {
        ...settings.data,

        ...(streamRootPath !== undefined && { streamRootPath }),
        ...(lastView !== undefined && { lastView }),
        ...(lastWorldlineId !== undefined && { lastWorldlineId })
    };

    const saveSettings =await writeJsonWithSchema(getAppSettingsPath(), AppSettingsSchema, updatedSettings);
    if(saveSettings.status !== 'ok')return{
        status: 'error',
        code: saveSettings.status === 'invalid'
            ? 'ERR_SCHEMA_INVALID'
            : 'ERR_WRITE_FAILED'
    }
    return {
        status: 'ok',
        data: updatedSettings
    }
}