import type { Status } from "./domain/status.types";
import { CodeRefSchema, type CodeRef } from "./schemas/codeSources.schema";

const RANGE_KEYS =  new Set(['start', 'end']);
const REGEX = /^\d+$/;

export function parseCodeRefBlock(rawText:string):Status<CodeRef>{
    const lines = rawText.split(/\r?\n/);
    let rawObject: Record<string,string|number> = Object.create(null);
    for(const rawLine of lines){
        const line = rawLine.trim();
        if(!line) continue;
        const index = line.indexOf(':');
        if(index===-1) return {status:'error', code: 'ERR_INVALID_INPUT'};

        const key = line.slice(0,index).trim();
        const value = line.slice(index+1).trim();
        if(!key||!value||Object.hasOwn(rawObject, key)) return {status: 'error', code: 'ERR_INVALID_INPUT'};

        if(RANGE_KEYS.has(key)){
            if(!REGEX.test(value)) return {status: 'error',code:'ERR_INVALID_INPUT'};

            const parsedNumber = Number(value);
            if(!Number.isSafeInteger(parsedNumber)) return {status: 'error', code: 'ERR_INVALID_INPUT'};
            rawObject[key]=parsedNumber;
        }else{
            rawObject[key]=value;
        }
    }

    const parsed = CodeRefSchema.safeParse(rawObject);
    if(!parsed.success) return {status: 'error', code: 'ERR_INVALID_INPUT'};
    return{
        status: 'ok',
        data: parsed.data
    }
}