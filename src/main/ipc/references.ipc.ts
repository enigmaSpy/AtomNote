import { addReference, removeReference } from "@main/services/references/reference-mutate";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerReferencesIpc():void{
    ipcMain.handle(IPC_CHANNELS.REFERENCES_ADD, async(_event, rootPath, source, target)=>{
        return addReference(rootPath, source, target);
    }) 
    ipcMain.handle(IPC_CHANNELS.REFERENCES_REMOVE, async(_event, roootPath, source, target)=>{
        return removeReference(roootPath, source, target);
    })
}