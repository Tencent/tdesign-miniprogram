<template>
  <view :class="classPrefix + ' ' + classPrefix + '--normal'" :style="'' + tools._style([customStyle])">
    <chat-markdown-node :nodes="nodes" />
  </view>
</template>
<script>
import './polyfill';
import { prefix } from '@tdesign/uniapp/common/config';

import { uniComponent } from '@tdesign/uniapp/common/src/index';
import tools from '@tdesign/uniapp/common/utils.wxs';

import chatMarkdownNode from '../chat-markdown-node/chat-markdown-node.vue';
import { lexMarkdown } from './marked-lexer';
import StablePrefixLexer from './utils/stable-prefix';
import completeUnclosedInlineSyntax from './utils/stream-syntax';
import { resolveTailContent, injectTailToTokens } from './utils/tail-cursor';
import { hasLeakedInlineFormatting, maskInlineCodes, restoreMaskedInlineCodes } from './utils/marked-fallback';

import props from './props';

const name = `${prefix}-chat-markdown`;

export default {
  components: {
    chatMarkdownNode,
  },
  ...uniComponent({
    name,
    options: {
      multipleSlots: true,
      styleIsolation: 'shared',
    },

    props: {
      ...props,
    },
    data() {
      return {
        classPrefix: name,
        nodes: [],
        name,
        tools,
      };
    },

    watch: {
      content: {
        handler(markdown) {
          this.parseMarkdown(markdown);
        },
        immediate: true,
        deep: true,
      },
      streaming: {
        handler() {
          this.parseMarkdown(this.content);
        },
        deep: true,
      },
    },

    methods: {
      parseMarkdown(markdown) {
        try {
          // 缓存放实例上而非 data，避免参与响应式代理；immediate watcher 早于 created，故惰性初始化
          if (!this.stableLexer) this.stableLexer = new StablePrefixLexer();

          const { streaming } = this;
          const lexOptions = this.options;
          const tailChar = streaming?.hasNextChunk ? resolveTailContent(streaming?.tail) : null;

          // completeSyntax 会改写末尾语法，无法切分；校验不通过时回退完整解析
          const useStable = !!streaming?.hasNextChunk && streaming?.completeSyntax !== true;
          if (!useStable) this.stableLexer.reset();
          const stable = useStable
            ? this.stableLexer.lexSplit(markdown, JSON.stringify(lexOptions ?? {}), (source) =>
                lexMarkdown(source, lexOptions),
              )
            : null;
          // 缓存结果须与整篇解析一致：无 token 泄漏，且光标能注入尾部，否则回退完整解析
          if (stable) {
            const stableTokens = stable.prefix.concat(stable.tail);
            if (!hasLeakedInlineFormatting(stableTokens) && (!tailChar || injectTailToTokens(stable.tail, tailChar))) {
              this.nodes = stableTokens;
              return;
            }
          }

          // 补全/隐藏末尾未闭合语法，避免流式时闪现原始符号与 URL；仅流式且显式开启 completeSyntax 时生效
          const shouldComplete = streaming?.hasNextChunk && streaming?.completeSyntax === true;
          const originalTokens = lexMarkdown(markdown, lexOptions);
          const source = shouldComplete ? completeUnclosedInlineSyntax(markdown, originalTokens.links) : markdown;
          let tokens = source === markdown ? originalTokens : lexMarkdown(source, lexOptions);

          // marked 对“强调内嵌行内代码”会泄漏 token，与 completeSyntax 无关
          if (hasLeakedInlineFormatting(tokens)) {
            const { source: maskedSource, masks } = maskInlineCodes(source);
            tokens = lexMarkdown(maskedSource, lexOptions);
            restoreMaskedInlineCodes(tokens, masks);
          }

          if (tailChar) {
            injectTailToTokens(tokens, tailChar);
          }

          this.nodes = tokens;
        } catch (error) {
          console.error('Markdown parsing error:', error);
          // 解析失败时降级为纯文本，保证内容仍可读
          this.nodes = [
            {
              type: 'text',
              raw: markdown,
              text: markdown,
            },
          ];
        }
      },
    },
  }),
};
</script>
<style scoped src="./chat-markdown.css"></style>
