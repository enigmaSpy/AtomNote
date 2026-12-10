import { getPath } from "@main/services/helpers/get-path";
import { pickDirectory } from "@main/services/helpers/pickDirectory";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerHelpersIpc():void{
    ipcMain.handle(IPC_CHANNELS.HELPERS_GETPATH, async (_event, rootPath, atomName)=>{
        return getPath(rootPath, atomName);
    });
    ipcMain.handle(IPC_CHANNELS.HELPERS_PICK_DIR, async(_event)=>{
        return pickDirectory();
    })
}