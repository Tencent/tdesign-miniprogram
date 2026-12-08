<template>
  <view>
    <!-- 数组 · 单操作项 -->
    <t-swipe-cell full-swipe :left="singleAction" :right="singleAction" @click="handleClick">
      <t-cell title="左右滑到底删除" note="数组 · 单操作项" :bordered="false" />
    </t-swipe-cell>

    <!-- 数组 · 多操作项 -->
    <t-swipe-cell full-swipe :left="multiActions" :right="multiActions" style="margin-top: 32rpx" @click="handleClick">
      <t-cell title="左右滑到底删除（最外侧项）" note="数组 · 多操作项" :bordered="false" />
    </t-swipe-cell>

    <!-- 插槽 · 单操作项 -->
    <t-swipe-cell full-swipe style="margin-top: 32rpx" @click="handleClick">
      <t-cell title="左右滑到底删除" note="插槽 · 单操作项" :bordered="false" />
      <template #left>
        <view class="btn delete-btn slot-pin-end" @click="handleClick('删除')">删除</view>
      </template>
      <template #right>
        <view class="btn delete-btn slot-pin-start" @click="handleClick('删除')">删除</view>
      </template>
    </t-swipe-cell>

    <!-- 插槽 · 多操作项 -->
    <t-swipe-cell full-swipe style="margin-top: 32rpx" @click="handleClick">
      <t-cell title="左右滑到底删除（最外侧项）" note="插槽 · 多操作项" :bordered="false" />
      <template #left>
        <view class="btn favor-btn" @click="handleClick('收藏')">收藏</view>
        <view class="btn edit-btn" @click="handleClick('编辑')">编辑</view>
        <view class="btn delete-btn slot-pin-end" @click="handleClick('删除')">删除</view>
      </template>
      <template #right>
        <view class="btn favor-btn" @click="handleClick('收藏')">收藏</view>
        <view class="btn edit-btn" @click="handleClick('编辑')">编辑</view>
        <view class="btn delete-btn slot-pin-start" @click="handleClick('删除')">删除</view>
      </template>
    </t-swipe-cell>
  </view>
</template>

<script>
import TCell from '@tdesign/uniapp/cell/cell.vue';
import TSwipeCell from '@tdesign/uniapp/swipe-cell/swipe-cell.vue';

export default {
  components: {
    TSwipeCell,
    TCell,
  },
  data() {
    return {
      singleAction: [{ text: '删除', className: 'btn delete-btn' }],
      multiActions: [
        { text: '收藏', className: 'btn favor-btn' },
        { text: '删除', className: 'btn delete-btn' },
      ],
    };
  },
  methods: {
    handleClick(action) {
      const title = typeof action === 'string' ? action : action.text || '删除';
      uni.showToast({ title, icon: 'none' });
    },
  },
};
</script>

<style>
.btn {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  height: 100%;
  padding: 0 32rpx;
  color: white;
}

.favor-btn {
  background-color: var(--td-brand-color, #0052d9);
}

.edit-btn {
  background-color: #ed7b2f;
}

.delete-btn {
  background-color: #e34d59;
}

.slot-pin-start {
  flex: 1 1 auto;
  justify-content: flex-start;
}

.slot-pin-end {
  flex: 1 1 auto;
  justify-content: flex-end;
}
</style>
