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
      comp.detach();
      jest.restoreAllMocks();
    });

    const renderCell = async (properties = {}) => {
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

    const drag = async (offset, type = 'touchend') => {
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      move(offset);
      if (type) swipe.endDrag({ type }, owner);
      await simulate.sleep();
    };

    // 等待回弹定时器落地，并转发逻辑层发出的复位信号
    const settle = async () => {
      await simulate.sleep(SETTLE_DURATION + 50);
      swipe.onSettleEnd(comp.data.settleEnd, 0, owner);
    };

    const panelOf = (side) => comp.querySelector(`.t-swipe-cell__${side}`).dom;
    const actionOf = (side, index) => comp.querySelector(`#${side}-action-${index}`).dom;
    const wrapperTransform = () => comp.querySelector('#wrapper').dom.style.transform;

    it.each([-280, 280])('triggers the outermost action and closes at offset %i', async (offset) => {
      await renderCell();
      await drag(offset);
      expect(click).toHaveBeenCalledTimes(1);
      expect(click.mock.calls[0][0].detail).toEqual(comp.data[offset < 0 ? 'right' : 'left'][1]);
      expect(comp.data.opened).toBe(false);
      expect(state.offset).toBe(0);
      expect(comp.querySelector('#wrapper').dom.style.transform).toBe('translate3d(0px, 0, 0)');
    });

    it.each([-270, 270])('opens instead of triggering at the exact threshold %i', async (offset) => {
      await renderCell();
      await drag(offset);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(offset < 0 ? -MENU_WIDTH : MENU_WIDTH);
      expect(comp.data.opened).toBe(true);
    });

    it.each([-100, 100])('keeps the natural panel width at the menu boundary %i', async (offset) => {
      await renderCell();
      await drag(offset, '');
      const side = offset < 0 ? 'right' : 'left';
      expect(panelOf(side).style.width).toBe('');
      expect(actionOf(side, 1).className).not.toContain('__action-sliding');
    });

    it.each([-400, 400])('clamps to the cell width and pins only the outermost action at %i', async (offset) => {
      await renderCell();
      await drag(offset, '');
      const side = offset < 0 ? 'right' : 'left';
      expect(Math.abs(state.offset)).toBe(CELL_WIDTH);
      expect(panelOf(side).style.width).toBe(`${CELL_WIDTH}px`);
      expect(actionOf(side, 0).className).not.toContain('--pin-');
      expect(actionOf(side, 1).className).toContain(`__action-sliding--pin-${side === 'right' ? 'start' : 'end'}`);
    });

    it('freezes the stretched panel while settling and restores it afterwards', async () => {
      await renderCell();
      await drag(-200);
      expect(panelOf('right').style.width).toBe('200px');
      await settle();
      expect(comp.data.settleEnd).toBe(1);
      expect(panelOf('right').style.width).toBe('');
      expect(actionOf('right', 1).className).not.toContain('__action-sliding');
      expect(wrapperTransform()).toBe(`translate3d(-${MENU_WIDTH}px, 0, 0)`);
    });

    it('keeps settling styles when the config is re-emitted unchanged', async () => {
      await renderCell();
      await drag(-200);
      swipe.onFullSwipeChange({ ...state.fullSwipeConfig }, state.fullSwipeConfig, owner);
      expect(panelOf('right').style.width).toBe('200px');
    });

    it('keeps the stretched panel when a new touch starts while settling', async () => {
      await renderCell();
      await drag(-200);
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      // 提前收回会让 wrapper 停在动画中间位置，露出操作区与内容之间的空隙
      expect(panelOf('right').style.width).toBe('200px');
      await settle();
      expect(panelOf('right').style.width).toBe('');
    });

    it('re-syncs the stretched panel when a drag resumes while settling', async () => {
      await renderCell();
      await drag(-200);
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      move(-50);
      expect(panelOf('right').style.width).toBe('150px');
      expect(wrapperTransform()).toBe('translate3d(-150px, 0, 0)');
      // 拖动中落下的回弹定时器不得清掉当前拉伸态
      await settle();
      expect(panelOf('right').style.width).toBe('150px');
    });

    it('resets the previous side when the gesture crosses over', async () => {
      await renderCell();
      await drag(-200, '');
      move(200);
      expect(panelOf('right').style.width).toBe('');
      // 换边不经过 setData 重渲染，残留的标记类会影响上一侧后续布局
      expect(actionOf('right', 1).className).not.toContain('__action-sliding');
      expect(panelOf('left').style.width).toBe('200px');
      expect(actionOf('left', 1).className).toContain('__action-sliding--pin-end');
    });

    it('does not trigger after dragging back inside the threshold', async () => {
      await renderCell();
      await drag(-280, '');
      move(-200);
      swipe.endDrag({ type: 'touchend' }, owner);
      await simulate.sleep();
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-MENU_WIDTH);
    });

    it('triggers from an already opened panel', async () => {
      await renderCell();
      await drag(-MENU_WIDTH);
      await drag(-180);
      expect(click).toHaveBeenCalledTimes(1);
      expect(state.offset).toBe(0);
    });

    it('keeps an already opened panel open below the threshold', async () => {
      await renderCell();
      await drag(-MENU_WIDTH);
      await drag(-MENU_WIDTH);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-MENU_WIDTH);
    });

    it('closes below the normal open threshold', async () => {
      await renderCell();
      await drag(-20);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(0);
    });

    it('does not trigger on touchcancel', async () => {
      await renderCell();
      await drag(-280, 'touchcancel');
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-MENU_WIDTH);
    });

    it('does not trigger on a side without a panel width', async () => {
      await renderCell();
      swipe.initRightWidth(0, MENU_WIDTH, owner);
      await drag(-280);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(0);
    });

    it('does not trigger when the panel is as wide as the cell', async () => {
      await renderCell();
      swipe.initRightWidth(CELL_WIDTH, MENU_WIDTH, owner);
      await drag(-400);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-CELL_WIDTH);
    });

    it('does not stretch or trigger before the cell width is measured', async () => {
      await renderCell();
      state.fullSwipeConfig.width = 0;
      await drag(-280, '');
      // 整行宽度缺失时位移被限制在操作区内，既不拉伸也到不了触发阈值
      expect(state.offset).toBe(-MENU_WIDTH);
      expect(panelOf('right').style.width).toBe('');
      swipe.endDrag({ type: 'touchend' }, owner);
      await simulate.sleep();
      expect(click).not.toHaveBeenCalled();
    });

    it('emits the side as source for a slot panel', async () => {
      await renderCell({ right: [] });
      await drag(-280);
      expect(click).toHaveBeenCalledTimes(1);
      expect(click.mock.calls[0][0].detail).toEqual({ source: 'right' });
      expect(state.offset).toBe(0);
    });

    it('skips horizontal handling for a vertical gesture', async () => {
      await renderCell();
      swipe.startDrag({ touches: [{ clientX: 300, clientY: 0 }] }, owner);
      move(-280, 300);
      swipe.endDrag({ type: 'touchend' }, owner);
      await simulate.sleep();
      expect(click).not.toHaveBeenCalled();
      expect(comp.data.skipMove).toBe(true);
      expect(state.offset).toBe(0);
    });

    it('ignores a full swipe when disabled', async () => {
      await renderCell({ disabled: true });
      comp.instance.onFullSwipe({ side: 'right' });
      await simulate.sleep();
      expect(click).not.toHaveBeenCalled();
    });

    it('behaves as a normal swipe cell when full-swipe is off', async () => {
      await renderCell({ fullSwipe: false });
      await drag(-280);
      expect(click).not.toHaveBeenCalled();
      expect(state.offset).toBe(-MENU_WIDTH);
      expect(panelOf('right').style.width).toBe('');
    });

    it('resets and clamps the panel when full-swipe is turned off mid-stretch', async () => {
      await renderCell();
      await drag(-200, '');
      swipe.onFullSwipeChange({ ...state.fullSwipeConfig, enabled: false }, state.fullSwipeConfig, owner);
      expect(state.offset).toBe(-MENU_WIDTH);
      expect(panelOf('right').style.width).toBe('');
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
