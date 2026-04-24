import { type TokensList } from 'marked';
export interface LexMarkdownOptions extends Record<string, unknown> {
    cjkFriendly?: boolean;
}
export default function lexMarkdown(source: string, options?: LexMarkdownOptions): TokensList;
