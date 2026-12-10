import { prefix } from '../common/config';
import _ from '../common/utils.wxs';

const THRESHOLD = 0.3;
const MIN_DISTANCE = 10;
// 滑动到底的触发阈值，整行宽度占比
const FULL_SWIPE_THRESHOLD = 0.9;
const SETTLE_DURATION = 600;

export function initRightWidth() {
  initOpen.call(this, this);
}

export function initLeftWidth() {
  initOpen.call(this, this);
}

function initOpen(context) {
  const { state } = context;
  if (typeof state.opened === 'boolean') {
    // opened 为 boolean 类型，判断默认打开
    if (state.opened && state.rightWidth > 0) {
      swipeMove.call(this, -state.rightWidth);
    } else if (state.opened && state.leftWidth > 0) {
      swipeMove.call(this, state.leftWidth);
    }
  }

  if (Array.isArray(state.opened)) {
    // opened为array类型，判断默认打开，同时设定左右action时优先打开右边
    if (state.opened[1] && state.rightWidth > 0) {
      swipeMove.call(this, -state.rightWidth);
    } else if (state.opened[0] && state.leftWidth > 0) {
      swipeMove.call(this, state.leftWidth);
    }
  }
}

const resetTouchStatus = function () {
  const { state } = this;
  state.direction = '';
  state.deltaX = 0;
  state.deltaY = 0;
  state.offsetX = 0;
  state.offsetY = 0;
};

const touchMove = function (event) {
  const touchPoint = event.touches[0];
  const { state } = this;

  state.deltaX = +touchPoint.clientX - state.startX;
  state.deltaY = +touchPoint.clientY - state.startY;
  state.offsetX = Math.abs(state.deltaX);
  state.offsetY = Math.abs(state.deltaY);
  state.direction = state.direction || getDirection(state.offsetX, state.offsetY);
};

const getDirection = function (x, y) {
  if (x > y && x > MIN_DISTANCE) {
    return 'horizontal';
  }
  if (y > x && y > MIN_DISTANCE) {
    return 'vertical';
  }
  return '';
};

const range = function (num, min, max) {
  return Math.min(Math.max(num, min), max);
};

/* ------- 滑动到底自动执行 ------- */

const getMenuWidth = function (state, side) {
  return side === 'right' ? state.rightWidth : state.leftWidth;
};

// 该侧位移，恒为正
const getDisplacement = function (side, pos) {
  return side === 'right' ? -pos : pos;
};

const canFullSwipe = function (side) {
  return !!this.fullSwipe && getMenuWidth(this.state, side) > 0;
};

// 未越过操作区时返回 0，用自然宽度
const getPanelWidth = function (side, pos) {
  if (!canFullSwipe.call(this, side)) return 0;
  const displacement = getDisplacement(side, pos);
  return displacement > getMenuWidth(this.state, side) ? displacement : 0;
};

const resetFullSwipe = function () {
  this.state.fullSwipeSide = '';
  this.state.fullSwipeWidth = 0;
};

const updateFullSwipe = function () {
  const { state } = this;
  const side = state.offset < 0 ? 'right' : 'left';
  const width = getPanelWidth.call(this, side, state.offset);
  if (!width) {
    resetFullSwipe.call(this);
    return;
  }
  state.fullSwipeSide = side;
  state.fullSwipeWidth = width;
};

export function fullSwipeStyle(side) {
  const { state } = this;
  return state.fullSwipeSide === side ? { width: `${state.fullSwipeWidth}px` } : {};
}

// 最外侧操作项占满剩余空间
export function fullSwipeItemClass(side, index) {
  const { state } = this;
  const actions = this[side];
  if (state.fullSwipeSide !== side || !Array.isArray(actions) || index >= actions.length) return '';
  const sliding = `${prefix}-swipe-cell__action-sliding`;
  const outer = actions.length - 1;
  if (index !== outer) return sliding;
  return `${sliding} ${sliding}--${side === 'left' ? 'pin-end' : 'pin-start'}`;
}

function swipeMove(_offset = 0) {
  const { state } = this;
  // 拖动中允许越过操作区
  const maxRight =
    state.dragging && canFullSwipe.call(this, 'right') ? Math.max(state.rightWidth, state.cellWidth) : state.rightWidth;
  const maxLeft =
    state.dragging && canFullSwipe.call(this, 'left') ? Math.max(state.leftWidth, state.cellWidth) : state.leftWidth;
  state.offset = range(_offset, -maxRight, +maxLeft);
  if (state.dragging) updateFullSwipe.call(this);
  const transform = `translate3d(${state.offset}px, 0, 0)`;
  const transition = state.dragging ? 'none' : 'transform .6s cubic-bezier(0.18, 0.89, 0.32, 1)';

  this.wrapperStyle = _._style({
    '-webkit-transform': transform,
    '-webkit-transition': transition,
    transform,
    transition,
  });
}

