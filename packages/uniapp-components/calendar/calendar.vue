<template>
  <view>
    <t-popup
      v-if="usePopup"
      :visible="visible"
      placement="bottom"
      :show-overlay="isShowOverlay(popupProps && popupProps.showOverlay, true)"
      :using-custom-navbar="usingCustomNavbar || (popupProps && popupProps.usingCustomNavbar)"
      :custom-navbar-height="coalesce(customNavbarHeight, popupProps && popupProps.usingCustomNavbar)"
      :z-index="popupProps && popupProps.zIndex"
      :overlay-props="(popupProps && popupProps.overlayProps) || defaultOverlayProps"
      @visible-change="onVisibleChange"
    >
      <calendar-template
        :class-prefix="classPrefix"
        :use-popup="usePopup"
        :switch-mode="switchMode"
        :t-class="tClass"
        :custom-style="tools._style([customStyle])"
        :title="title"
        :real-local-text="realLocalText"
        :months="months"
        :current-month="currentMonth"
        :action-buttons="actionButtons"
        :days="days"
        :scroll-into-view="scrollIntoView"
        :first-day-of-week="firstDayOfWeek"
        :inner-confirm-btn="innerConfirmBtn"
        @scroll="onScroll"
        @close="handleClose"
        @select="handleSelect"
        @clickButton="onTplButtonTap"
        @handleSwitchModeChange="handleSwitchModeChange"
      >
        <template #confirm-btn>
          <slot name="confirm-btn" />
        </template>
        <template #title>
          <slot name="title" />
        </template>
      </calendar-template>
    </t-popup>
    <block v-else>
      <calendar-template
        :class-prefix="classPrefix"
        :use-popup="usePopup"
        :switch-mode="switchMode"
        :t-class="tClass"
        :custom-style="tools._style([customStyle])"
        :title="title"
        :real-local-text="realLocalText"
        :months="months"
        :current-month="currentMonth"
        :action-buttons="actionButtons"
        :days="days"
        :scroll-into-view="scrollIntoView"
        :first-day-of-week="firstDayOfWeek"
        :inner-confirm-btn="innerConfirmBtn"
        @scroll="onScroll"
        @close="handleClose"
        @select="handleSelect"
        @clickButton="onTplButtonTap"
        @handleSwitchModeChange="handleSwitchModeChange"
      >
        <template #confirm-btn>
          <slot name="confirm-btn" />
        </template>
        <template #title>
          <slot name="title" />
        </template>
      </calendar-template>
    </block>
  </view>
</template>
<script>
import { prefix } from '../common/config';

import TCalendar from '../common/shared/calendar/index';
import { uniComponent } from '../common/src/index';
import { coalesce } from '../common/utils';

import tools from '../common/utils.wxs';
import usingConfig from '../mixins/using-config';
import useCustomNavbar from '../mixins/using-custom-navbar';
import TPopup from '../popup/popup';

import { getMonthTitle, getDateLabel, isDateSelected } from './computed.js';
import props from './props';
import CalendarTemplate from './template.vue';
import { getPrevMonth, getPrevYear, getNextMonth, getNextYear } from './utils';

const componentName = 'calendar';
const name = `${prefix}-${componentName}`;

