<template>
  <!-- #ifndef MP-ALIPAY -->
  <t-navbar
    :class="customClass"
    :title="title"
    :left-arrow="leftArrow"
    :delta="-1"
    placeholder
    :z-index="zIndex"
    @go-back="onDemoGoBack"
  />
  <!-- #endif -->
  <!-- #ifdef MP-ALIPAY -->
  <view />
  <!-- #endif -->
</template>
<script>
import { goBackOrGoHome } from '../common/route';
import TNavbar from '../navbar/navbar.vue';

export default {
  components: {
    TNavbar,
  },
  props: {
    title: {
      type: String,
      default: '',
    },
    customClass: {
      type: String,
      default: '',
    },
    leftArrow: {
      type: Boolean,
      default: true,
    },
    zIndex: {
      type: Number,
      default: 999,
    },
  },
  methods: {
    onDemoGoBack() {
      goBackOrGoHome();
    },
  },
};
</script>
