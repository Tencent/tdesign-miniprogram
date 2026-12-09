<template>
  <view
    :class="tClass + ' ' + classPrefix"
    :style="'' + tools._style([customStyle])"
    data-key="cell"
    :opened="state.opened"
    :left-width="state.leftWidth"
    :right-width="state.rightWidth"
    @click="onTap"
    @touchstart="(e) => parseEventDynamicCode(e, disabled || 'startDrag')"
    @touchmove="(e) => parseEventDynamicCode(e, skipMove ? '' : disabled || 'onDrag')"
    @touchend="(e) => parseEventDynamicCode(e, skipMove ? '' : disabled || 'endDrag')"
    @touchcancel="(e) => parseEventDynamicCode(e, disabled || 'endDrag')"
  >
    <view id="wrapper" ref="wrapper" :style="wrapperStyle">
      <view :class="classPrefix + '__left'" :style="leftPanelStyle" data-key="left">
        <slot name="left" />
        <view
          v-for="(item, index) in left"
          :key="index"
          :class="[classPrefix + '__content', item.className, fullSwipeItemClass('left', index)]"
          :style="item.style"
          :data-action="item"
          @click.stop="onActionTap(item, 'left')"
        >
          <block v-if="item.icon">
            <t-icon
              :custom-style="item.icon.style || ''"
              :t-class="classPrefix + '__icon'"
              :prefix="item.icon.prefix"
              :name="item.icon.name || item.icon"
              :size="item.icon.size"
              :color="item.icon.color"
              :aria-hidden="!!item.icon.ariaHidden"
              :aria-label="item.icon.ariaLabel"
              :aria-role="item.icon.ariaRole"
            />
          </block>

          <text v-if="item.text" :class="classPrefix + '__text'">
            {{ item.text }}
          </text>
        </view>
      </view>
      <slot />
      <view :class="classPrefix + '__right'" :style="rightPanelStyle" data-key="right">
        <slot name="right" />
        <view
          v-for="(item, index) in right"
          :key="index"
          :class="[classPrefix + '__content', item.className, fullSwipeItemClass('right', index)]"
          :style="item.style"
          :data-action="item"
          @click.stop="onActionTap(item, 'right')"
        >
          <block v-if="item.icon">
            <t-icon
              :custom-style="item.icon.style || ''"
              :t-class="classPrefix + '__icon'"
              :prefix="item.icon.prefix"
              :name="item.icon.name || item.icon"
              :size="item.icon.size"
              :color="item.icon.color"
              :aria-hidden="!!item.icon.ariaHidden"
              :aria-label="item.icon.ariaLabel"
              :aria-role="item.icon.ariaRole"
            />
          </block>

          <text v-if="item.text" :class="classPrefix + '__text'">
            {{ item.text }}
          </text>
        </view>
      </view>
    </view>
  </view>
</template>
<script>
import { prefix } from '../common/config';
import { parseEventDynamicCode } from '../common/event/dynamic';
import { uniComponent } from '../common/src/index';
import { getRect } from '../common/utils';
import tools from '../common/utils.wxs';
import { getObserver } from '../common/wechat';
import TIcon from '../icon/icon';

import {
  initLeftWidth,
  initRightWidth,
  startDrag,
  onDrag,
  endDrag,
  onCloseChange,
  onOpenedChange,
  fullSwipeStyle,
  fullSwipeItemClass,
} from './computed';
import props from './props';

let ARRAY = [];

const name = `${prefix}-swipe-cell`;

const ContainerClass = `.${name}`;

const makeMethods = () =>
  [
    [initLeftWidth, 'initLeftWidth'],
    [initRightWidth, 'initRightWidth'],
    [startDrag, 'startDrag'],
    [onDrag, 'onDrag'],
    [endDrag, 'endDrag'],
    [onCloseChange, 'onCloseChange'],
    [onOpenedChange, 'onOpenedChange'],
  ].reduce((acc, item) => {
    const func = item[0];
    return {
      ...acc,
      [item[1]](...args) {
        func.call(this, ...args);
      },
    };
  }, {});

export default {
  components: {
    TIcon,
  },
  ...uniComponent({
    name,
    options: {
      styleIsolation: 'shared',
    },
    externalClasses: [`${prefix}-class`],
    props: {
      ...props,
    },
    emits: ['click', 'dragend', 'dragstart'],
    data() {
      return {
        prefix,
        wrapperStyle: '',
        closed: true,
        classPrefix: name,
        skipMove: false,
        tools,

        state: {
          leftWidth: 0,
          rightWidth: 0,
          cellWidth: 0,
          offset: 0,
          startOffset: 0,
          opened: this.opened,
          // 本次手势是否发生过侧滑
          moved: false,
          fullSwipeSide: '',
          fullSwipeWidth: 0,
        },
      };
    },
    watch: {
      left: 'setSwipeWidth',
      right: 'setSwipeWidth',
      'state.leftWidth': 'initLeftWidth',
      'state.rightWidth': 'initRightWidth',
      'state.opened': 'onOpenedChange',
      opened: {
        handler(v) {
          this.state.opened = v;
        },
        immediate: true,
      },
    },
    mounted() {
      ARRAY.push(this);
      this.setSwipeWidth();
    },
    beforeUnmount() {
      ARRAY = ARRAY.filter((e) => e !== this);
      clearTimeout(this.fullSwipeTimer);
      this.fullSwipeTimer = null;
      this.pendingMeasure = false;
    },
    computed: {
      leftPanelStyle() {
        return fullSwipeStyle.call(this, 'left');
      },
      rightPanelStyle() {
        return fullSwipeStyle.call(this, 'right');
      },
    },
    methods: {
      ...makeMethods(),
      parseEventDynamicCode,
      fullSwipeItemClass,
      setSwipeWidth() {
        // 拉伸或回弹期间面板宽度失真，推迟到复位后补测
        if (this.fullSwipeTimer || this.state.fullSwipeSide) {
          this.pendingMeasure = true;
          return;
        }
        Promise.all([
          getRect(this, `${ContainerClass}__left`),
          getRect(this, `${ContainerClass}__right`),
          getRect(this, ContainerClass),
        ]).then(([leftRect, rightRect, cellRect]) => {
          if (leftRect.width === 0 && rightRect.width === 0 && !this._hasObserved) {
            this._hasObserved = true;
            getObserver(this, `.${name}`).then(() => {
              this.setSwipeWidth();
            });
          }
          this.state.leftWidth = leftRect.width;
          this.state.rightWidth = rightRect.width;
          this.state.cellWidth = cellRect.width;
        });
      },

      onSkipMove() {
        this.skipMove = true;
      },

      catchMove() {
        this.skipMove = false;
      },

      open() {
        this.state.opened = true;
      },

      close() {
        this.state.opened = false;
      },

      closeOther() {
        ARRAY.filter((item) => item !== this).forEach((item) => item.close());
      },

      onTap() {
        // 侧滑后忽略 H5 补发的 click
        if (this.state.moved) {
          this.state.moved = false;
          return;
        }
        this.close();
      },

      onActionTap(action, source) {
        this.$emit('click', action, source);
      },
    },
  }),
};
</script>
<style scoped src="./swipe-cell.css"></style>
