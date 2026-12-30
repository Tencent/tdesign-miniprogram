<template>
  <!-- #ifdef VUE2 -->
  <view>
    <!-- #endif -->

    <block v-for="(item, i) in nodes" :key="i">
      <!-- blocks -->

      <block v-if="item.type === 'heading'">
        <view :class="classPrefix + '-h ' + classPrefix + '-h' + item.depth" :data-index="i" @click="nodeClick">
          <t-chat-markdown-node :nodes="item.tokens" />
        </view>
      </block>

      <block v-else-if="item.type === 'list'">
        <view
          :class="classPrefix + '-list ' + (item.ordered ? classPrefix + '-list__decimal' : '')"
          :data-type="item.ordered"
          :data-index="i"
          @click="nodeClick"
        >
          <block v-for="(li, j) in item.items" :key="j">
            <view :class="classPrefix + '-list-item'">
              <block v-if="li.tokens && li.tokens.length">
                <t-chat-markdown-node :nodes="li.tokens" />
              </block>
              <block v-else>
                {{ li.text }}
              </block>
            </view>
          </block>
        </view>
      </block>

      <block v-else-if="item.type === 'paragraph'">
        <view :class="classPrefix + '-p'" :data-index="i" @click="nodeClick">
          <t-chat-markdown-node :nodes="item.tokens" />
        </view>
      </block>

      <block v-else-if="item.type === 'image'">
        <view :class="classPrefix + '-image'" :data-index="i" @click="nodeClick">
          <image :src="item.href" :alt="item.title" mode="widthFix" />
        </view>
      </block>

      <block v-else-if="item.type === 'table'">
        <!-- #ifdef MP -->
        <chat-markdown-table :node="item" />
        <!-- #endif -->
        <!-- #ifndef MP -->
        <chat-markdown-table :node="item">
          <template #cell="{ tokens }">
            <t-chat-markdown-node :nodes="tokens" />
          </template>
        </chat-markdown-table>
        <!-- #endif -->
      </block>

      <block v-else-if="item.type === 'blockquote'">
        <view :class="classPrefix + '-blockquote'" :data-index="i" @click="nodeClick">
          <t-chat-markdown-node :nodes="item.tokens" />
        </view>
      </block>

      <block v-else-if="item.type === 'code'">
        <chat-markdown-code :node="item" />
      </block>

      <!-- Inlines -->

      <block v-else-if="item.type === 'text'">
        <view
          :class="classPrefix + '-text ' + classPrefix + '-inline'"
          :data-raw="item.raw"
          :data-index="i"
          @click="nodeClick"
        >
          <block v-if="item.tokens && item.tokens.length">
            <t-chat-markdown-node :nodes="item.tokens" />
          </block>
          <block v-else>
            {{ '' + item.raw + '' }}
            <chat-markdown-tail v-if="item.isTail" :content="item.tailContent" />
          </block>
        </view>
      </block>

      <block v-else-if="item.type === 'strong'">
        <view :class="classPrefix + '-strong ' + classPrefix + '-inline'" :data-index="i" @click="nodeClick">
          <block v-if="item.tokens && item.tokens.length">
            <t-chat-markdown-node :nodes="item.tokens" />
          </block>
          <block v-else>
            {{ '' + item.text + '' }}
          </block>
        </view>
      </block>

      <block v-else-if="item.type === 'em'">
        <view :class="classPrefix + '-em ' + classPrefix + '-inline'" :data-index="i" @click="nodeClick">
          <block v-if="item.tokens && item.tokens.length">
            <t-chat-markdown-node :nodes="item.tokens" />
          </block>
          <block v-else>
            {{ '' + item.text + '' }}
          </block>
        </view>
      </block>

      <block v-else-if="item.type === 'del'">
        <view :class="classPrefix + '-del ' + classPrefix + '-inline'" :data-index="i" @click="nodeClick">
          <block v-if="item.tokens && item.tokens.length">
            <t-chat-markdown-node :nodes="item.tokens" />
          </block>
          <block v-else>
            {{ '' + item.text + '' }}
          </block>
        </view>
      </block>

      <block v-else-if="item.type === 'link'">
        <view :class="classPrefix + '-link ' + classPrefix + '-inline'" :data-index="i" @click="nodeClick">
          <block v-if="item.tokens && item.tokens.length">
            <t-chat-markdown-node :nodes="item.tokens" />
          </block>
        </view>
      </block>

      <block v-else-if="item.type === 'ref'">
        <view :class="classPrefix + '-ref ' + classPrefix + '-inline'" :data-index="i" @click="nodeClick">
          <text :class="classPrefix + '-ref-txt'">
            {{ '' + item.text + '' }}
          </text>
        </view>
      </block>

      <block v-else-if="item.type === 'space'">
        <view :class="classPrefix + '-space'" :data-index="i" @click="nodeClick" />
      </block>

      <block v-else-if="item.type === 'br'">
        <view :class="classPrefix + '-br'" :data-index="i" @click="nodeClick" />
      </block>

      <block v-else-if="item.type === 'hr'">
        <view :class="classPrefix + '-hr'" :data-index="i" @click="nodeClick" />
      </block>

      <block v-else-if="item.type === 'codespan'">
        <view
          :class="classPrefix + '-codespan ' + classPrefix + '-inline'"
          :data-type="item.type"
          :data-index="i"
          @click="nodeClick"
        >
          {{ '' + (item.text || item.raw) + '' }}
        </view>
        <chat-markdown-tail v-if="item.isTail" :content="item.tailContent" />
      </block>

      <block v-else-if="item.type !== 'checkbox'">
        <view
          :class="classPrefix + '-raw ' + classPrefix + '-inline'"
          :data-type="item.type"
          :data-index="i"
          @click="nodeClick"
        >
          {{ '' + (item.text || item.raw) + '' }}
        </view>
      </block>
    </block>
    <!-- #ifdef VUE2 -->
  </view>
  <!-- #endif -->
