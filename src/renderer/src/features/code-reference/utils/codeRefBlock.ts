import type { Status } from "@shared/domain/status.types";
import type { CodeRef } from "@shared/schemas/codeSources.schema";

export function formatCodeRef(ref: CodeRef):Status<string>{
    if (/[\r\n\0]/.test(ref.file) || ref.file.trim() !== ref.file)return {
        status: 'error',
        code: 'ERR_PATH_NOT_FOUND'
    }
    return{
        status: 'ok',
        data: [
            "```code-ref",
            `source: ${ref.source}`,
            `file: ${ref.file}`,
            `mode: ${ref.mode}`,
            `start: ${ref.start}`,
            `end: ${ref.end}`,
            ...(ref.hash?[`hash: ${ref.hash}`]:[]),
            "```"
        ].join('\n')
    }
}

interface PlanInsertionResult{
    changes: {from: number, insert: string}
    selection: {anchor: number}
}
export function planInsertion(doc: string, at: number, block: string):Status<PlanInsertionResult>{
    if(!Number.isSafeInteger(at) || at<0||at>doc.length)return{
        status: 'error',
        code: 'ERR_OUTDATED_CURSOR_POSITION'
    }
    const before = doc.slice(0,at);
    const after = doc.slice(at);
    const left = !before || before.endsWith("\n\n")? "" :before.endsWith("\n") ? "\n" : "\n\n";
    const right = after.startsWith("\n\n")?"" :after.startsWith("\n") ? "\n" : "\n\n";
    const insert = left+block+right;

    return{
        status: 'ok',
        data:{
            changes: {from: at, insert},
            selection: {anchor: at+insert.length}
        }
    }
}
export function previewKey(id: string, path: string, file: string, start: string, end:string){
    return JSON.stringify([id,path,file,start,end]);
}