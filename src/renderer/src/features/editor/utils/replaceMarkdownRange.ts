export interface MarkdownRange{
    start: number;
    end: number;
}

export function replaceMarkdownRange(content: string, range:MarkdownRange, replacement:string ){
    const {start, end} = range;
    if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||end>content.length){ 
        return content;
    }
    return(
        content.slice(0,start)+replacement+content.slice(end)
    );
}