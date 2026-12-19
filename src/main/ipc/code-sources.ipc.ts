import { getCodeSourceRegistry } from "@main/services/code-sources/code-get-source";
import { registerCodeSource } from "@main/services/code-sources/code-register-source";
import { unregisterCodeSource } from "@main/services/code-sources/code-unregister-source";
import { updateCodeSource } from "@main/services/code-sources/code-update-source";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { CodeSourcePatchSchema, CodeSourceSchema } from "@shared/schemas/codeSources.schema";
import { CodeSourceIdSchema } from "@shared/schemas/ids.schema";
import { ipcMain } from "electron";
import z from "zod";

export function registerCodeSourceIpc():void{
    ipcMain.handle(IPC_CHANNELS.CODESOURCE_GET_REGISTRY, async(_event)=>{
        return getCodeSourceRegistry();
    });
    ipcMain.handle(IPC_CHANNELS.CODESOURCE_REGISTER, async(_event,id,label,rootPath)=>{
        const parsed = CodeSourceSchema.safeParse({id, label, rootPath});
        if(!parsed.success) return{status:'error',code:'ERR_INVALID_INPUT'};
        const {id:pId, label:pLabel, rootPath:pRootPath} =parsed.data;
        return registerCodeSource(pId,pLabel,pRootPath);
    });
    ipcMain.handle(IPC_CHANNELS.CODESOURCE_UPDATE, (_event, id, patch)=>{
        const parsed = z.object({
            id: CodeSourceIdSchema,
            patch: CodeSourcePatchSchema
        }).safeParse({id, patch});
        if(!parsed.success) return{status:'error',code:'ERR_INVALID_INPUT'}
        const {id:pId, patch:pPatch} =parsed.data;
        return updateCodeSource(pId, pPatch);
    });
    ipcMain.handle(IPC_CHANNELS.CODESOURCE_UNREGISTER, async(_event, id)=>{
        const parsed = CodeSourceIdSchema.safeParse(id);
        if(!parsed.success)return {status:'error',code:'ERR_INVALID_INPUT'};
        return unregisterCodeSource(parsed.data);
    });
}