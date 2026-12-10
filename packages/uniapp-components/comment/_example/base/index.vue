<template>
  <view class="mobile-comment">
    <t-comment
      :avatar="avatar"
      content="这是一段很长很长很长很长很长很长的评论内容。"
      datetime="今天16:38·广东"
      :actions="actions"
      @actions="onAction"
    >
      <template #author>
        <view class="mobile-comment__author">
          <view>Name1 名称</view>
          <t-tag t-class="mobile-comment__author-tag" theme="primary" variant="light" shape="round">作者</t-tag>
        </view>
      </template>
    </t-comment>
  </view>
</template>

<script>
import TComment from '@tdesign/uniapp/comment/comment.vue';
import TTag from '@tdesign/uniapp/tag/tag.vue';

export default {
  components: {
    TComment,
    TTag,
  },
  data() {
    return {
      avatar: {
        shape: 'circle',
        size: '32px',
        image: 'https://tdesign.gtimg.com/mobile/demos/avatar1.png',
      },
      actions: [
        { key: 'reply', content: '回复', placement: 'start' },
        { key: 'like', content: '6', icon: 'heart', placement: 'end' },
        { key: 'dislike', icon: 'uncomfortable-1', placement: 'end' },
      ],
    };
  },
  methods: {
    onAction(context) {
      const { action } = context;
      console.log('action:', action);
    },
  },
};
</script>

<style lang="less">
.mobile-comment {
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
}
</style>
