import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { ComponentProps } from 'react';
import styles from './Markdown.module.css';

interface MarkdownPreviewProps {
    content: string;
    components?: Components;
    urlTransform?: ComponentProps<typeof Markdown>['urlTransform'];
}

const defaultComponents: Components = {
    a: ({ children }) => <span>{children}</span>
};
export const MarkdownPreview = ({
    content,
    components,
    urlTransform
}: MarkdownPreviewProps) => {
    return (
        <div className={styles.previewMode}>
            <Markdown
                remarkPlugins={[remarkGfm]}
                components={{ ...defaultComponents, ...components }}
                urlTransform={urlTransform}
            >
                {content}
            </Markdown>
        </div>
    );
};