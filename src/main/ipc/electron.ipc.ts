import { createElectron } from "@main/services/electron/electron-create";
import { deleteElectron } from "@main/services/electron/electron-delete";
import { readElectron } from "@main/services/electron/electron-read";
import { renameElectron } from "@main/services/electron/electron-rename";
import { saveElectron } from "@main/services/electron/electron-save";
import { setElectronTags } from "@main/services/electron/electron-set-tags";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerElectronIpc():void{
    ipcMain.handle(IPC_CHANNELS.ELECTRON_READ, async(_event, rootPath, atomName, filename)=>{
        return readElectron(rootPath, atomName, filename);
    });
    ipcMain.handle(IPC_CHANNELS.ELECTRON_SAVE, async(_event, rootPath, atomName,filename,content, electronId)=>{
        return saveElectron(rootPath, atomName, filename, content,electronId);
    });
    ipcMain.handle(IPC_CHANNELS.ELECTRON_CREATE, async(_event, rootPath, atomName, electronName)=>{
        return createElectron(rootPath, atomName, electronName);
    });
    ipcMain.handle(IPC_CHANNELS.ELECTRON_RENAME, async(_event, rootPath, atomName, electronId, newElectronName)=>{
        return renameElectron(rootPath, atomName, electronId, newElectronName);
    });
    ipcMain.handle(IPC_CHANNELS.ELECTRON_DELETE, async(_event, rootPath, atomName, electronId)=>{
        return deleteElectron(rootPath, atomName, electronId);
    });
    ipcMain.handle(IPC_CHANNELS.ELECTRON_SETTAGS, async(_event, rootPath, atomName, electronId, tagNames)=>{
        return setElectronTags(rootPath, atomName, electronId, tagNames);
    })
}
