<template>
  <view :class="classPrefix" @click="nodeClick">
    <view :class="classPrefix + '__container'">
      <view :class="classPrefix + '__thead'">
        <view :class="classPrefix + '__tr'">
          <block v-for="(th, j) in node.header" :key="j">
            <view :class="classPrefix + '__th'" :style="'text-align:' + (node.align[j] || 'left') + ';'">
              <!-- #ifdef MP -->
              <t-chat-markdown-node :nodes="th.tokens" />
              <!-- #endif -->
              <!-- #ifndef MP -->
              <slot name="cell" :tokens="th.tokens" />
              <!-- #endif -->
            </view>
          </block>
        </view>
      </view>
      <view :class="classPrefix + '__tbody'">
        <block v-for="(row, k) in node.rows" :key="k">
          <view :class="classPrefix + '__tr'">
            <block v-for="(cell, l) in row" :key="l">
              <view :class="classPrefix + '__td'" :style="'text-align:' + (node.align[l] || 'left') + ';'">
                <!-- #ifdef MP -->
                <t-chat-markdown-node :nodes="cell.tokens" />
                <!-- #endif -->
                <!-- #ifndef MP -->
                <slot name="cell" :tokens="cell.tokens" />
                <!-- #endif -->
              </view>
            </block>
          </view>
        </block>
      </view>
    </view>
  </view>
</template>

<script>
import { prefix } from '@tdesign/uniapp/common/config';
import { uniComponent } from '@tdesign/uniapp/common/src/index';

// #ifdef MP
import TChatMarkdownNode from '../chat-markdown-node/chat-markdown-node.vue';
// #endif

const name = `${prefix}-chat-markdown-table`;

export default {
  components: {
    // #ifdef MP
    TChatMarkdownNode,
    // #endif
  },
  ...uniComponent({
    name,
    options: {
      multipleSlots: true,
      styleIsolation: 'shared',
    },

    props: {
      node: {
        type: Object,
        default: () => ({}),
      },
    },

    data() {
      return {
        classPrefix: name,
      };
    },

    methods: {
      nodeClick(e) {
        const target = this.getCareMarkdown();
        if (!target) return;
        target.$emit('click', {
          event: e,
          node: this.node,
        });
      },

      getCareMarkdown() {
        if (this.careMarkdown) return this.careMarkdown;
        const markdownName = `${prefix}-chat-markdown`;
        this.careMarkdown = this.$parent;
        while (this.careMarkdown && this.careMarkdown.name !== markdownName) {
          this.careMarkdown = this.careMarkdown.$parent;
        }
        return this.careMarkdown;
      },
    },
  }),
};
</script>
<style scoped src="./chat-markdown-table.css"></style>
<style scoped>
@import '../chat-markdown/chat-markdown.css';
</style>
