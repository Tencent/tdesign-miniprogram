<template>
  <text :class="classPrefix">{{ content }}</text>
</template>

<script>
import { prefix } from '@tdesign/uniapp/common/config';
import { uniComponent } from '@tdesign/uniapp/common/src/index';

const name = `${prefix}-chat-markdown-tail`;

export default {
  ...uniComponent({
    name,
    options: {
      styleIsolation: 'shared',
    },

    props: {
      /** 光标字符内容，由 chat-markdown 内部注入，默认 ▋ */
      content: {
        type: String,
        default: '▋',
      },
    },

    data() {
      return {
        classPrefix: name,
      };
    },
  }),
};
</script>
<style scoped>
@import '../chat-markdown/chat-markdown.css';
</style>
