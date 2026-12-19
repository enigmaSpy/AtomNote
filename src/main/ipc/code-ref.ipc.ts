import { resolveCodeRef } from "@main/services/code-ref/resolve-code-ref";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { CodeRefSchema } from "@shared/schemas/codeSources.schema";
import { ipcMain } from "electron";

export function registerCodeRefIpc():void{
    ipcMain.handle(IPC_CHANNELS.CODEREF_RESOLVE, async(_event, ref)=>{
        const parsed = CodeRefSchema.safeParse(ref);
        if(!parsed.success) return{status:'error',code:'ERR_INVALID_INPUT'}
        return resolveCodeRef(ref);
    })
}