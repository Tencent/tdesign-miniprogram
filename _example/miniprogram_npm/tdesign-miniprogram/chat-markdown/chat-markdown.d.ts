import { SuperComponent, ComponentsOptionsType } from '../../../components/common/src/index';
import { TdChatMarkdownProps } from './type';
import StablePrefixLexer from './utils/stable-prefix';
export interface ChatMarkdownProps extends TdChatMarkdownProps {
}
export default class ChatMarkdown extends SuperComponent {
    options: ComponentsOptionsType;
    properties: TdChatMarkdownProps;
    data: {
        classPrefix: string;
        nodes: any[];
        name: string;
    };
    stableLexer: StablePrefixLexer<any>;
    observers: {
        content: (markdown: string) => void;
        streaming: () => void;
    };
    methods: {
        parseMarkdown(markdown: string): void;
    };
    lifetimes: {
        attached(): void;
    };
}
