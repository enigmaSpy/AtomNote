import { MarkdownEditorContext, MarkdownPre } from '@renderer/features/editor/components/markdown/MarKdownPre';
import { MarkdownLink } from '@renderer/features/editor/components/markdown/MarkdownLink';
import { MarkdownPreview } from '@renderer/shared/components/markdown/MarkdownPreview';
import type { Components } from 'react-markdown';
import { markdownUrlTransform } from '../../utils/markdownUrlTransform';

interface NotePreviewProps {
    content: string;
    onContentChange: (content: string) => void;
}

const markdownComponents: Components = {
    pre: MarkdownPre,
    a: MarkdownLink
};

export const NotePreview = ({
    content,
    onContentChange
}: NotePreviewProps) => {
    return (
        <MarkdownEditorContext.Provider
            value={{ content, onContentChange }}
        >
            <MarkdownPreview
                content={content}
                components={markdownComponents}
                urlTransform={markdownUrlTransform}
            />
        </MarkdownEditorContext.Provider>
    );
};