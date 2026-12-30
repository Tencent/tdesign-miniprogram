<template>
  <view>
    <t-qrcode value="https://tdesign.tencent.com/" level="M" status="active" />
  </view>
</template>

<script>
import TQrcode from '@tdesign/uniapp/qrcode/qrcode.vue';

export default {
  name: 'QRCodeBase',
  components: {
    TQrcode,
  },
};
</script>

<style lang="less" scoped>
@import './index.less';
</style>
