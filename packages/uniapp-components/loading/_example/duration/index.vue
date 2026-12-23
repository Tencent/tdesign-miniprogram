<template>
  <view>
    <t-loading
      :theme="skylineRender ? 'spinner' : 'circular'"
      size="56rpx"
      text="加载中..."
      class="medium"
      :duration="2000 - duration"
    />
    <view class="slider-container">
      <t-slider
        t-class="slider-class"
        style="flex-grow: 1"
        :value="duration"
        :min="100"
        :max="1500"
        label
        @change="durationChange"
      />
    </view>
  </view>
</template>

<script>
import TLoading from '@tdesign/uniapp/loading/loading.vue';
import SkylineBehavior from '@tdesign/uniapp/mixins/skyline.js';
import TSlider from '@tdesign/uniapp/slider/slider.vue';

export default {
  options: {
    styleIsolation: 'shared',
  },
  components: {
    TLoading,
    TSlider,
  },
  mixins: [SkylineBehavior],
  data() {
    return {
      duration: 800,
    };
  },
  created() {},
  methods: {
    durationChange(e) {
      this.duration = e.value;
    },
  },
};
</script>
<style>
.medium {
  --td-loading-text-font: var(--td-font-body-medium);
}

.slider-container {
  display: flex;
  align-items: center;
  width: 718rpx;
}

:deep(.slider-class) {
  flex-grow: 1;
}
</style>
