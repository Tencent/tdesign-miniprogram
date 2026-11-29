import path from 'path';
import simulate from 'miniprogram-simulate';
import uniappPopup from '../../../uniapp-components/popup/computed';

const popupId = load(path.resolve(__dirname, '../popup'), 't-popup');

// 因 popup 复用 transition，这里不重复测试 transition 逻辑
describe('popup', () => {
  describe('props', () => {
    it(`: style && customStyle`, async () => {
      const id = simulate.load({
        template: `<t-popup id="popup" showOverlay="{{ showOverlay }}" visible="{{ visible }}" style="{{style}}" customStyle="{{customStyle}}" >content</t-popup>`,
        usingComponents: {
          't-popup': popupId,
        },
        data: {
          visible: true,
          showOverlay: true,
          style: 'color: red',
          customStyle: 'font-size: 9px',
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));
      const $fab = comp.querySelector('#popup >>> .t-popup');
      if (VIRTUAL_HOST) {
        expect($fab.dom.getAttribute('style').includes(`${comp.data.style}; ${comp.data.customStyle}`)).toBeTruthy();
      } else {
        expect($fab.dom.getAttribute('style').includes(`${comp.data.customStyle}`)).toBeTruthy();
      }
    });

    it(':position', () => {
      const popupComp = simulate.render(popupId, { visible: true, placement: 'left' });
      popupComp.attach(document.createElement('parent-wrapper'));
      if (!VIRTUAL_HOST) {
        const popupDom = popupComp.querySelector('.t-popup').dom;
        expect(popupDom.className.match(/--left/)).toBeTruthy();
      }
    });

    it(':overlay', async () => {
      const fn = jest.fn();
      const compId = simulate.load({
        usingComponents: {
          't-popup': popupId,
        },
        template:
          '<t-popup id="popup" showOverlay="{{ showOverlay }}" visible="{{ visible }}" bind:visible-change="onClose">content</t-popup>',
        data: {
          visible: true,
          showOverlay: true,
        },
        methods: {
          onClose: fn,
        },
      });
      const comp = simulate.render(compId);
      comp.attach(document.createElement('parent-wrapper'));

      if (!VIRTUAL_HOST) {
        const $overlay = comp.querySelector('#popup >>> #popup-overlay');

        $overlay.dispatchEvent('tap');
        await simulate.sleep(0);
        expect(fn).toHaveBeenCalledTimes(1);

        comp.setData({ showOverlay: false });
        expect(comp.querySelector('#popup >>> #popup-overlay')).toBeUndefined();
      }
    });

    // it(':customClass', () => {
    //   const popupComp = simulate.render(popupId, { customClass: 'foo' });
    //   popupComp.attach(document.createElement('parent-wrapper'));
    //   const [popupDom] = popupComp.dom.children[0].children;

    //   expect(popupDom.className.match(/foo/)).toBeTruthy();
    // });

    it(':transition', () => {
      jest.useFakeTimers();
      const transitionProps = {
        name: 'foo',
        durations: 3000,
      };

      const popupComp = simulate.render(popupId, { visible: true, ...transitionProps });
      popupComp.attach(document.createElement('parent-wrapper'));
      if (!VIRTUAL_HOST) {
        const popupDom = popupComp.querySelector('.t-popup').dom;

        // popupComp.setData({ visible: true });

        expect(popupDom.className.match(/foo-enter\s?/)).toBeTruthy();
        expect(popupDom.className.match(/foo-enter-active\s?/)).toBeTruthy();

        jest.advanceTimersByTime(30);
        expect(popupDom.className.match(/foo-enter-to\s?/)).toBeTruthy();

        jest.advanceTimersByTime(2999);
        expect(popupDom.className.match(/foo-enter-to\s?/)).toBeTruthy();

        jest.advanceTimersByTime(1);
        expect(popupDom.className.match(/foo-enter-to\s?/)).toBeFalsy();
        jest.useRealTimers();
      }
    });
  });

  describe('event', () => {
    it('@overlay close', async () => {
      const fn = jest.fn();
      const compId = simulate.load({
        usingComponents: {
          't-popup': popupId,
        },
        template:
          '<t-popup id="popup" closeOnOverlayClick="{{closeOnOverlayClick}}" visible="{{ visible }}" bind:visible-change="onClose">content</t-popup>',
        data: {
          visible: true,
          closeOnOverlayClick: true,
        },
        methods: {
          onClose: fn,
        },
      });
      const comp = simulate.render(compId);
      comp.attach(document.createElement('parent-wrapper'));

      if (!VIRTUAL_HOST) {
        const $overlay = comp.querySelector('#popup >>> #popup-overlay');

        $overlay.dispatchEvent('tap');

        await simulate.sleep(0);

        expect(fn).toHaveBeenCalledTimes(1);

        // test closeOnOverlayClick
        comp.setData({ closeOnOverlayClick: false });

        await simulate.sleep(0);

        $overlay.dispatchEvent('tap');

        expect(fn).toHaveBeenCalledTimes(1);
      }
    });

    it('@close-btn close', async () => {
      const fn = jest.fn();
      let visible = true;
      const compId = simulate.load({
        usingComponents: {
          't-popup': popupId,
        },
        template:
          '<t-popup visible id="popup" closeBtn="{{ closeBtn }}" overlayProps="{{overlayProps}}" bind:visible-change="onClose">content</t-popup>',
        data: {
          closeBtn: true,
          overlayProps: {
            duration: 0,
          },
        },
        methods: {
          onClose(e) {
            fn();
            visible = e.detail.visible;
          },
        },
      });
      const comp = simulate.render(compId);
      comp.attach(document.createElement('parent-wrapper'));

      if (!VIRTUAL_HOST) {
        const $closeBtn = comp.querySelector('#popup >>> .t-popup__close');
        $closeBtn.dispatchEvent('tap');
        await simulate.sleep(0);
        expect(fn).toHaveBeenCalledTimes(1);
        expect(visible).toBeFalsy();
      }
    });
  });
});

describe('popup maxWidth', () => {
  let component;

  const render = (props = {}) => {
    component = simulate.render(popupId, { visible: true, ...props });
    component.attach(document.createElement('parent-wrapper'));
    return () => component.querySelector('.t-popup').dom;
  };

  afterEach(() => component.detach());

  it('does not add a width limit when omitted', () => {
    const popup = render({ placement: 'bottom', customStyle: 'width: 320px' });
    expect(popup().style.maxWidth).toBe('');
    expect(popup().style.width).toBe('320px');
  });

  it.each(['top', 'bottom'])('updates and removes maxWidth for %s', (placement) => {
    const popup = render({ placement, maxWidth: 600 });
    expect(popup().style.maxWidth).toBe('600px');
    component.setData({ maxWidth: '70vw' });
    expect(popup().style.maxWidth).toBe('70vw');
    component.setData({ maxWidth: 'none' });
    expect(popup().style.maxWidth).toBe('none');
    component.setData({ maxWidth: null });
    expect(popup().style.maxWidth).toBe('');
  });

  it('accepts zero as a numeric width', () => {
    const popup = render({ placement: 'bottom', maxWidth: 0 });
    expect(popup().style.maxWidth).toBe('0px');
  });

  it.each(['left', 'right', 'center'])('does not limit %s popups', (placement) => {
    const popup = render({ placement, maxWidth: 600 });
    expect(popup().style.maxWidth).toBe('');
  });

  it('updates the limit when placement changes', () => {
    const popup = render({ placement: 'bottom', maxWidth: 600 });
    component.setData({ placement: 'left' });
    expect(popup().style.maxWidth).toBe('');
    component.setData({ placement: 'top' });
    expect(popup().style.maxWidth).toBe('600px');
  });
});

describe('uniapp popup maxWidth', () => {
  const props = { placement: 'bottom', zIndex: 12000, duration: 240 };

  it.each([undefined, null, ''])('preserves the existing styles for %s', (maxWidth) => {
    expect(uniappPopup.getPopupStyles({ ...props, maxWidth })).toBe(
      'z-index:12000;--td-popup-transition:all 240ms ease;',
    );
  });

  it.each(['top', 'bottom'])('supports numeric widths for %s', (placement) => {
    expect(uniappPopup.getPopupStyles({ ...props, placement, maxWidth: 600 })).toContain('max-width:600px;');
  });

  it.each(['600px', '70vw', '600rpx', 'none'])('preserves the CSS width %s', (maxWidth) => {
    expect(uniappPopup.getPopupStyles({ ...props, maxWidth })).toContain(`max-width:${maxWidth};`);
  });

  it('supports zero', () => {
    expect(uniappPopup.getPopupStyles({ ...props, maxWidth: 0 })).toContain('max-width:0px;');
  });

  it.each(['left', 'right', 'center'])('does not limit %s popups', (placement) => {
    expect(uniappPopup.getPopupStyles({ ...props, placement, maxWidth: 600 })).not.toContain('max-width');
  });

  it('preserves navbar offset and transition styles', () => {
    expect(uniappPopup.getPopupStyles({ ...props, placement: 'top', distanceTop: 44, maxWidth: 600 })).toBe(
      'z-index:12000;top:44px;--td-popup-distance-top:44px;--td-popup-transition:all 240ms ease;max-width:600px;',
    );
  });
});
