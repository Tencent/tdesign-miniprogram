'use strict';

const fs = require('fs');
const path = require('path');

const ICON_LESS = path.join(__dirname, '..', 'icon.less');

describe('ensureIconFontLoaded', () => {
  let fontFaceCalls;
  let add;
  let load;

  beforeEach(() => {
    jest.resetModules();

    fontFaceCalls = [];
    add = jest.fn();
    load = jest.fn(() => Promise.resolve());

    global.FontFace = function FontFace(family, source) {
      fontFaceCalls.push({ family, source });
      this.load = load;
    };

    Object.defineProperty(document, 'fonts', {
      configurable: true,
      value: { add },
    });
  });

  afterEach(() => {
    delete global.FontFace;
    delete document.fonts;
  });

  it('loads the icon font once on H5 and reuses the pending promise', async () => {
    const { ensureIconFontLoaded, ICON_FONT_URL } = require('../font-preload');

    const first = ensureIconFontLoaded();
    const second = ensureIconFontLoaded();

    expect(second).toBe(first);
    await expect(first).resolves.toBeUndefined();

    expect(fontFaceCalls).toHaveLength(1);
    expect(fontFaceCalls[0].family).toBe('t');
    expect(fontFaceCalls[0].source).toContain(ICON_FONT_URL);
    expect(add).toHaveBeenCalledTimes(1);
    expect(load).toHaveBeenCalledTimes(1);
  });

  it('resolves without touching FontFace when the platform has no document.fonts', async () => {
    delete document.fonts;

    const { ensureIconFontLoaded } = require('../font-preload');

    await expect(ensureIconFontLoaded()).resolves.toBeUndefined();
    expect(fontFaceCalls).toHaveLength(0);
  });

  it('stays silent when the font fails to load', async () => {
    load.mockImplementation(() => Promise.reject(new Error('network error')));

    const { ensureIconFontLoaded } = require('../font-preload');

    const outcome = await ensureIconFontLoaded().then(
      () => 'resolved',
      (error) => `rejected: ${error.message}`
    );

    expect(outcome).toBe('resolved');
    expect(add).toHaveBeenCalledTimes(1);
  });

  it('keeps its font url identical to the @font-face in icon.less', () => {
    const { ICON_FONT_URL } = require('../font-preload');
    const iconLess = fs.readFileSync(ICON_LESS, 'utf8');

    expect(iconLess).toContain(ICON_FONT_URL);
  });
});