const close = function () {
  swipeMove.call(this, 0);
};

export function onCloseChange() {
  if (this.closed) {
    close.call(this);
  }
}

export function onOpenedChange() {
  if (!this.state.opened) {
    close.call(this);
  }
}

const touchStart = function (event) {
  resetTouchStatus.call(this);
  const { state } = this;
  state.moved = false;
  state.startOffset = state.offset;
  const touchPoint = event.touches[0];

  state.startX = touchPoint.clientX;
  state.startY = touchPoint.clientY;
  this.closeOther();
};

export function startDrag(event) {
  this.catchMove();
  touchStart.call(this, event);
}

export function onDrag(event) {
  touchMove.call(this, event);
  const { state } = this;

  if (state.direction === 'vertical') {
    this.onSkipMove();
  }
  if (state.direction !== 'horizontal') {
    return;
  }
  if (!state.dragging) {
    this.$emit('dragstart');
  }
  state.dragging = true;
  // 侧滑后忽略 H5 补发的 click
  state.moved = true;
  swipeMove.call(this, state.startOffset + state.deltaX);
  return false;
}

const open = function (position) {
  const { state } = this;
  const _offset = position === 'left' ? +state.leftWidth : -state.rightWidth;
  this.open({ position });
  swipeMove.call(this, _offset);
};

const flushPendingMeasure = function () {
  if (!this.pendingMeasure || this.fullSwipeTimer || this.state.fullSwipeSide) return;
  this.pendingMeasure = false;
  this.$nextTick(() => this.setSwipeWidth());
};

// 回弹期间保留拉伸宽度，动画结束后复位
const startSettle = function () {
  clearTimeout(this.fullSwipeTimer);
  this.fullSwipeTimer = setTimeout(() => {
    this.fullSwipeTimer = null;
    // 拖动中由 updateFullSwipe 实时接管，松手后再复位与补测
    if (this.state.dragging) return;
    resetFullSwipe.call(this);
    flushPendingMeasure.call(this);
  }, SETTLE_DURATION);
};

// 越过阈值时执行最外侧操作项
const trigger = function () {
  const { state } = this;
  const side = state.offset < 0 ? 'right' : 'left';
  if (!state.cellWidth || !canFullSwipe.call(this, side)) return false;
  // 位移上限为 max(操作区, 整行)，到达阈值即触发，操作区不窄于整行时也能触发
  const limit = Math.max(getMenuWidth(state, side), state.cellWidth * FULL_SWIPE_THRESHOLD);
  if (getDisplacement(side, state.offset) < limit) return false;
  close.call(this);
  this.close();
  const actions = this[side];
  if (Array.isArray(actions) && actions.length) {
    this.$emit('click', actions[actions.length - 1], side);
  } else {
    this.$emit('click', { source: side }, side);
  }
  return true;
};

export function endDrag(event) {
  const { state } = this;
  const canTrigger = !!state.dragging && !(event && event.type === 'touchcancel');
  state.dragging = false;
  if (state.fullSwipeSide) startSettle.call(this);
  else flushPendingMeasure.call(this);
  if (!canTrigger || !trigger.call(this)) {
    end.call(this);
  }
  this.$emit('dragend');
}

// 常规侧滑松手判定
const end = function () {
  const { state } = this;
  if (
    +state.rightWidth > 0 &&
    ((-state.startOffset < +state.rightWidth && -state.offset > +state.rightWidth * THRESHOLD) ||
      (state.fullSwipeSide === 'right' && -state.startOffset === +state.rightWidth))
  ) {
    open.call(this, 'right');
  } else if (
    +state.leftWidth > 0 &&
    ((state.startOffset < +state.leftWidth && state.offset > +state.leftWidth * THRESHOLD) ||
      (state.fullSwipeSide === 'left' && state.startOffset === +state.leftWidth))
  ) {
    open.call(this, 'left');
  } else if (state.startOffset !== state.offset) {
    // 仅在有发生侧滑的情况下自动关闭（由js控制是否异步关闭）
    close.call(this);
  }
};
