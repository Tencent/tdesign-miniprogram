import path from 'path';
import simulate from 'miniprogram-simulate';

describe('stepper', () => {
  const stepper = load(path.resolve(__dirname, `../stepper`), 't-stepper');

  describe('props', () => {
    it(': disabled', () => {
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        value="1"
        disabled="{{disabled}}"
        ></t-stepper>`,
        data: {
          disabled: true,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const component = comp.querySelector('.base >>> .t-stepper__minus');
      expect(component.dom.getAttribute('class').includes('t-stepper--normal-disabled')).toBeTruthy();

      comp.setData({
        disabled: false,
      });
      expect(component.dom.getAttribute('class').includes('t-stepper--normal-disabled')).not.toBeTruthy();
    });

    it(': input-width', async () => {
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        inputWidth="{{inputWidth}}"
        ></t-stepper>`,
        data: {
          inputWidth: 80,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const $input = comp.querySelector('.base >>> .t-stepper__input');
      // TODO: 获取的dom节点的样式似乎不能识别 `rpx`, 会将单位转变为 `px`, 小程序实际渲染没问题
      expect($input.dom.getAttribute('style').includes('width:80px')).toBeTruthy();
    });

    it(': theme', async () => {
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        theme="{{theme}}"
        ></t-stepper>`,
        data: {
          theme: 'normal',
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const component = comp.querySelector('.base >>> .t-stepper__minus');
      expect(component.dom.getAttribute('class').includes(`t-stepper__minus--normal`)).toBeTruthy();

      comp.setData({
        theme: 'grey',
      });
      expect(component.dom.getAttribute('class').includes('t-stepper__minus--grey')).toBeTruthy();
    });

    it(': step && max && min', async () => {
      let inputValue;
      const handleChange = jest.fn((e) => {
        inputValue = e.detail;
      });
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        max="{{max}}"
        min="{{min}}"
        step="{{step}}"
        value="{{value}}"
        bind:change="handleChange"
        ></t-stepper>`,
        data: {
          max: 10,
          min: 0,
          step: 10,
          value: 5,
          disabled: false,
        },
        methods: {
          handleChange,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const minusIcon = comp.querySelector('.base >>> .t-stepper__minus');
      const plusIcon = comp.querySelector('.base >>> .t-stepper__plus');

      minusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleChange).toHaveBeenCalledTimes(1);
      // change 预期返回值为 { value: 0 }
      expect(inputValue).toEqual({ value: 0 });

      plusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleChange).toHaveBeenCalledTimes(2);
      // change 预期返回值为 { value: 10 }
      expect(inputValue).toEqual({ value: 10 });
    });
  });

  describe('event', () => {
    it(':change', async () => {
      let inputValue;
      const handleChange = jest.fn((e) => {
        inputValue = e.detail;
      });

      const id = simulate.load({
        template: `<t-stepper
        class="base"
        value="{{value}}"
        disabled="{{disabled}}"
        bind:change="handleChange"
        ></t-stepper>`,
        data: {
          value: 1,
          disabled: true,
        },
        methods: {
          handleChange,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      // (disabled = true), 事件不触发;
      const component = comp.querySelector('.base >>> .t-stepper__minus');
      expect(component.dom.getAttribute('class').includes('t-stepper--normal-disabled')).toBeTruthy();

      const minusIcon = comp.querySelector('.base >>> .t-stepper__minus');
      const plusIcon = comp.querySelector('.base >>> .t-stepper__plus');
      minusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleChange).toHaveBeenCalledTimes(0);
      plusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleChange).toHaveBeenCalledTimes(0);

      // disabled = false, 事件正常触发
      comp.setData({
        value: 10,
        disabled: false,
      });
      expect(component.dom.getAttribute('class').includes('t-stepper--normal-disabled')).not.toBeTruthy();

      minusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleChange).toHaveBeenCalledTimes(1);

      // change 预期返回值为 { value: 9 }
      expect(inputValue).toEqual({ value: 9 });

      plusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleChange).toHaveBeenCalledTimes(2);
    });

    it(': overlimit', async () => {
      let typeValue;
      const handleOverlimit = jest.fn((e) => {
        typeValue = e.detail;
      });
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        max="{{max}}"
        min="{{min}}"
        step="{{step}}"
        value="{{value}}"
        disabled="{{disabled}}"
        bind:overlimit="handleOverlimit"
        ></t-stepper>`,
        data: {
          max: 10,
          min: 0,
          step: 10,
          value: 0,
          disabled: false,
        },
        methods: {
          handleOverlimit,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const component = comp.querySelector('.base >>> .t-stepper');
      expect(component.dom.getAttribute('class').includes('t-stepper--normal-disabled')).not.toBeTruthy();

      const minusIcon = comp.querySelector('.base >>> .t-stepper__minus');
      const plusIcon = comp.querySelector('.base >>> .t-stepper__plus');

      minusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleOverlimit).toHaveBeenCalledTimes(1);
      expect(typeValue).toEqual({ type: 'minus' });

      comp.setData({
        value: 10,
      });
      plusIcon.dispatchEvent('tap');
      await simulate.sleep(10);
      expect(handleOverlimit).toHaveBeenCalledTimes(2);
      expect(typeValue).toEqual({ type: 'plus' });
    });

    // TODO: `input` 失焦&&聚焦
    it(': input', async () => {
      const handleFocus = jest.fn();
      const handleBlur = jest.fn();
      const handleChange = jest.fn();
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        value="{{value}}"
        step="{{step}}"
        bind:focus="handleFocus"
        bind:blur="handleBlur"
        bind:change="handleChange"
        ></t-stepper>`,
        data: {
          value: 4,
          step: 2,
        },
        methods: {
          handleFocus,
          handleBlur,
          handleChange,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const $stepper = comp.querySelector('.base >>> .t-stepper');
      expect($stepper.toJSON()).toMatchSnapshot();

      const $input = comp.querySelector('.base >>> .t-stepper__input');
      $input.dispatchEvent('input', { detail: { value: 88 } });
      $input.dispatchEvent('blur', { detail: { value: 88 } });
      await simulate.sleep(0);
      expect($stepper.toJSON()).toMatchSnapshot();
      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange.mock.calls[0][0].detail).toStrictEqual({
        value: 88,
      });
    });

    it(': input with negative min', async () => {
      const handleBlur = jest.fn();
      const handleChange = jest.fn();
      const id = simulate.load({
        template: `<t-stepper
        class="base"
        value="{{value}}"
        min="{{min}}"
        max="{{max}}"
        integer="{{integer}}"
        bind:blur="handleBlur"
        bind:change="handleChange"
        ></t-stepper>`,
        data: {
          value: -3,
          min: -10,
          max: 10,
          integer: true,
        },
        methods: {
          handleBlur,
          handleChange,
        },
        usingComponents: {
          't-stepper': stepper,
        },
      });
      const comp = simulate.render(id);
      comp.attach(document.createElement('parent-wrapper'));

      const { instance } = comp.querySelector('.base');
      const $input = comp.querySelector('.base >>> .t-stepper__input');
      const $plus = comp.querySelector('.base >>> .t-stepper__plus');

      // 仅聚焦再失焦，未修改内容，值保持不变
      $input.dispatchEvent('blur', { detail: { value: '-3' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe(-3);
      expect(handleBlur.mock.calls[0][0].detail).toStrictEqual({ value: '-3' });
      expect(handleChange).toHaveBeenCalledTimes(0);

      // 输入负数
      $input.dispatchEvent('input', { detail: { value: '-5' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe(-5);
      $input.dispatchEvent('blur', { detail: { value: '-5' } });
      await simulate.sleep(0);
      expect(handleChange).toHaveBeenCalledTimes(1);
      expect(handleChange.mock.calls[0][0].detail).toStrictEqual({ value: -5 });

      // 仅保留开头的负号
      $input.dispatchEvent('input', { detail: { value: '-5-3' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe(-53);

      // 仅输入负号，失焦前点击加号或直接失焦，均按 0 处理
      $input.dispatchEvent('input', { detail: { value: '-' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe('-');
      $plus.dispatchEvent('tap');
      await simulate.sleep(0);
      expect(handleChange.mock.calls[1][0].detail).toStrictEqual({ value: 1 });
      $input.dispatchEvent('input', { detail: { value: '-' } });
      await simulate.sleep(0);
      $input.dispatchEvent('blur', { detail: { value: '-' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe(0);

      // 支持小数时，仅输入小数点也按 0 处理
      comp.setData({ integer: false });
      $input.dispatchEvent('input', { detail: { value: '.' } });
      await simulate.sleep(0);
      $input.dispatchEvent('blur', { detail: { value: '.' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe(0);
      expect(handleBlur.mock.calls[3][0].detail).toStrictEqual({ value: '0' });

      // min 不小于 0 时，负号仍被过滤
      comp.setData({ min: 0 });
      $input.dispatchEvent('input', { detail: { value: '-5' } });
      await simulate.sleep(0);
      expect(instance.data.currentValue).toBe(5);
    });
  });
});
