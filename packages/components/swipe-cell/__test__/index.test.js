import path from 'path';
import fs from 'fs';
import vm from 'vm';
import simulate from 'miniprogram-simulate';
import * as Util from '../../common/utils';

describe('SwipeCell', () => {
  const swipeCell = load(path.resolve(__dirname, '../swipe-cell'));

  it(`: style && customStyle`, async () => {
    const id = simulate.load({
      template: `<t-swipe-cell class="swipe-cell" style="{{style}}" customStyle="{{customStyle}}"></t-swipe-cell>`,
      usingComponents: {
        't-swipe-cell': swipeCell,
      },
      data: {
        style: 'color: red',
        customStyle: 'font-size: 9px',
      },
    });
    const comp = simulate.render(id);
    comp.attach(document.createElement('parent-wrapper'));
    const $swipeCell = comp.querySelector('.swipe-cell >>> .t-swipe-cell');
    // expect(comp.toJSON()).toMatchSnapshot();
    if (VIRTUAL_HOST) {
      expect(
        $swipeCell.dom.getAttribute('style').includes(`${comp.data.style}; ${comp.data.customStyle}`),
      ).toBeTruthy();
    } else {
      expect($swipeCell.dom.getAttribute('style').includes(`${comp.data.customStyle}`)).toBeTruthy();
    }
  });

  it(':props data', async () => {
    const onActionClick = jest.fn();
    const id = simulate.load({
      template: `
      <t-swipe-cell class="base" right="{{right}}" bind:click="onActionClick"></t-swipe-cell>`,
      data: {
        right: [
          {
            text: '编辑',
            className: 't-swipe-cell-demo-btn edit-btn',
          },
          {
            text: '删除',
            className: 't-swipe-cell-demo-btn delete-btn',
          },
          {
            text: '收藏',
            className: 't-swipe-cell-demo-btn favor-btn',
          },
        ],
      },
      methods: {
        onActionClick,
      },
      usingComponents: {
        't-swipe-cell': swipeCell,
      },
    });
    const comp = simulate.render(id);
    comp.attach(document.createElement('parent-wrapper'));
    const btnsLength = comp.data.right.length;

    const $swipeCellBtns = comp.querySelectorAll('.base >>> .t-swipe-cell-demo-btn');
    expect($swipeCellBtns.length).toBe(btnsLength);

    // 模拟触发事件
    $swipeCellBtns.forEach((btnItem) => {
      btnItem.dispatchEvent('tap');
    });
    await simulate.sleep();
    expect(onActionClick).toHaveBeenCalledTimes(btnsLength);
  });

  it(':mutually exclusive event', async () => {
    const id = simulate.load({
      template: `
          <view>
            <t-swipe-cell class="swipeItem1" opened="{{opened}}">
              <view slot="right" class="t-swipe-cell-demo-btn">删除</view>
            </t-swipe-cell>
            <t-swipe-cell class="swipeItem2">
              <view slot="right" class="t-swipe-cell-demo-btn">删除</view>
            </t-swipe-cell>
          </view>`,
      data: {
        opened: true,
      },
      usingComponents: {
        't-swipe-cell': swipeCell,
      },
    });
    const comp = simulate.render(id);
    comp.attach(document.createElement('parent-wrapper'));

    const $swipeItem1 = comp.querySelector('.swipeItem1');
    expect($swipeItem1.data.opened).toEqual(true);

    const $swipeItem2 = comp.querySelector('.swipeItem2');
    $swipeItem2.instance.closeOther();
    $swipeItem2.instance.open();
    await simulate.sleep();
    expect($swipeItem1.data.opened).toEqual(false);
    expect($swipeItem2.data.opened).toEqual(true);
  });

  describe(': full-swipe', () => {
    const CELL_WIDTH = 300;
    const MENU_WIDTH = 100;
    // 触发阈值 max(MENU_WIDTH, CELL_WIDTH * 0.9) = 270
    const SETTLE_DURATION = 600;

    let comp;
    let swipe;
    let owner;
    let state;
    let click;

    beforeEach(() => {
      jest
        .spyOn(Util, 'getRect')
        .mockImplementation((instance, selector) =>
          Promise.resolve({ width: selector === '.t-swipe-cell' ? CELL_WIDTH : MENU_WIDTH }),
        );
      // miniprogram-simulate 不支持 WXS 事件回调，直接运行 WXS 并适配视图层接口。
      const context = { module: { exports: {} } };
      vm.runInNewContext(fs.readFileSync(path.resolve(__dirname, '../swipe-cell.wxs'), 'utf8'), context);
      swipe = context.module.exports;
    });

    afterEach(() => {
      if (comp) comp.detach();
      comp = null;
      jest.restoreAllMocks();
    });

    const renderCell = async (properties = {}) => {
      if (comp) comp.detach();
      comp = simulate.render(swipeCell, {
        fullSwipe: true,
        left: [{ text: '编辑' }, { text: '收藏' }],
        right: [{ text: '编辑' }, { text: '删除' }],
        ...properties,
      });
      comp.attach(document.createElement('parent-wrapper'));
      await simulate.sleep();
      state = {};
      owner = {
        getState: () => state,
        selectComponent: (selector) => {
          const { dom } = comp.querySelector(selector);
          return {
            setStyle: (style) => Object.assign(dom.style, style),
            addClass: (name) => dom.classList.add(name),
            removeClass: (name) => dom.classList.remove(name),
          };
        },
        callMethod: (name, data) => comp.instance[name](data),
        triggerEvent: (name) => comp.instance.triggerEvent(name),
      };
      swipe.onFullSwipeChange(
        {
          enabled: comp.data.fullSwipe,
          width: comp.data.cellWidth,
          left: comp.data.left.length,
          right: comp.data.right.length,
          prefix: 't-swipe-cell',
        },
        undefined,
        owner,
      );
      swipe.initLeftWidth(comp.data.leftWidth, 0, owner);
      swipe.initRightWidth(comp.data.rightWidth, 0, owner);
      click = jest.fn();
      comp.addEventListener('click', click);
    };

    const move = (offset, y = 0) => {
      swipe.onDrag({ touches: [{ clientX: 300 + offset, clientY: y }] }, owner);
    };

    const release = async (type = 'touchend') => {
      swipe.endDrag({ type }, owner);
      await simulate.sleep();
    };

    const drag = async (offset, type = 'touchend') => {
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      move(offset);
      if (type) await release(type);
    };

    // 等待回弹定时器落地，并转发逻辑层发出的复位信号
    const settle = async () => {
      await simulate.sleep(SETTLE_DURATION + 50);
      swipe.onSettleEnd(comp.data.settleEnd, 0, owner);
    };

    const panelOf = (side) => comp.querySelector(`.t-swipe-cell__${side}`).dom;
    const actionOf = (side, index) => comp.querySelector(`#${side}-action-${index}`).dom;
    const wrapperTransform = () => comp.querySelector('#wrapper').dom.style.transform;

    it('extends bounds and triggers at the limit for different menu widths', async () => {
      await renderCell();
      // 两侧恰好到阈值 max(100, 300 * 0.9) = 270 即触发
      await drag(-270);
      await drag(270);
      expect(click.mock.calls.map(([event]) => event.detail)).toEqual([comp.data.right[1], comp.data.left[1]]);
      expect(comp.data.opened).toBe(false);
      expect(wrapperTransform()).toBe('translate3d(0px, 0, 0)');

      // 位移上限为 max(操作区, 整行)；操作区不窄于整行时上限即阈值，滑到底也能触发
      await drag(-500, '');
      expect(state.offset).toBe(-CELL_WIDTH);
      await release();
      swipe.initRightWidth(400, MENU_WIDTH, owner);
      await drag(-500, '');
      expect(state.offset).toBe(-400);
      await release();
      expect(click).toHaveBeenCalledTimes(4);
      expect(state.offset).toBe(0);
    });

    it('below threshold does not trigger and snaps to natural menu width (even when stretched)', async () => {
      await renderCell();
      await drag(-269);
      expect(state.offset).toBe(-MENU_WIDTH);
      await drag(-50);
      expect(panelOf('right').style.width).toBe('150px');
      expect(click).not.toHaveBeenCalled();
      expect(comp.data.opened).toBe(true);
      expect(wrapperTransform()).toBe(`translate3d(-${MENU_WIDTH}px, 0, 0)`);

      // 回弹中面板仍是拉伸宽度，测量推迟到复位后，避免把拉伸宽度当成操作区宽度
      Util.getRect.mockClear();
      comp.instance.setSwipeWidth();
      await simulate.sleep();
      expect(Util.getRect).not.toHaveBeenCalled();
      expect(comp.data.rightWidth).toBe(MENU_WIDTH);
      await settle();
      expect(Util.getRect).toHaveBeenCalledTimes(3);
    });

    it('cancels an old settle when a new drag starts and keeps natural menu width', async () => {
      await renderCell();
      await drag(-150);
      expect(panelOf('right').style.width).toBe('150px');

      // 新手势跨过旧回弹的结束时刻，拉伸态由拖动接管，不被复位
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      expect(panelOf('right').style.width).toBe('150px');
      move(-50);
      await settle();
      expect(panelOf('right').style.width).toBe('150px');

      await release();
      expect(wrapperTransform()).toBe(`translate3d(-${MENU_WIDTH}px, 0, 0)`);
      await settle();
      expect(panelOf('right').style.width).toBe('');
    });

    it('stretches the outermost action during drag and resets after settle', async () => {
      await renderCell();
      const selectComponent = jest.spyOn(owner, 'selectComponent');
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      [-120, -150].forEach((offset) => move(offset));
      expect(actionOf('right', 0).className).not.toContain('--pin-');
      expect(actionOf('right', 1).className).toContain('__action-sliding--pin-start');
      expect(panelOf('right').style.width).toBe('150px');
      // 标记类只在进入拉伸时写入一次，后续移动只更新面板宽度
      const actionLookups = selectComponent.mock.calls.filter(([selector]) => selector.indexOf('#right-action-') === 0);
      expect(actionLookups).toHaveLength(comp.data.right.length);

      // miniprogram-simulate 在 setData 重渲染时会覆盖 WXS 添加的类名，松手后只校验面板宽度
      await release();
      expect(panelOf('right').style.width).toBe('150px');
      await settle();
      expect(panelOf('right').style.width).toBe('');
    });

    it('slot panel emits the side as source and clears stretch styles', async () => {
      await renderCell({ right: [] });
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      move(-150);
      expect(panelOf('right').style.width).toBe('150px');
      move(-280);
      await release();
      expect(click).toHaveBeenCalledTimes(1);
      expect(click.mock.calls[0][0].detail).toEqual({ source: 'right' });
      expect(state.offset).toBe(0);
      await settle();
      expect(panelOf('right').style.width).toBe('');
    });

    it('resets the previous side when the gesture crosses over', async () => {
      await renderCell();
      await drag(-200, '');
      move(200);
      // 换边不经过 setData 重渲染，残留的标记类会影响上一侧后续布局
      expect(panelOf('right').style.width).toBe('');
      expect(actionOf('right', 1).className).not.toContain('__action-sliding');
      expect(panelOf('left').style.width).toBe('200px');
      expect(actionOf('left', 1).className).toContain('__action-sliding--pin-end');
    });

    it('does not trigger when full swipe is unavailable', async () => {
      await renderCell();
      await drag(-280, 'touchcancel');
      expect(state.offset).toBe(-MENU_WIDTH);
      // 整行宽度未测得：位移限制在操作区内，既不拉伸也不触发
      state.fullSwipeConfig.width = 0;
      await drag(-280, '');
      expect(panelOf('right').style.width).toBe('');
      await release();
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-MENU_WIDTH);

      await renderCell({ fullSwipe: false });
      await drag(-280);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-MENU_WIDTH);

      await renderCell({ disabled: true });
      comp.instance.onFullSwipe({ side: 'right' });
      await simulate.sleep();
      expect(click).not.toHaveBeenCalled();
    });

    it('syncs the stretch with full-swipe config changes', async () => {
      await renderCell();
      await drag(-200);
      // 配置原样重发时保留回弹中的拉伸
      swipe.onFullSwipeChange({ ...state.fullSwipeConfig }, state.fullSwipeConfig, owner);
      expect(panelOf('right').style.width).toBe('200px');
      // 拖动中关闭 full-swipe：复位拉伸并收回到操作区宽度
      await drag(-100, '');
      swipe.onFullSwipeChange({ ...state.fullSwipeConfig, enabled: false }, state.fullSwipeConfig, owner);
      expect(state.offset).toBe(-MENU_WIDTH);
      expect(panelOf('right').style.width).toBe('');
    });

    it('clears the settle timer when detached', async () => {
      await renderCell();
      await drag(-200);
      const detached = comp;
      comp = null;
      detached.detach();
      await simulate.sleep(SETTLE_DURATION + 50);
      expect(detached.data.settleEnd).toBe(0);
    });
  });

  it('renders four full-swipe examples and displays the selected action', async () => {
    const demo = load(path.resolve(__dirname, '../_example/full-swipe/index'), 'full-swipe');
    const comp = simulate.render(demo);
    comp.attach(document.createElement('parent-wrapper'));
    const showToast = jest.spyOn(wx, 'showToast').mockImplementation(() => {});
    expect(comp.querySelectorAll('.full-swipe-cell')).toHaveLength(4);
    comp.instance.onActionClick({ detail: comp.data.singleAction[0] });
    comp.instance.onActionClick({ detail: comp.data.multiActions[1] });
    comp.instance.onSlotTap({ currentTarget: { dataset: { action: '收藏' } } });
    comp.instance.onSlotFullSwipe({ detail: { source: 'right' } });
    await simulate.sleep();
    expect(showToast).toHaveBeenNthCalledWith(1, { title: '删除', icon: 'none' });
    expect(showToast).toHaveBeenNthCalledWith(2, { title: '删除', icon: 'none' });
    expect(showToast).toHaveBeenNthCalledWith(3, { title: '收藏', icon: 'none' });
    expect(showToast).toHaveBeenNthCalledWith(4, { title: '删除', icon: 'none' });
    expect(showToast).toHaveBeenCalledTimes(4);
    showToast.mockRestore();
    comp.detach();
  });
});
