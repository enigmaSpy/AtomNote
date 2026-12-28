import { markdown } from '@codemirror/lang-markdown';
import type { EditorView } from '@codemirror/view';
import ReactCodeMirror from '@uiw/react-codemirror';
import type { MouseEventHandler, RefObject } from 'react';
import styles from './Markdown.module.css';

interface MarkdownEditorProps {
    content: string;
    onChange: (value: string) => void;
    onContextMenu?: MouseEventHandler<HTMLDivElement>;
    editorRef?: RefObject<EditorView | null>;
    readOnly?: boolean;
    height?: string;
}
const extensions = [markdown()];
export const MarkdownEditor = ({
    content,
    onChange,
    onContextMenu,
    editorRef,
    readOnly = false,
    height = '96svh'
}: MarkdownEditorProps) => {
    return (
        <div onContextMenu={onContextMenu}>
            <ReactCodeMirror
                value={content}
                className={styles.editMode}
                height={height}
                extensions={extensions}
                onChange={onChange}
                onCreateEditor={view => {
                    if (editorRef) {
                        editorRef.current = view;
                    }
                }}
                readOnly={readOnly}
                theme="dark"
            />
        </div>
    );
};