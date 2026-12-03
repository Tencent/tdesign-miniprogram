<template>
  <view class="mobile-comment">
    <t-comment :avatar="avatar" datetime="今天16:38·广东">
      <template #author>
        <view class="mobile-comment__author">
          <view>Name1 名称</view>
          <t-tag t-class="mobile-comment__author-tag" theme="primary" variant="light" shape="round">作者</t-tag>
        </view>
      </template>
      <template #content>
        <view class="mobile-comment__text">这是一段很长很长很长很长很长很长的评论内容。</view>
        <view class="mobile-comment__images">
          <view
            v-for="(src, index) in showImages"
            :key="index"
            class="mobile-comment__images-item"
            @click="onImageClick(index)"
          >
            <t-image :src="src" mode="aspectFill" shape="round" width="80px" height="80px" />
            <view v-if="index === maxShow - 1 && images.length > maxShow" class="mobile-comment__images-badge">
              共{{ images.length }}张
            </view>
          </view>
        </view>
      </template>
      <template #actions>
        <view class="mobile-comment__actions">
          <view class="mobile-comment__reply-button">回复</view>
          <view class="mobile-comment__actions-right">
            <t-button t-class="mobile-comment__actions-button" icon="heart" variant="text">6</t-button>
            <t-button t-class="mobile-comment__actions-button" icon="uncomfortable-1" variant="text" />
          </view>
        </view>
      </template>
    </t-comment>
  </view>
</template>

<script>
import TComment from '@tdesign/uniapp/comment/comment.vue';
import TTag from '@tdesign/uniapp/tag/tag.vue';
import TImage from '@tdesign/uniapp/image/image.vue';
import TButton from '@tdesign/uniapp/button/button.vue';

const images = [
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
  'https://tdesign.gtimg.com/mobile/demos/swiper1.png',
];

export default {
  options: {
    styleIsolation: 'shared',
  },
  components: {
    TComment,
    TTag,
    TImage,
    TButton,
  },
  data() {
    return {
      avatar: {
        shape: 'circle',
        size: '32px',
        image: 'https://tdesign.gtimg.com/mobile/demos/avatar1.png',
      },
      images,
      maxShow: 3,
    };
  },
  computed: {
    showImages() {
      return this.images.slice(0, this.maxShow);
    },
  },
  methods: {
    onImageClick(index) {
      uni.previewImage({
        current: this.images[index],
        urls: this.images,
      });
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

    :deep(&-tag) {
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

    :deep(&-button) {
      --td-button-default-color: var(--td-text-color-placeholder);
      --td-button-medium-padding-horizontal: calc(var(--td-spacer) / 2);
      --td-button-medium-height: var(--td-spacer-3);
      --td-button-medium-font: var(--td-font-body-small);
      --td-button-medium-icon-size: 16px;
      box-sizing: border-box;
    }
  }

  &__text {
    margin-bottom: calc(var(--td-spacer) / 2);
  }

  &__images {
    display: flex;
    gap: var(--td-spacer);

    &-item {
      position: relative;
      width: 78px;
      height: 78px;
      border-radius: 8px;
      overflow: hidden;
      flex-shrink: 0;
    }

    &-badge {
      position: absolute;
      right: 4px;
      bottom: 4px;
      padding: 0 var(--td-spacer);
      background: var(--td-mask-active);
      color: var(--td-text-color-anti);
      font: var(--td-font-body-extraSmall);
      border-radius: 12px;
      white-space: nowrap;
    }
  }
}
</style>
