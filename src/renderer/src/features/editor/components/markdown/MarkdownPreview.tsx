import Markdown, { type Components } from "react-markdown";
//import rehypeRaw from "rehype-raw";
import remarkGfm from "remark-gfm";
import styles from '../NoteEditor.module.css';
import { MarkdownLink } from "./MarkdownLink";
import { markdownUrlTransform } from "../../utils/markdownUrlTransform";
import { MarkdownEditorContext, MarkdownPre, type MarkdownPreviewProps } from "./MarKdownPre";

const markdownComponents: Components={
    pre: MarkdownPre,
    a: MarkdownLink
}

export const MarkdownPreview = ({content,onContentChange}:MarkdownPreviewProps) => {
    return (
        <MarkdownEditorContext.Provider value={{content,onContentChange}}>
            <div className={styles.previewMode}>   
                <Markdown
                    //rehypePlugins={[rehypeRaw]}
                    remarkPlugins={[remarkGfm]}
                    disallowedElements={['input']}
                    components={markdownComponents}
                    urlTransform={markdownUrlTransform}
                >{/*//TODO : remarkGfm odpala linki, do ogarnięcia + custom components*/} 
                    {content}
                </Markdown>
            </div>
        </MarkdownEditorContext.Provider>
    )
}
