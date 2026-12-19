import type { CodeRef } from "./schemas/codeSources.schema";

export function serializeCodeRef(ref: CodeRef):string{
    const lines = [
        `source:${ref.source}`,
        `file:${ref.file}`,
        `mode:${ref.mode}`,
        `start:${ref.start}`,
        `end:${ref.end}`
    ];

    if(ref.hash){
        lines.push(`hash:${ref.hash}`)
    }
    return lines.join('\n');
}
export function createRefBlock(ref: CodeRef):string{
    return[
        "```code-ref",
        serializeCodeRef(ref),
        "```"
    ].join('\n');
}