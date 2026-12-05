import { createAtom } from "@main/services/atom/atom-create";
import { deleteAtom } from "@main/services/atom/atom-delete";
import { renameAtom } from "@main/services/atom/atom-rename";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerAtomIpc():void{
    ipcMain.handle(IPC_CHANNELS.ATOM_CREATE, async(_event, rootPath,name, domainName, content)=>{
        return createAtom(rootPath, name, domainName, content);
    });
    ipcMain.handle(IPC_CHANNELS.ATOM_DELETE, async(_event, rootPath, name, atomId)=>{
        return deleteAtom(rootPath, name, atomId);
    })
    ipcMain.handle(IPC_CHANNELS.ATOM_RENAME, async(_event, rootPath, oldAtomName, newAtomName)=>{
        return renameAtom(rootPath, oldAtomName, newAtomName);
    })
}