</template>

<script>
import { prefix } from '@tdesign/uniapp/common/config';
import { uniComponent } from '@tdesign/uniapp/common/src/index';

import chatMarkdownCode from '../chat-markdown-code/chat-markdown-code.vue';
import chatMarkdownTable from '../chat-markdown-table/chat-markdown-table.vue';
import chatMarkdownTail from '../chat-markdown-tail/chat-markdown-tail.vue';

// #ifdef MP
import { TChatMarkdownNode } from './chat-markdown-node.vue';
// #endif

const name = `${prefix}-chat-markdown`;

export default {
  components: {
    chatMarkdownCode,
    chatMarkdownTable,
    chatMarkdownTail,
    // #ifdef MP
    TChatMarkdownNode,
    // #endif
  },
  ...uniComponent({
    name: `${name}-node`,
    options: {
      multipleSlots: true,
      styleIsolation: 'shared',
    },

    props: {
      nodes: {
        type: Array,
        default: () => [],
      },
    },

    data() {
      return {
        classPrefix: name,
      };
    },

    methods: {
      nodeClick(e) {
        const { index } = e.currentTarget.dataset || {};
        const token = this.nodes?.[index];
        this.handleClick(e, 'node-tap', token);
      },

      getCareMarkdown() {
        if (this.careMarkdown) {
          return this.careMarkdown;
        }
        this.careMarkdown = this.$parent;
        while (this.careMarkdown && this.careMarkdown.name !== name) {
          this.careMarkdown = this.careMarkdown.$parent;
        }

        return this.careMarkdown;
      },

      handleClick(event, type, token) {
        const target = this.getCareMarkdown();
        if (!target) return;

        target.$emit('click', {
          event,
          node: token,
        });
      },
    },
  }),
};
</script>
<style scoped>
@import '../chat-markdown/chat-markdown.css';
</style>
