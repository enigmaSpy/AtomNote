import { updateCodeRefHash } from "@renderer/features/code-reference/utils/updateCodeRefHash";
import { replaceMarkdownRange } from "../../utils/replaceMarkdownRange";
import { CodeReference } from "@renderer/features/code-reference/components/CodeReference";
import type { Components } from "react-markdown";
import { createContext, useContext } from "react";

export interface MarkdownPreviewProps {
    content: string;
    onContentChange:(content: string)=>void;
}
export const MarkdownEditorContext = createContext<MarkdownPreviewProps|null>(null);

export const MarkdownPre: NonNullable<Components["pre"]> = ({node,children,...props})=>{
    const editor = useContext(MarkdownEditorContext);
    const codeNode = node?.children[0];
    if (codeNode?.type !== "element" ||codeNode.tagName !== "code") {
        return <pre {...props}>{children}</pre>;
    }
    const classNames = codeNode.properties.className;

    const isCodeRef = Array.isArray(classNames)&&classNames.includes('language-code-ref');
    if(!isCodeRef){
        return <pre {...props}>{children}</pre>
    }
    
    const rawText = codeNode.children.map(child=>child.type==='text'?child.value:'').join('');
    const start = node?.position?.start.offset;
    const end = node?.position?.end.offset;

    const handleUpdateHash =(hash:string)=>{
        if(!editor||start===undefined||end===undefined) return;
        const block = editor.content.slice(start, end);
        const updatedBlock = updateCodeRefHash(block, hash);
        if(block===updatedBlock) return;

        const updatedContent = replaceMarkdownRange(editor.content, {start, end}, updatedBlock);
        editor.onContentChange(updatedContent);
    }

    return (
        <CodeReference
            key={rawText}
            rawText={rawText}
            {...(editor && start !== undefined && end !== undefined
                ? { onUpdateHash: handleUpdateHash }
                : {})}
        />
    );
}