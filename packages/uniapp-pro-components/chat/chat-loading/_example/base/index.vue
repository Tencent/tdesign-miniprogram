<template>
  <view class="chat-example">
    <!-- <t-chat-loading animation="skeleton" /> -->

    <t-chat-loading animation="gradient" />

    <t-chat-loading animation="moving" />

    <t-chat-loading animation="dots" />
  </view>
</template>

<script>
import TChatLoading from '@tdesign/uniapp-chat/chat-loading/chat-loading.vue';

export default {
  components: {
    TChatLoading,
  },

  data() {
    return {};
  },
  created() {},
  methods: {},
};
</script>
<style>
.chat-example {
  background-color: var(--td-bg-color-container);
  padding: 32rpx;
  display: flex;
  align-items: center;
  gap: 48rpx;
}
</style>
