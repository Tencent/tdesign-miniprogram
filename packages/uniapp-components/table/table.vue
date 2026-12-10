<template>
  <view
    :class="[
      classPrefix,
      tClass,
      classPrefix + '--layout-' + tableLayout,
      prefix + '-vertical-align-' + verticalAlign,
      bordered ? classPrefix + '--bordered' : '',
      stripe ? classPrefix + '--striped' : '',
      stripe && (maxHeight || height) ? classPrefix + '--header-fixed' : '',
      loading ? classPrefix + '--loading' : '',
      rowspanAndColspan ? classPrefix + '--rowspan-colspan' : '',
      hasFixedColumn ? classPrefix + '--column-fixed' : '',
    ]"
    :style="'' + tools._style([customStyle])"
  >
    <scroll-view
      :class="contentClasses"
      :style="tableContentStylesStr"
      scroll-x
      :scroll-y="!!(height || maxHeight)"
      @scroll="onScroll"
    >
      <view :class="classPrefix + '__table-elm'" :style="tableElementStylesStr">
        <!-- 表头 -->
        <view
          v-if="showHeader"
          :class="[classPrefix + '__header', maxHeight || height ? classPrefix + '__header--fixed' : '']"
        >
          <view :class="classPrefix + '__header-tr'">
            <view
              v-for="(col, colIndex) in columns"
              :key="col.colKey || colIndex"
              :class="[classPrefix + '__th', getThClassName(col, colIndex)]"
              :style="'' + getColStyle(col, colIndex)"
              @click="onTitleClick(colIndex)"
            >
              <view
                :class="[
                  classPrefix + '__th-content',
                  titleEllipsisFlags[colIndex]
                    ? classPrefix + '__th-content--ellipsis ' + classPrefix + '__th-content-' + colIndex
                    : '',
                ]"
              >
                <text v-if="titleEllipsisFlags[colIndex]" :class="classPrefix + '__th-text-' + colIndex">{{
                  col.title
                }}</text>
                <template v-else>{{ col.title }}</template>
              </view>
            </view>
          </view>
        </view>

        <!-- 表体 -->
        <view :class="classPrefix + '__body'" :style="tbodyStyles">
          <!-- 空数据 -->
          <view v-if="isEmpty" :class="classPrefix + '__empty-row'">
            <view :class="classPrefix + '__empty'">
              <template v-if="empty">
                {{ empty }}
              </template>
              <slot v-else name="empty" />
            </view>
          </view>

          <!-- 数据行：非合并场景为 flex 行结构 -->
          <template v-if="!hasSpan">
            <view
              v-for="rowItem in renderData"
              :key="rowItem.rowId"
              :class="[classPrefix + '__tr', rowItem.rowClass]"
              :style="rowItem.rowStyle"
              @click="onRowClick(rowItem.rowIndex)"
            >
              <!-- #ifdef VUE2 -->
              <!-- eslint-disable-next-line vue/no-unused-vars -->
              <template v-for="(cell, tdIndex) in rowItem.cells">
                <!-- #endif -->
                <!-- #ifdef VUE3 -->
                <template v-for="(cell, tdIndex) in rowItem.cells" :key="cell.colKey">
                  <!-- #endif -->

                  <view
                    :class="[classPrefix + '__td', cell.className]"
                    :style="'' + cell.cellStyle"
                    @click.stop="onCellClick(rowItem.rowIndex, tdIndex)"
                  >
                    <view
                      :class="[
                        classPrefix + '__td-content',
                        cell.ellipsis ? classPrefix + '__td-content--ellipsis' : '',
                        cell.ellipsis ? classPrefix + '__td-content-' + rowItem.rowIndex + '-' + tdIndex : '',
                      ]"
                    >
                      <text
                        v-if="cell.ellipsis"
                        :class="classPrefix + '__td-text-' + rowItem.rowIndex + '-' + tdIndex"
                        >{{ cell.content }}</text
                      >
                      <template v-else>{{ cell.content }}</template>
                    </view>
                  </view>
                  <!-- #ifdef VUE3 -->
                </template>
                <!-- #endif -->

                <!-- #ifdef VUE2 -->
              </template>
              <!-- #endif -->
            </view>
          </template>

          <!-- 数据行：合并场景，body 为 grid 容器、td 跨行跨列 -->
          <template v-else>
            <!-- #ifdef VUE2 -->
            <!-- eslint-disable-next-line vue/no-unused-vars -->
            <template v-for="spanRow in renderData">
              <!-- #endif -->
              <!-- #ifdef VUE3 -->
              <template v-for="spanRow in renderData" :key="spanRow.rowId">
                <!-- #endif -->
                <!-- #ifdef VUE2 -->
                <!-- eslint-disable-next-line vue/no-unused-vars -->
                <template v-for="(spanCell, spanTdIndex) in spanRow.cells">
                  <!-- #endif -->
                  <!-- #ifdef VUE3 -->
                  <template v-for="(spanCell, spanTdIndex) in spanRow.cells" :key="spanCell.colKey">
                    <!-- #endif -->
                    <view
                      v-if="!spanCell.skipped"
                      :class="[
                        classPrefix + '__td',
                        spanCell.className,
                        spanCell.isLastRow ? classPrefix + '__td-last-row' : '',
                        spanCell.isFirstCol ? classPrefix + '__td-first-col' : '',
                      ]"
                      :style="'' + spanCell.cellStyle"
                      @click.stop="onCellClick(spanRow.rowIndex, spanTdIndex)"
                    >
                      <view
                        :class="[
                          classPrefix + '__td-content',
                          spanCell.ellipsis ? classPrefix + '__td-content--ellipsis' : '',
                          spanCell.ellipsis ? classPrefix + '__td-content-' + spanRow.rowIndex + '-' + spanTdIndex : '',
                        ]"
                      >
                        <text
                          v-if="spanCell.ellipsis"
                          :class="classPrefix + '__td-text-' + spanRow.rowIndex + '-' + spanTdIndex"
                          >{{ spanCell.content }}</text
                        >
                        <template v-else>{{ spanCell.content }}</template>
                      </view>
                    </view>
                    <!-- #ifdef VUE3 -->
                  </template>
                  <!-- #endif -->
                  <!-- #ifdef VUE2 -->
                </template>
                <!-- #endif -->
                <!-- #ifdef VUE3 -->
              </template>
              <!-- #endif -->
              <!-- #ifdef VUE2 -->
            </template>
            <!-- #endif -->
          </template>
        </view>
      </view>

      <!-- 加载中 -->
      <view v-if="loading" :class="classPrefix + '__loading--full'">
        <slot name="loading">
          <t-loading
            :delay="(loadingProps && loadingProps.delay) || 0"
            :duration="(loadingProps && loadingProps.duration) || 800"
            :fullscreen="!!(loadingProps && loadingProps.fullscreen)"
            :indicator="loadingProps && loadingProps.indicator !== undefined ? loadingProps.indicator : true"
            :inherit-color="!!(loadingProps && loadingProps.inheritColor)"
            :layout="(loadingProps && loadingProps.layout) || 'horizontal'"
            :loading="loadingProps && loadingProps.loading !== undefined ? loadingProps.loading : true"
            :pause="!!(loadingProps && loadingProps.pause)"
            :progress="loadingProps && loadingProps.progress"
            :reverse="!!(loadingProps && loadingProps.reverse)"
            :size="(loadingProps && loadingProps.size) || '20px'"
            :text="(loadingProps && loadingProps.text) || ''"
            :theme="(loadingProps && loadingProps.theme) || 'circular'"
          />
        </slot>
      </view>
    </scroll-view>

    <!-- 表尾总结行 -->
    <view v-if="footerSummary" :class="classPrefix + '__bottom-content'">
      {{ footerSummary }}
    </view>
    <slot name="footer-summary" />

    <!-- 超出省略内容的预览弹窗 -->
    <t-popup
      v-if="hasEllipsis"
      :t-class="classPrefix + '__popup--' + popupProps.placement"
      :visible="popupVisible"
      :placement="popupProps.placement"
      :show-overlay="popupProps.showOverlay"
      :close-on-overlay-click="popupProps.closeOnOverlayClick"
      :close-btn="popupProps.closeBtn"
      :t-class-close="
        popupProps.closeBtn
          ? classPrefix + '__popup-close ' + classPrefix + '__popup-close--' + popupProps.placement
          : ''
      "
      :using-custom-navbar="popupProps.usingCustomNavbar"
      @visible-change="onPopupVisibleChange"
    >
      <view :class="[classPrefix + '__popup-inner', classPrefix + '__popup-inner--' + popupProps.placement]">
        <view :class="classPrefix + '__popup-title'">{{ popupProps.title }}</view>
        <view
          :class="[
            classPrefix + '__popup-content',
            classPrefix + '__popup-content--' + popupProps.placement,
            { [classPrefix + '__popup-content--with-close']: popupProps.closeBtn },
          ]"
        >
          <view :class="classPrefix + '__popup-content-inner'">{{ popupProps.content }}</view>
        </view>
      </view>
    </t-popup>
  </view>
