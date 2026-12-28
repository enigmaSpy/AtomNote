import { getAppSettings } from "../settings/get-app-settings";
import { normalizeRootPathDir } from "@main/utils/appPaths";

export async function withStreamRoot<T>(action: (rootPath:string)=>Promise<T>){
    const settings = await getAppSettings();
    if(settings.status === 'error') return settings;
    const rootPath = settings.data.streamRootPath;
    if(!rootPath)return {
        status: 'error',
        code: 'ERR_STREAM_NOT_CONFIGURED'
    } as const;
    const normalizedPath =await normalizeRootPathDir(rootPath);
    if(normalizedPath.status === 'error') return normalizedPath;
    return action(normalizedPath.data)
}