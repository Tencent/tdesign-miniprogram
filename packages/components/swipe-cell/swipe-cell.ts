import { SuperComponent, wxComponent } from '../common/src/index';
import config from '../common/config';
import props from './props';
import { getRect } from '../common/utils';
import { getObserver } from '../common/wechat';

let ARRAY: WechatMiniprogram.Component.TrivialInstance[] = [];

const { prefix } = config;
const name = `${prefix}-swipe-cell`;
const ContainerClass = `.${name}`;
// 回弹时长，需与 swipe-cell.wxs 的过渡动画一致
const DEFAULT_SETTLE_DURATION = 600;

@wxComponent()
export default class SwiperCell extends SuperComponent {
  externalClasses = [`${prefix}-class`];

  options = {
    multipleSlots: true,
  };

  properties = props;

  data = {
    prefix,
    wrapperStyle: '',
    closed: true,
    classPrefix: name,
    skipMove: false, // 当触摸方向为纵向时，丢弃move事件，避免阻止下拉刷新等纵向事件
    cellWidth: 0,
    settleEnd: 0,
  };

  observers = {
    'left, right'(this: WechatMiniprogram.Component.TrivialInstance) {
      this.setSwipeWidth();
    },
  };

  lifetimes = {
    attached(this: WechatMiniprogram.Component.TrivialInstance) {
      ARRAY.push(this);
    },

    ready(this: WechatMiniprogram.Component.TrivialInstance) {
      this.setSwipeWidth();
    },

    detached(this: WechatMiniprogram.Component.TrivialInstance) {
      ARRAY = ARRAY.filter((item) => item !== this);
      this.clearSettle();
      this._pendingMeasure = false;
    },
  };

  setSwipeWidth() {
    // 回弹期间操作区仍是拉伸态，此时测量会把拉伸宽度误当成操作区宽度，推迟到回弹结束后补测
    if (this._settleTimer) {
      this._pendingMeasure = true;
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
      this.setData({
        leftWidth: leftRect.width,
        rightWidth: rightRect.width,
        cellWidth: cellRect.width,
      });
    });
  }

  clearSettle() {
    clearTimeout(this._settleTimer);
    this._settleTimer = null;
  }

  startSettle() {
    this.clearSettle();
    this._settleTimer = setTimeout(() => {
      this._settleTimer = null;
      // 视图层收到 settleEnd 后复位拉伸，渲染完成再补测回弹期间被跳过的宽度
      this.setData({ settleEnd: this.data.settleEnd + 1 }, () => {
        if (!this._pendingMeasure) return;
        this._pendingMeasure = false;
        this.setSwipeWidth();
      });
    }, DEFAULT_SETTLE_DURATION);
  }

  onFullSwipe(this: WechatMiniprogram.Component.TrivialInstance, { side }: { side: 'left' | 'right' }) {
    if (!this.data.fullSwipe || this.data.disabled) return;
    const actions = this.data[side];
    this.close();
    if (actions?.length) {
      // 数组写法：等同点击最外侧操作项
      this.triggerEvent('click', actions[actions.length - 1]);
    } else {
      // 插槽写法：组件无法触达插槽节点，回传 source 由业务侧自行执行
      this.triggerEvent('click', { source: side });
    }
  }

  skipMove() {
    if (!this.data.skipMove) {
      this.setData({ skipMove: true });
    }
  }

  catchMove() {
    if (this.data.skipMove) {
      this.setData({ skipMove: false });
    }
  }

  open() {
    this.setData({ opened: true });
  }

  close() {
    this.setData({ opened: false });
  }

  closeOther() {
    ARRAY.filter((item) => item !== this).forEach((item) => item.close());
  }

  onTap() {
    this.close();
  }

  onActionTap(event: WechatMiniprogram.TouchEvent) {
    const {
      currentTarget: {
        dataset: { action },
      },
    } = event;
    this.triggerEvent('click', action);
  }
}
