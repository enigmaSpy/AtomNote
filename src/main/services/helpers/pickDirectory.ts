import { dialog } from "electron";

export async function pickDirectory():Promise<string|null>{
    const result = await dialog.showOpenDialog({
        title: 'Select direcory',
        properties: ["openDirectory"]
    });
    if(result.canceled) return null;
    return result.filePaths[0]??null;
}