<template>
  <view
    id="t-bar"
    :style="'' + tools._style([customStyle])"
    :class="classPrefix + ' ' + tClass"
    @touchmove.stop.prevent="(e) => parseEventDynamicCode(e, activeIdx === -1 ? '' : 'noop')"
  >
    <view
      v-for="(item, index) in menus"
      :key="index"
      :data-index="index"
      :class="[
        classPrefix + '__item',
        activeIdx == index || item.active ? classPrefix + '__item' + '--active' : '',
        item.disabled ? classPrefix + '__item' + '--disabled' : '',
        true ? classPrefix + '__item' + '--index' : '',
        tClassItem,
      ]"
      :aria-disabled="item.disabled"
      aria-role="button"
      :aria-expanded="activeIdx === index"
      aria-haspopup="menu"
      @click="handleToggle(index)"
    >
      <view :class="classPrefix + '__title ' + tClassLabel">
        {{ item.label }}
      </view>

      <block v-if="iArrowIcon" name="icon">
        <t-icon
          :custom-style="iArrowIcon.style || ''"
          :t-class="getIconTClass(index)"
          :class="'' + getIconClass(index)"
          :prefix="iArrowIcon.prefix"
          :name="iArrowIcon.name"
          :size="iArrowIcon.size"
          :color="iArrowIcon.color"
          :aria-hidden="true"
          :aria-label="iArrowIcon.ariaLabel"
          :aria-role="iArrowIcon.ariaRole"
          @click="iArrowIcon.click || ''"
        />
      </block>
    </view>
    <slot />
  </view>
</template>
<script>
import { prefix } from '../common/config';

import { parseEventDynamicCode } from '../common/event/dynamic';
import { ParentMixin, RELATION_MAP } from '../common/relation';
import { uniComponent } from '../common/src/index';
import { calcIcon } from '../common/utils';
import tools from '../common/utils.wxs';
import { canUseVirtualHost } from '../common/version';
import TIcon from '../icon/icon';

import props from './props';

const name = `${prefix}-dropdown-menu`;

export default {
  components: {
    TIcon,
  },
  ...uniComponent({
    name,
    options: {
      styleIsolation: 'shared',
    },
    externalClasses: [`${prefix}-class`, `${prefix}-class-item`, `${prefix}-class-label`, `${prefix}-class-icon`],
    mixins: [ParentMixin(RELATION_MAP.DropdownItem)],
    props: {
      ...props,
    },
    emits: ['close', 'open'],
    data() {
      return {
        prefix,
        classPrefix: name,
        menus: null,
        activeIdx: -1,
        bottom: 0,
        iArrowIcon: {
          name: props.arrowIcon.default,
        },
        tools,
      };
    },
    watch: {
      arrowIcon: {
        handler(v) {
          this.iArrowIcon = calcIcon(v);
        },
        immediate: true,
      },

      activeIdx(v) {
        this.$emit(v === -1 ? 'close' : 'open');
      },
    },
    mounted() {
      this.getAllItems();
    },
    methods: {
      getIconTClass(index) {
        return canUseVirtualHost() ? this.getIconRealClass(index) : '';
      },
      getIconClass(index) {
        return !canUseVirtualHost() ? this.getIconRealClass(index) : '';
      },
      getIconRealClass(index) {
        const { classPrefix, activeIdx, tClassIcon } = this;
        return `${classPrefix}__icon ${classPrefix}__icon--${activeIdx == index ? 'active ' : ' '}${tClassIcon}`;
      },
      parseEventDynamicCode,
      toggle(index) {
        const { activeIdx, duration } = this;
        const prevItem = this.children[activeIdx];
        const currItem = this.children[index];

        if (currItem?.disabled) return;

        if (activeIdx !== -1) {
          prevItem.$emit('close');
          prevItem.show = false;

          setTimeout(() => {
            prevItem.$emit('closed');
          }, duration);
        }

        if (index == null || activeIdx === index) {
          this.activeIdx = -1;
        } else {
          currItem.$emit('open');
          this.activeIdx = index;

          currItem.show = true;

          setTimeout(() => {
            currItem.$emit('opened');
          }, duration);
        }
      },
      getAllItems() {
        const menus = this.children?.map((data) => ({
          label: data.computedLabel || data.label,
          disabled: data.disabled,
          active: data.keepActive,
        }));

        this.menus = menus;
      },
      handleToggle(index) {
        this.toggle(index);
      },

      noop() {},
    },
  }),
};
</script>
<style scoped src="./dropdown-menu.css"></style>
<style scoped lang="less">
@import '../common/style/base.less';
:deep(.@{prefix}-dropdown-menu__icon) {
  font-size: var(--td-dropdown-menu-icon-size, 48rpx);
  padding: 4rpx;
  box-sizing: border-box;
  transition: transform 240ms ease;
}
:deep(.@{prefix}-dropdown-menu__icon)--active {
  transform: rotate(180deg);
}
:deep(.@{prefix}-dropdown-menu__icon):not(:empty) {
  margin-left: 8rpx;
}
</style>
