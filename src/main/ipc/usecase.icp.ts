import { createAndRegisterWorldline } from "@main/use-cases/worldline/create-and-register-worldline";
import { importWorldlineUseCase } from "@main/use-cases/worldline/import-worldline";
import { listWorldlines } from "@main/use-cases/worldline/list-worldlines";
import { openWorldline } from "@main/use-cases/worldline/open-worldline";
import { IPC_CHANNELS } from "@shared/ipc-contract";
import { ipcMain } from "electron";

export function registerUseCase():void{
    ipcMain.handle(IPC_CHANNELS.UC_LIST_WORLDLINE, async(_event)=>{
        return listWorldlines();
    });
    ipcMain.handle(IPC_CHANNELS.UC_CREATE_AND_REGISTER, async(_event, dirName, name)=>{
        return createAndRegisterWorldline(dirName, name);
    });
    ipcMain.handle(IPC_CHANNELS.UC_IMPORT_WORLDLINE, async (_event, rootPath)=>{
        return importWorldlineUseCase(rootPath);
    });
    ipcMain.handle(IPC_CHANNELS.UC_OPEN_WORLDLINE, async(_event, id)=>{
        return openWorldline(id);
    })
}