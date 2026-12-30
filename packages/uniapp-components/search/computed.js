import { prefix } from '../common/config';

export const highLight = function (label, keyword) {
  return label.replace(keyword, `<span class="${prefix}-search__result-item--highLight">${keyword}</span>`);
};