</template>
<script>
import { prefix } from '../common/config';
import { uniComponent } from '../common/src/index';
import tools from '../common/utils.wxs';
import TLoading from '../loading/loading.vue';
import TPopup from '../popup/popup.vue';

import props from './base-table-props';
import {
  get as getVal,
  formatCSSUnit,
  getCellKey,
  getSkipSpansMap,
  handleCellSpan,
  resolveEllipsis,
  hasEllipsisColumn,
  isTextEllipsis,
} from './utils';

const name = `${prefix}-table`;

export default {
  components: {
    TLoading,
    TPopup,
  },
  emits: ['row-click', 'cell-click', 'scroll', 'scroll-to-bottom'],
  ...uniComponent({
    name,
    options: {
      styleIsolation: 'shared',
    },
    externalClasses: [`${prefix}-class`],
    props: {
      ...props,
    },
    data() {
      return {
        prefix,
        classPrefix: name,
        tools,
        renderData: [],
        isEmpty: false,
        hasFixedColumn: false,
        hasSpan: false,
        tbodyStyles: '',
        scrollableToLeft: false,
        scrollableToRight: false,
        fixedLeftOffsets: [],
        fixedRightOffsets: [],
        lastFixedLeftIndex: -1,
        firstFixedRightIndex: -1,
        fixedTopRows: 0,
        fixedBottomRows: 0,
        // 超出省略（ellipsis / ellipsisTitle）
        hasEllipsis: false,
        titleEllipsisFlags: [],
        popupProps: { placement: 'center' },
        popupVisible: false,
      };
    },
    computed: {
      contentClasses() {
        const classes = [`${this.classPrefix}__content`];
        if (this.scrollableToLeft) classes.push(`${this.classPrefix}__content--scrollable-to-left`);
        if (this.scrollableToRight) classes.push(`${this.classPrefix}__content--scrollable-to-right`);
        return classes.join(' ');
      },
      tableContentStylesStr() {
        const styles = [];
        if (this.height) styles.push(`height: ${formatCSSUnit(this.height)}`);
        if (this.maxHeight) styles.push(`max-height: ${formatCSSUnit(this.maxHeight)}`);
        return styles.join('; ');
      },
      tableElementStylesStr() {
        // 优先使用用户指定的 tableContentWidth
        if (this.tableContentWidth) {
          return `width: ${formatCSSUnit(this.tableContentWidth)}`;
        }
        // 有固定列时，自动根据列宽之和计算 tableContentWidth
        if (this.hasFixedColumn && this.columns && this.columns.length > 0) {
          const totalWidth = this.columns.reduce((sum, col) => sum + parseFloat(String(col.width || 80)), 0);
          return `width: ${totalWidth}px`;
        }
        return '';
      },
    },
    watch: {
      columns: {
        handler() {
          this.updateRenderData();
        },
        deep: true,
        immediate: true,
      },
      data: {
        handler() {
          this.updateRenderData();
        },
        deep: true,
        immediate: true,
      },
      cellEmptyContent() {
        this.updateRenderData();
      },
      rowKey() {
        this.updateRenderData();
      },
      rowspanAndColspan() {
        this.updateRenderData();
      },
      fixedRows: {
        handler() {
          this.updateRenderData();
        },
        deep: true,
      },
    },
    methods: {
      getColStyle(col, colIndex) {
        if (!col) return '';
        const defaultColWidth = this.tableLayout === 'fixed' ? '80px' : undefined;
        const width = formatCSSUnit(col.width || defaultColWidth);
        const minWidth =
          !formatCSSUnit(col.width || defaultColWidth) && !col.minWidth && this.tableLayout === 'fixed'
            ? '80px'
            : formatCSSUnit(col.minWidth);
        const styles = [];
        // 当列设置了固定宽度时，使用 flex: 0 0 auto 防止被 flex 压缩，支持横向滚动
        if (col.width) {
          styles.push('flex: 0 0 auto');
        }
        if (width) styles.push(`width: ${width}`);
        if (minWidth) styles.push(`min-width: ${minWidth}`);
        // 固定列定位
        if (col.fixed === 'left' && this.fixedLeftOffsets[colIndex] !== undefined) {
          styles.push(`left: ${this.fixedLeftOffsets[colIndex]}px`);
        } else if (col.fixed === 'right' && this.fixedRightOffsets[colIndex] !== undefined) {
          styles.push(`right: ${this.fixedRightOffsets[colIndex]}px`);
        }
        return styles.join('; ');
      },

      getCustomClassName(className = '') {
        const calcClassName = (name) => {
          if (typeof name === 'function') {
            return name() || '';
          }
          return name;
        };

        if (Array.isArray(className)) {
          return className.map(calcClassName);
        }
        return [calcClassName(className)];
      },

      getThClassName(col, colIndex) {
        const classes = [];
        if (col.colKey) classes.push(`${name}__th-${col.colKey}`);
        if (col.align && col.align !== 'left') classes.push(`${prefix}-align-${col.align}`);
        if (col.fixed === 'left') classes.push(`${name}__cell--fixed-left`);
        if (col.fixed === 'right') classes.push(`${name}__cell--fixed-right`);
        if (col.className) classes.push(...this.getCustomClassName(col.className));
        if (colIndex === this.lastFixedLeftIndex) classes.push(`${name}__cell--fixed-left-last`);
        if (colIndex === this.firstFixedRightIndex) classes.push(`${name}__cell--fixed-right-first`);
        return classes.join(' ');
      },

      updateRenderData() {
        const { columns, data, cellEmptyContent, rowKey, rowspanAndColspan, fixedRows } = this;

        // 开启后才渲染预览弹窗，并为单元格/表头附加超出省略测量用的类名
        const hasEllipsis = hasEllipsisColumn(columns || []);
        this.hasEllipsis = hasEllipsis;

        // 表头省略标记：ellipsisTitle 优先级高于 ellipsis
        this.titleEllipsisFlags = (columns || []).map(
          (col, colIndex) =>
            resolveEllipsis(col.ellipsisTitle !== undefined ? col.ellipsisTitle : col.ellipsis, { col, colIndex })
              .enabled,
        );

        // 解析 fixedRows
        const fixedTopRows = (fixedRows && fixedRows[0]) || 0;
        const fixedBottomRows = (fixedRows && fixedRows[1]) || 0;
        this.fixedTopRows = fixedTopRows;
        this.fixedBottomRows = fixedBottomRows;

        // 是否有固定表头
        const hasFixedHeader = !!(this.showHeader && (this.maxHeight || this.height));

        const dataLen = (data || []).length;

        // 检测是否有固定列
        const hasFixedColumn = (columns || []).some((col) => !!col.fixed);
        this.hasFixedColumn = hasFixedColumn;

        // 计算固定列偏移量
        if (hasFixedColumn) {
          const fixedLeftOffsets = [];
          const fixedRightOffsets = [];
          let leftOffset = 0;
          for (let i = 0; i < (columns || []).length; i += 1) {
            fixedLeftOffsets[i] = leftOffset;
            const col = columns[i];
            if (col.fixed === 'left') {
              leftOffset += parseFloat(String(col.width || 80));
            }
          }
          let rightOffset = 0;
          for (let i = (columns || []).length - 1; i >= 0; i -= 1) {
            fixedRightOffsets[i] = rightOffset;
            const col = columns[i];
            if (col.fixed === 'right') {
              rightOffset += parseFloat(String(col.width || 80));
            }
          }
          this.fixedLeftOffsets = fixedLeftOffsets;
          this.fixedRightOffsets = fixedRightOffsets;

          // 找到最后一个左固定列和第一个右固定列的索引
          let lastLeft = -1;
          let firstRight = -1;
          (columns || []).forEach((col, index) => {
            if (col.fixed === 'left') lastLeft = index;
            if (col.fixed === 'right' && firstRight === -1) firstRight = index;
          });
          this.lastFixedLeftIndex = lastLeft;
          this.firstFixedRightIndex = firstRight;

          // 初始状态：可向右滚动
          this.scrollableToRight = true;
          this.scrollableToLeft = false;
        }

        // 计算合并单元格
        const hasSpan = !!rowspanAndColspan && !!data?.length && !!columns?.length;
        const skipSpansMap = getSkipSpansMap(data, columns, rowKey, rowspanAndColspan);
        this.hasSpan = hasSpan;

        // 合并场景 grid 列模板，列宽与表头 flex 对齐：有 width 用固定值，其余用 1fr
        let tbodyStyles = '';
        if (hasSpan) {
          const templateColumns = (columns || [])
            .map((col) => {
              const width = formatCSSUnit(col.width);
              return width ? `${width}` : 'minmax(0, 1fr)';
            })
            .join(' ');
          tbodyStyles = `grid-template-columns: ${templateColumns};`;
        }
        this.tbodyStyles = tbodyStyles;

        // 构建渲染数据
        const renderData = (data || []).map((row, rowIndex) => {
          const cells = (columns || []).map((col, colIndex) => {
            const cellKey = getCellKey(row, rowKey, col.colKey, rowIndex, colIndex);
            const { rowspan, colspan, skipped } = handleCellSpan(cellKey, skipSpansMap);

            const tdClasses = [];
            if (col.align && col.align !== 'left') tdClasses.push(`${prefix}-align-${col.align}`);
            if (col.fixed === 'left') tdClasses.push(`${name}__cell--fixed-left`);
            if (col.fixed === 'right') tdClasses.push(`${name}__cell--fixed-right`);
            if (colIndex === this.lastFixedLeftIndex) tdClasses.push(`${name}__cell--fixed-left-last`);
            if (colIndex === this.firstFixedRightIndex) tdClasses.push(`${name}__cell--fixed-right-first`);

            let cellContent = '';
            if (col.colKey === 'serial-number') {
              cellContent = String(rowIndex + 1);
            } else if (typeof col.cell === 'function') {
              cellContent = col.cell({ row, col, rowIndex, colIndex });
            } else {
              const val = getVal(row, col.colKey || '');
              if (val !== undefined && val !== null && val !== '') {
                cellContent = String(val);
              } else if (cellEmptyContent) {
                cellContent = cellEmptyContent;
              }
            }

            // 合并场景用 grid 定位实现跨行跨列
            const cellStyle = hasSpan
              ? `grid-column: ${colIndex + 1} / span ${colspan || 1}; grid-row: ${rowIndex + 1} / span ${rowspan || 1}`
              : this.getColStyle(col, colIndex);

            const cellEllipsis = resolveEllipsis(col.ellipsis, { row, col, rowIndex, colIndex });

            return {
              colKey: col.colKey || String(colIndex),
              content: cellContent,
              className: tdClasses.join(' '),
              cellStyle,
              skipped: skipped || false,
              rowspan: rowspan || 0,
              colspan: colspan || 0,
              isLastRow: !!(rowspan && rowIndex + rowspan === data.length),
              isFirstCol: !!(rowspanAndColspan && colIndex === 0),
              ellipsis: !!cellEllipsis.enabled,
            };
          });

          // 固定行类名和样式
          const rowClasses = [];
          let rowStyle = '';
          // 固定行的 z-index 需要高于固定列的 z-index（右侧固定列 z-index 为 31），否则横向滚动时固定列内容会覆盖固定行
          const fixedRowZIndex = hasFixedColumn ? 32 : 2;
          if (fixedTopRows > 0 && rowIndex < fixedTopRows) {
            rowClasses.push(`${name}__row--fixed-top`);
            // top/bottom 值将在 nextTick 中通过实际 DOM 测量来设置
            rowStyle = `position: sticky; top: 0; z-index: ${fixedRowZIndex};`;
          }
          if (fixedBottomRows > 0 && rowIndex >= dataLen - fixedBottomRows) {
            rowClasses.push(`${name}__row--fixed-bottom`);
            if (rowIndex === dataLen - fixedBottomRows) {
              rowClasses.push(`${name}__row--fixed-bottom-first`);
            }
            rowStyle = `position: sticky; bottom: 0; z-index: ${fixedRowZIndex};`;
          }
          // 冻结表尾行时，最后一行非冻结行去除下边框
          if (fixedBottomRows > 0 && rowIndex === dataLen - fixedBottomRows - 1) {
            rowClasses.push(`${name}__row--without-border-bottom`);
          }

          return {
            rowIndex,
            rowId: getVal(row, rowKey || 'id'),
            cells,
            row,
            rowClass: rowClasses.join(' '),
            rowStyle,
          };
        });

        this.renderData = renderData;
        this.isEmpty = !data || data.length === 0;

        // 动态测量行高，修正固定行的 top/bottom 值
        if (fixedTopRows > 0 || fixedBottomRows > 0) {
          this.$nextTick(() => {
            this.measureAndFixStickyPositions(hasFixedHeader, fixedTopRows, fixedBottomRows, dataLen);
          });
        }
      },

      measureAndFixStickyPositions(hasFixedHeader, fixedTopRows, fixedBottomRows, dataLen) {
        const query = uni.createSelectorQuery().in(this);
        // 查询表头高度
        const headerSelector = `.${name}__header`;
        // 查询所有数据行
        const rowSelector = `.${name}__tr`;

        query.select(headerSelector).boundingClientRect();
        query.selectAll(rowSelector).boundingClientRect();
        query.exec((res) => {
          if (!res) return;
          const headerRect = res[0];
          const rowRects = res[1];
          if (!rowRects || rowRects.length === 0) return;

          const headerHeight = hasFixedHeader && headerRect ? headerRect.height : 0;

          const fixedRowZIndex = this.hasFixedColumn ? 32 : 2;

          // 计算固定顶部行的 top 值
          let topOffset = headerHeight;
          for (let i = 0; i < fixedTopRows && i < rowRects.length; i += 1) {
            const rd = this.renderData[i];
            if (rd) {
              rd.rowStyle = `position: sticky; top: ${topOffset}px; z-index: ${fixedRowZIndex};`;
              topOffset += rowRects[i].height;
            }
          }

          // 计算固定底部行的 bottom 值
          let bottomOffset = 0;
          for (let i = dataLen - 1; i >= dataLen - fixedBottomRows && i >= 0; i -= 1) {
            const rd = this.renderData[i];
            if (rd && i < rowRects.length) {
              rd.rowStyle = `position: sticky; bottom: ${bottomOffset}px; z-index: ${fixedRowZIndex};`;
              bottomOffset += rowRects[i].height;
            }
          }

          // 触发视图更新
          this.renderData = [...this.renderData];
        });
      },

      onRowClick(rowIndex) {
        const { data } = this;
        if (data && data[rowIndex]) {
          this.$emit('row-click', {
            row: data[rowIndex],
            index: rowIndex,
          });
        }
      },

      onCellClick(rowIndex, colIndex) {
        const { data, columns } = this;
        const cell = this.renderData?.[rowIndex]?.cells?.[colIndex];
        const col = columns && columns[colIndex];
        if (cell && col) {
          const resolved = resolveEllipsis(col.ellipsis, { row: data[rowIndex], col, rowIndex, colIndex });
          if (resolved.enabled) {
            this.showEllipsisPopup('td', rowIndex, colIndex, resolved.content || cell.content, resolved.props);
          }
        }
        if (data && data[rowIndex] && columns && columns[colIndex]) {
          this.$emit('cell-click', {
            row: data[rowIndex],
            col: columns[colIndex],
            rowIndex,
            colIndex,
          });
        }
        // 合并场景无 __tr 行容器，click 不冒泡到 onRowClick，需手动补触发
        if (this.hasSpan && data && data[rowIndex]) {
          this.$emit('row-click', {
            row: data[rowIndex],
            index: rowIndex,
          });
        }
      },

      /** 展示超出省略内容的预览弹窗（仅当内容实际溢出时才弹出） */
      showEllipsisPopup(type, rowIndex, colIndex, content, popupProps) {
        if (!content) return;

        const { classPrefix } = this;
        const suffix = type === 'th' ? `${colIndex}` : `${rowIndex}-${colIndex}`;

        const query = uni.createSelectorQuery().in(this);
        query.select(`.${classPrefix}__${type}-content-${suffix}`).boundingClientRect();
        query.select(`.${classPrefix}__${type}-text-${suffix}`).boundingClientRect();
        query.exec((res) => {
          const [contentRect, textRect] = res || [];
          // 内容实际宽度大于可视宽度才视为溢出（对齐桌面端 scrollWidth > clientWidth）
          if (!isTextEllipsis(contentRect, textRect)) return;

          this.popupProps = {
            placement: popupProps.placement || 'bottom',
            showOverlay: popupProps.showOverlay !== false,
            closeOnOverlayClick: popupProps.closeOnOverlayClick !== false,
            closeBtn: popupProps.closeBtn !== false,
            usingCustomNavbar: !!popupProps.usingCustomNavbar,
            title: popupProps.title || '',
            content,
          };
          this.popupVisible = true;
        });
      },

      /** 点击表头：表头内容超出省略时，弹出浮层预览完整标题 */
      onTitleClick(colIndex) {
        const { columns } = this;
        const col = columns && columns[colIndex];
        if (!col) return;

        const resolved = resolveEllipsis(col.ellipsisTitle !== undefined ? col.ellipsisTitle : col.ellipsis, {
          col,
          colIndex,
        });
        if (!resolved.enabled) return;

        this.showEllipsisPopup('th', 0, colIndex, resolved.content || col.title || '', resolved.props);
      },

      onPopupVisibleChange(e) {
        const { visible } = e || {};
        if (!!visible !== this.popupVisible) {
          this.popupVisible = !!visible;
        }
      },

      onScroll(e) {
        this.$emit('scroll', { e });

        // 更新固定列滚动阴影状态
        if (this.hasFixedColumn) {
          const detail = e.detail || e.target || {};
          const scrollLeft = detail.scrollLeft || 0;
          const scrollWidth = detail.scrollWidth || 0;
          if (scrollWidth <= 0) return;

          uni
            .createSelectorQuery()
            .in(this)
            .select(`.${this.classPrefix}__content`)
            .boundingClientRect()
            .exec((res) => {
              const rect = res && res[0];
              if (rect && rect.width > 0) {
                this.scrollableToLeft = scrollLeft > 1;
                this.scrollableToRight = scrollWidth - scrollLeft - rect.width > 1;
              }
            });
        }
      },
    },
  }),
};
</script>
<style scoped src="./table.css"></style>
