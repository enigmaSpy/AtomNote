import { createAtom } from "@main/services/atom/atom-create";
import { deleteAtom } from "@main/services/atom/atom-delete";
import { renameAtom } from "@main/services/atom/atom-rename";
import { updateAtomMeta } from "@main/services/atom/atom-update";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerAtomIpc():void{
    ipcMain.handle(IPC_CHANNELS.ATOM_CREATE, async(_event, rootPath,name, domain, content)=>{
        return createAtom(rootPath, name, domain, content);
    });
    ipcMain.handle(IPC_CHANNELS.ATOM_DELETE, async(_event, rootPath, name, atomId)=>{
        return deleteAtom(rootPath, name, atomId);
    })
    ipcMain.handle(IPC_CHANNELS.ATOM_RENAME, async(_event, rootPath, oldAtomName, newAtomName)=>{
        return renameAtom(rootPath, oldAtomName, newAtomName);
    })
    ipcMain.handle(IPC_CHANNELS.ATOM_UPDATE, async(_event, rootPath, atomName,atomId,patch)=>{
        return updateAtomMeta(rootPath, atomName,atomId,patch)
    })
}