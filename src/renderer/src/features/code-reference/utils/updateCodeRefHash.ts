export function updateCodeRefHash(block: string, hash: string){
    const hashPattern = /^([ \t]*hash[ \t]*:[ \t]*)[0-9a-f]+/im;
    
    if(hashPattern.test(block)){
        return block.replace(
            hashPattern,
            (_,prefix:string)=>`${prefix}${hash}`
        );
    }

    const newLine = block.includes("\r\n") ? "\r\n" : "\n";
    const closing= /^([ \t]*)(`{3,}|~{3,})[ \t]*$/;
    const lines = block.split(newLine);
    const lastLine = lines.at(-1);
    if(!lastLine) return block;

    const match = closing.exec(lastLine);
    if(!match) return block;
    const indentication = match[1]??'';

    lines.splice(lines.length-1,0,`${indentication}hash: ${hash}`);
    return lines.join(newLine);
}