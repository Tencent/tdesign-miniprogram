<template>
  <view class="mobile-comment">
    <t-comment
      :avatar="avatar"
      content="这是一段很长很长很长很长很长很长的评论内容。"
      datetime="今天16:38·广东"
      :folds="folds"
      @folds="onFolds"
      @long-press="onLongPress('Name1 名称')"
    >
      <template #author>
        <view class="mobile-comment__author">
          <view>Name1 名称</view>
          <t-tag t-class="mobile-comment__author-tag" theme="primary" variant="light" shape="round">作者</t-tag>
        </view>
      </template>
      <template #actions>
        <view class="mobile-comment__actions">
          <view class="mobile-comment__reply-button" @click="onReply('Name1 名称')">回复</view>
          <view class="mobile-comment__actions-right">
            <t-button t-class="mobile-comment__actions-button" icon="heart" variant="text">6</t-button>
            <t-button t-class="mobile-comment__actions-button" icon="uncomfortable-1" variant="text" />
          </view>
        </view>
      </template>
      <!-- 回复区 -->
      <template #reply>
        <t-comment
          v-for="(item, index) in visibleReplies"
          :key="`${item.author}-${index}`"
          :avatar="item.avatar"
          :content="item.content"
          :datetime="item.datetime"
          @long-press="onLongPress(item.author)"
        >
          <template #author>
            <view class="mobile-comment__author">
              <view>{{ item.author }}</view>
            </view>
          </template>
          <template #actions>
            <view class="mobile-comment__actions">
              <view class="mobile-comment__reply-button" @click="onReply(item.author)">回复</view>
              <view class="mobile-comment__actions-right">
                <t-button t-class="mobile-comment__actions-button" icon="heart" variant="text">{{
                  item.likeText
                }}</t-button>
                <t-button t-class="mobile-comment__actions-button" icon="uncomfortable-1" variant="text" />
              </view>
            </view>
          </template>
        </t-comment>
      </template>
    </t-comment>

    <!-- ActionSheet -->
    <t-action-sheet
      :visible="showActionSheet"
      cancel-text="取消"
      :items="actionSheetItems"
      @selected="onActionSheetSelect"
      @close="onActionSheetClose"
      @cancel="onActionSheetClose"
    />
  </view>
</template>

<script>
import TComment from '@tdesign/uniapp/comment/comment.vue';
import TTag from '@tdesign/uniapp/tag/tag.vue';
import TButton from '@tdesign/uniapp/button/button.vue';
import TActionSheet from '@tdesign/uniapp/action-sheet/action-sheet.vue';

const REPLY_COUNT = 6;

// 点赞数量格式化：过万（>= 10000）统一使用 k 单位，如 15800 -> 15.8k
const formatLikeCount = (count) => {
  if (count >= 10000) {
    const value = count / 1000;
    return `${Number.isInteger(value) ? value : value.toFixed(1)}k`;
  }
  return String(count);
};

const likeCounts = [6, 68, 688, 6888, 15800, 158000];

export default {
  components: {
    TComment,
    TTag,
    TButton,
    TActionSheet,
  },
  data() {
    return {
      avatar: {
        shape: 'circle',
        size: '32px',
        image: 'https://tdesign.gtimg.com/mobile/demos/avatar1.png',
      },
      folds: {
        state: 'collapsed',
        total: REPLY_COUNT,
        step: 3,
        content: {
          collapsed: `展开${REPLY_COUNT - 1}条回复`,
          partial: ['展开更多回复', '收起'],
          expanded: '收起',
        },
      },
      replyInfo: [],
      visibleReplies: [],
      // ActionSheet
      showActionSheet: false,
      actionSheetItems: ['复制', '回复', '举报', '删除'],
      longPressTarget: '',
    };
  },
  created() {
    const replyInfo = [];
    for (let i = 0; i < REPLY_COUNT; i += 1) {
      replyInfo.push({
        author: `Name${i + 1} 名称`,
        avatar: {
          shape: 'circle',
          size: '20px',
          image: 'https://tdesign.gtimg.com/mobile/demos/avatar1.png',
        },
        content: '这是一段很长很长很长很长很长很长的评论内容。',
        datetime: '今天16:38·广东',
        likeNum: likeCounts[i],
        likeText: formatLikeCount(likeCounts[i]),
      });
    }
    this.replyInfo = replyInfo;
    this.visibleReplies = replyInfo.slice(0, 1);
  },
  methods: {
    onFolds(context) {
      const { fold } = context;
      const { replyInfo } = this;

      let visibleReplies;
      if (fold.state === 'collapsed') {
        visibleReplies = replyInfo.slice(0, 1);
      } else if (fold.state === 'partial') {
        visibleReplies = replyInfo.slice(0, 3);
      } else {
        visibleReplies = replyInfo;
      }

      this.folds = fold;
      this.visibleReplies = visibleReplies;
    },
    onReply(author) {
      console.log('回复:', author);
    },
    onLongPress(author) {
      this.longPressTarget = author || 'Name1 名称';
      this.showActionSheet = true;
    },
    onActionSheetSelect(context) {
      const { selected } = context;
      const label = typeof selected === 'string' ? selected : selected.label;
      console.log('长按评论：', this.longPressTarget, '操作：', label);
      this.showActionSheet = false;
    },
    onActionSheetClose() {
      this.showActionSheet = false;
    },
  },
};
</script>

<style lang="less">
.mobile-comment {
  // 禁用按钮点击态样式
  --td-button-default-text-active-bg-color: transparent;
  --td-button-default-active-border-color: transparent;

  &__author {
    display: flex;
    align-items: center;
    font: var(--td-font-body-small);
    color: var(--td-text-color-placeholder);

    &-tag {
      border: none;
      --td-tag-medium-padding: 0 var(--td-spacer);
      --td-tag-primary-light-color: transparent;
    }
  }

  &__reply-button {
    color: var(--td-text-color-secondary);
    font: var(--td-font-body-small);
  }

  &__actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex: 1;

    &-right {
      display: flex;
      align-items: center;
      gap: var(--td-spacer-2);
    }

    &-button {
      --td-button-default-color: var(--td-text-color-placeholder);
      --td-button-medium-padding-horizontal: calc(var(--td-spacer) / 2);
      --td-button-medium-font: var(--td-font-body-small);
      --td-button-medium-icon-size: 16px;
      box-sizing: border-box;
    }
  }
}
</style>
