import { unregisterWorldline } from "@main/services/registry/unregister-worldline";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerRegistryIcp():void{
    ipcMain.handle(IPC_CHANNELS.REGISTRY_UNREGISTER, async(_event, id)=>{
        return unregisterWorldline(id);
    })
}