export default {
  components: {
    TPopup,
    CalendarTemplate,
  },
  ...uniComponent({
    name,
    options: {
      styleIsolation: 'shared',
    },
    controlledProps: [
      {
        key: 'value',
        event: 'confirm',
      },
      {
        key: 'value',
        event: 'change',
      },
    ],
    externalClasses: [`${prefix}-class`],
    mixins: [
      useCustomNavbar,
      usingConfig({
        componentName,
        localeTextPropName: 'localeText',
      }),
    ],
    props: {
      ...props,
    },
    emits: ['update:visible'],
    data() {
      return {
        prefix,
        classPrefix: name,
        months: [],
        scrollIntoView: '',
        innerConfirmBtn: {},
        realLocalText: {},
        currentMonth: {},
        actionButtons: {
          preYearBtnDisable: false,
          prevMonthBtnDisable: false,
          nextMonthBtnDisable: false,
          nextYearBtnDisable: false,
        },
        tools,

        dataVisible: this.visible,
        dataValue: coalesce(this.value, this.defaultValue),
        days: [],

        defaultOverlayProps: {},
      };
    },
    watch: {
      localeText: {
        handler() {
          this.updateLocale?.();
        },
        deep: true,
      },

      globalConfig: {
        handler(globalConfig) {
          this.days = this.base.getDays(globalConfig.weekdays);
          this.realLocalText = globalConfig;
        },
        deep: true,
      },

      type: {
        handler(v) {
          this.base.type = v;
        },
      },

      allowSameDay(v) {
        this.base.allowSameDay = v;
      },

      confirmBtn: {
        handler(v) {
          if (typeof v === 'string') {
            this.innerConfirmBtn = v === 'slot' ? 'slot' : { content: v };
          } else if (typeof v === 'object') {
            this.innerConfirmBtn = v;
          }
        },
        immediate: true,
      },

      firstDayOfWeek: 'onWatchMinMaxDate',
      minDate: 'onWatchMinMaxDate',
      maxDate: 'onWatchMinMaxDate',

      value: {
        handler(v) {
          this.dataValue = v;
        },
        immediate: true,
        deep: true,
      },

      visible: {
        handler(v) {
          this.dataVisible = v;
        },
        immediate: true,
      },

      dataValue: {
        handler(v) {
          this.base.value = v;
          this.calcMonths();
          this.updateCurrentMonth(Array.isArray(v) ? v[0] : v);
        },
        deep: true,
      },

      dataVisible: {
        handler(v) {
          if (v) {
            this.base.value = this.dataValue;
            this.calcMonths();
            this.onScrollIntoView();
          }
        },
        immediate: true,
      },
      format: {
        handler(v) {
          const { usePopup, dataVisible: visible } = this;

          if (this.base) {
            this.base.format = v;
          }

          if (!usePopup || visible) {
            this.calcMonths();
          }
        },
        immediate: true,
      },
    },
    created() {
      const values = Object.keys(props).reduce((acc, key) => ({
        ...acc,
        [key]: this[key],
      }));
      this.base = new TCalendar(values);
    },

    mounted() {
      this.initialValue();
      this.onWatchMinMaxDate();
      this.days = this.base.getDays(this.globalConfig.weekdays);
      this.realLocalText = this.globalConfig;

      this.calcMonths();
      this.updateCurrentMonth();

      if (!this.usePopup) {
        this.onScrollIntoView();
      }
    },
    methods: {
      coalesce,

      getMonthTitle,
      getDateLabel,
      isDateSelected,
      initialValue() {
        const { dataValue: value, type, minDate } = this;

        if (!value) {
          const today = new Date();
          const now = minDate || new Date(today.getFullYear(), today.getMonth(), today.getDate()).getTime(); // 获取 0 点的时间戳
          const initialValue = type === 'single' ? now : [now];

          if (type === 'range') {
            initialValue[1] = now + 24 * 3600 * 1000; // 第二天
          }

          this.dataValue = initialValue;
          this.base.value = initialValue;
        }
      },

      onScrollIntoView() {
        const { dataValue: value } = this;

        if (!value) return;

        const date = new Date(Array.isArray(value) ? value[0] : value);

        if (date) {
          // 先置空再赋值，确保 scroll-view 在每次打开时都能响应 scroll-into-view 变化并滚动到目标月份
          this.scrollIntoView = '';
          this.$nextTick(() => {
            this.scrollIntoView = `year_${date.getFullYear()}_month_${date.getMonth()}`;
          });
        }
      },

      getCurrentYearAndMonth(v) {
        const date = new Date(v);
        return { year: date.getFullYear(), month: date.getMonth() };
      },

      updateActionButton(value) {
        const iMin = this.getCurrentYearAndMonth(this.base.minDate);
        const iMax = this.getCurrentYearAndMonth(this.base.maxDate);
        const iValue = this.getCurrentYearAndMonth(value);

        const iMinTimestamp = new Date(iMin.year, iMin.month, 1).getTime();
        const iMaxTimestamp = new Date(iMax.year, iMax.month, 1).getTime();
        const iDateValue = new Date(iValue.year, iValue.month, 1);

        const iPrevYearTimestamp = getPrevYear(iDateValue).getTime();
        const iPrevMonthTimestamp = getPrevMonth(iDateValue).getTime();
        const iNextMonthTimestamp = getNextMonth(iDateValue).getTime();
        const iNextYearTimestamp = getNextYear(iDateValue).getTime();

        const preYearBtnDisable = iPrevYearTimestamp < iMinTimestamp || iPrevMonthTimestamp < iMinTimestamp;
        const prevMonthBtnDisable = iPrevMonthTimestamp < iMinTimestamp;
        const nextYearBtnDisable = iNextMonthTimestamp > iMaxTimestamp || iNextYearTimestamp > iMaxTimestamp;
        const nextMonthBtnDisable = iNextMonthTimestamp > iMaxTimestamp;

        this.actionButtons = {
          preYearBtnDisable,
          prevMonthBtnDisable,
          nextYearBtnDisable,
          nextMonthBtnDisable,
        };
      },

      updateCurrentMonth(newValue) {
        if (this.switchMode === 'none') return;
        this.calcCurrentMonth(newValue);
      },

      calcCurrentMonth(newValue) {
        const date = newValue || this.getCurrentDate();
        const { year, month } = this.getCurrentYearAndMonth(date);
        const currentMonth = this.months.filter((item) => item.year === year && item.month === month);

        this.updateActionButton(date);

        this.currentMonth = currentMonth.length > 0 ? currentMonth : [this.months[0]];
      },

      calcMonths() {
        if (!this.base) return;

        const months = this.base.getMonths();

        this.months = months;
      },

      close(trigger) {
        if (this.autoClose) {
          this.$emit('update:visible', false);
          this.dataVisible = false;
        }
        this.$emit('close', { trigger });
      },

      onVisibleChange() {
        this.close('overlay');
      },

      handleClose() {
        this.close('close-btn');
      },

      handleSelect(e) {
        const { readonly } = this;
        const { date, year, month } = e.currentTarget.dataset;

        if (date.type === 'disabled' || readonly) return;

        const rawValue = this.base.select({ cellType: date.type, year, month, date: date.day });

        const value = this.toTime(rawValue);

        this.calcMonths();
        this.updateCurrentMonth();

        if (this.confirmBtn == null) {
          // 不显示确认按钮，则选择完即关闭 popup
          if (this.type === 'single' || rawValue.length === 2) {
            this.dataVisible = false;
            this._trigger('change', { value }); // 受控
          }
        }

        this.$emit('select', { value });
      },

      onTplButtonTap() {
        const rawValue = this.base.getTrimValue();
        const value = this.toTime(rawValue);

        this.close('confirm-btn');
        this._trigger('confirm', { value });
      },

      toTime(val) {
        if (!val) return null;
        if (Array.isArray(val)) {
          return val.map((item) => item.getTime());
        }
        return val.getTime();
      },

      onScroll(e) {
        this.$emit('scroll', e.detail);
      },

      getCurrentDate() {
        let time = Array.isArray(this.base.value) ? this.base.value[0] : this.base.value;

        if (this.currentMonth.length > 0) {
          const year = this.currentMonth[0]?.year;
          const month = this.currentMonth[0]?.month;
          time = new Date(year, month, 1).getTime();
        }

        return time;
      },

      handleSwitchModeChange(e) {
        const { type, disabled } = e.currentTarget.dataset;
        if (disabled) return;

        const date = this.getCurrentDate();

        const funcMap = {
          'pre-year': () => getPrevYear(date),
          'pre-month': () => getPrevMonth(date),
          'next-month': () => getNextMonth(date),
          'next-year': () => getNextYear(date),
        };
        const newValue = funcMap[type]();
        if (!newValue) return;

        const { year, month } = this.getCurrentYearAndMonth(newValue);
        this.$emit('panel-change', { year, month: month + 1 });

        this.calcCurrentMonth(newValue);
      },

      onWatchMinMaxDate() {
        const { firstDayOfWeek, minDate, maxDate } = this;
        if (this.base.firstDayOfWeek !== firstDayOfWeek) {
          this.base.firstDayOfWeek = firstDayOfWeek;
          this.days = this.base.getDays(this.globalConfig.weekdays);
        }
        minDate && (this.base.minDate = minDate);
        maxDate && (this.base.maxDate = maxDate);
        this.calcMonths();
      },

      isShowOverlay(value, defaultValue) {
        return tools.isBoolean(value) ? value : defaultValue;
      },
    },
  }),
};
</script>
<style scoped src="./calendar.css"></style>
<style scoped lang="less">
@import '../common/style/base.less';
.@{prefix}-calendar-switch-mode--none > .@{prefix}-calendar__months {
  /* support mp-alipay */
  width: 100%;
}
</style>
