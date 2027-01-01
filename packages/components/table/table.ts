import { SuperComponent, wxComponent } from '../common/src/index';
import config from '../common/config';
import usingConfig from '../mixins/using-config';
import baseProps from './base-table-props';
import primaryProps from './primary-table-props';
import type { BaseTableCol, PrimaryTableCol, TableRowData, SortInfo, TableSort } from './type';
import {
  formatCSSUnit,
  get,
  getColumnClassName,
  getCellKey,
  getSkipSpansMap,
  handleCellSpan,
  hasEllipsisColumn,
  isFirstColumnInSpan,
  isLastRowInSpan,
  isTextEllipsis,
  resolveEllipsis,
} from './utils';

const { prefix } = config;
const componentName = 'table';

@wxComponent()
export default class Table extends SuperComponent {
  behaviors = [usingConfig({ componentName })];

  externalClasses = [`${prefix}-class`, `${prefix}-class-header`, `${prefix}-class-footer`];

  options = {
    multipleSlots: true,
  };

  properties = { ...baseProps, ...primaryProps };

  data = {
    prefix,
    classPrefix: `${prefix}-${componentName}`,
    tableClasses: '',
    tableContentStyles: '',
    tableElementStyles: '',
    theadClasses: '',
    tbodyClasses: '',
    renderData: [] as any[],
    isEmpty: false,
    colStyles: [] as string[],
    thClassNames: [] as string[],
    tdClassNames: [] as string[][],
    hasFixedColumn: false,
    hasSpan: false,
    tbodyStyles: '',
    scrollableToLeft: false,
    scrollableToRight: false,
    contentClasses: '',
    // 超出省略（ellipsis / ellipsisTitle）
    hasEllipsis: false,
    titleClassNames: [] as string[],
    titleEllipsisFlags: [] as boolean[],
    popupProps: { placement: 'center' } as Record<string, any>,
    popupVisible: false,
    // 拖拽相关状态
    isRowDraggable: false,
    isColDraggable: false,
    dragRowEnabled: false,
    dragColEnabled: false,
    // 拖拽中的状态
    dragState: null as any, // { type: 'row'|'col', startIndex, currentIndex }
    draggingColIndex: -1,
    colDragTransform: '',
    // 排序相关状态
    sortMap: {} as Record<string, SortInfo & { index: number }>,
  };

  observers = {
    'bordered, stripe, verticalAlign, loading, rowspanAndColspan, tableLayout, height, maxHeight, tableContentWidth, showHeader, columns, data, cellEmptyContent, rowKey, fixedRows, dragSort, sort'(
      this: any,
    ) {
      this.updateTable();
    },
  };

  lifetimes = {
    attached(this: any) {
      this.updateTable();
    },
  };

  methods = {
    updateTable(this: any) {
      const {
        bordered,
        stripe,
        verticalAlign,
        loading,
        rowspanAndColspan,
        tableLayout,
        height,
        maxHeight,
        tableContentWidth,
        showHeader,
        columns,
        data,
        cellEmptyContent,
        rowKey,
        fixedRows,
        dragSort,
      } = this.properties;
      const { classPrefix } = this.data;

      // 开启后才渲染预览弹窗，并为单元格/表头附加超出省略测量用的类名
      const hasEllipsis = hasEllipsisColumn((columns || []) as BaseTableCol[]);

      // 拖拽模式判断
      const isRowDraggable = ['row', 'row-handler', 'row-handler-col'].includes(dragSort);
      const isColDraggable = ['col', 'row-handler-col'].includes(dragSort);

      // 排序相关
      const {sort} = this.properties;
      const {defaultSort} = this.properties;
      // 受控模式从 properties.sort 计算 sortMap，非受控模式使用内部 data.sortMap（初始值从 defaultSort 计算）
      let sortMap: Record<string, SortInfo & { index: number }>;
      if (sort) {
        const sortArray: SortInfo[] = Array.isArray(sort) ? sort : [sort];
        sortMap = sortArray.reduce((prev, cur, index) => {
          prev[cur.sortBy] = { index, ...cur };
          return prev;
        }, {});
      } else if (this._innerSortChanged) {
        sortMap = this.data.sortMap || {};
      } else {
        // 初始状态：从 defaultSort 计算
        const sortArray: SortInfo[] = this.normalizeSort(defaultSort);
        sortMap = sortArray.reduce((prev, cur, index) => {
          prev[cur.sortBy] = { index, ...cur };
          return prev;
        }, {});
      }
      // 解析 fixedRows
      const fixedTopRows = (fixedRows && (fixedRows as number[])[0]) || 0;
      const fixedBottomRows = (fixedRows && (fixedRows as number[])[1]) || 0;

      // 是否有固定表头
      const hasFixedHeader = !!(showHeader && (maxHeight || height));

      // 检测是否有固定列
      const hasFixedColumn = (columns || []).some((col: BaseTableCol) => !!col.fixed);

      // 表格基础类名
      const tableClasses = [
        classPrefix,
        `${prefix}-vertical-align-${verticalAlign || 'middle'}`,
        bordered ? `${classPrefix}--bordered` : '',
        stripe ? `${classPrefix}--striped` : '',
        stripe && (maxHeight || height) ? `${classPrefix}--header-fixed` : '',
        loading ? `${classPrefix}--loading` : '',
        rowspanAndColspan ? `${classPrefix}--rowspan-colspan` : '',
        hasFixedColumn ? `${classPrefix}--column-fixed` : '',
        isRowDraggable ? `${classPrefix}--row-draggable` : '',
        isColDraggable ? `${classPrefix}--col-draggable` : '',
      ]
        .filter(Boolean)
        .join(' ');

      // 表格内容区域样式
      const contentStyles: string[] = [];
      if (height) contentStyles.push(`height: ${formatCSSUnit(height)}`);
      if (maxHeight) contentStyles.push(`max-height: ${formatCSSUnit(maxHeight)}`);
      const tableContentStyles = contentStyles.join('; ');

      // 表格元素样式
      let tableElementStyles = tableContentWidth ? `width: ${formatCSSUnit(tableContentWidth)}` : '';
      // 有固定列时，自动根据列宽之和计算 tableContentWidth
      if (!tableElementStyles && hasFixedColumn && columns && columns.length > 0) {
        const totalWidth = (columns as BaseTableCol[]).reduce(
          (sum: number, col: BaseTableCol) => sum + parseFloat(String(col.width || 80)),
          0,
        );
        tableElementStyles = `width: ${totalWidth}px`;
      }

      // 表头类名
      const theadClasses = [`${classPrefix}__header`, maxHeight || height ? `${classPrefix}__header--fixed` : '']
        .filter(Boolean)
        .join(' ');

      const tbodyClasses = `${classPrefix}__body`;

      // 表格布局类名
      const layoutClass = `${classPrefix}--layout-${tableLayout || 'fixed'}`;

      // 计算固定列偏移量
      const fixedLeftOffsets: number[] = [];
      const fixedRightOffsets: number[] = [];
      if (hasFixedColumn) {
        // 计算左侧固定列的 left 偏移
        let leftOffset = 0;
        for (let i = 0; i < (columns || []).length; i += 1) {
          fixedLeftOffsets[i] = leftOffset;
          const col = columns[i];
          if (col.fixed === 'left') {
            const w = parseFloat(String(col.width || 80));
            leftOffset += w;
          }
        }
        // 计算右侧固定列的 right 偏移
        let rightOffset = 0;
        for (let i = (columns || []).length - 1; i >= 0; i -= 1) {
          fixedRightOffsets[i] = rightOffset;
          const col = columns[i];
          if (col.fixed === 'right') {
            const w = parseFloat(String(col.width || 80));
            rightOffset += w;
          }
        }
      }

      // 找到最后一个左固定列和第一个右固定列的索引
      let lastFixedLeftIndex = -1;
      let firstFixedRightIndex = -1;
      (columns || []).forEach((col: BaseTableCol, index: number) => {
        if (col.fixed === 'left') lastFixedLeftIndex = index;
        if (col.fixed === 'right' && firstFixedRightIndex === -1) firstFixedRightIndex = index;
      });

      // 列样式
      const defaultColWidth = tableLayout === 'fixed' ? '80px' : undefined;
      const colStyles = (columns || []).map((col: BaseTableCol, colIndex: number) => {
        const width = formatCSSUnit(col.width || defaultColWidth);
        const minWidth =
          !formatCSSUnit(col.width || defaultColWidth) && !col.minWidth && tableLayout === 'fixed'
            ? '80px'
            : formatCSSUnit(col.minWidth);
        const styles: string[] = [];
        // 当列设置了固定宽度时，使用 flex: 0 0 auto 防止被 flex 压缩，支持横向滚动
        if (col.width) {
          styles.push('flex: 0 0 auto');
        }
        if (width) styles.push(`width: ${width}`);
        if (minWidth) styles.push(`min-width: ${minWidth}`);
        // 固定列定位
        if (col.fixed === 'left') {
          styles.push(`left: ${fixedLeftOffsets[colIndex]}px`);
        } else if (col.fixed === 'right') {
          styles.push(`right: ${fixedRightOffsets[colIndex]}px`);
        }
        return styles.join('; ');
      });

      // 表头类名
      const {showSortColumnBgColor} = this.properties;
      const thClassNames = (columns || []).map((col: BaseTableCol, colIndex: number) => {
        const classes: string[] = [];
        if (col.colKey) classes.push(`${classPrefix}__th-${col.colKey}`);
        if (col.align && col.align !== 'left') classes.push(`${prefix}-align-${col.align}`);
        if (col.fixed === 'left') classes.push(`${classPrefix}__cell--fixed-left`);
        if (col.fixed === 'right') classes.push(`${classPrefix}__cell--fixed-right`);
        if (colIndex === lastFixedLeftIndex) classes.push(`${classPrefix}__cell--fixed-left-last`);
        if (colIndex === firstFixedRightIndex) classes.push(`${classPrefix}__cell--fixed-right-first`);
        // 排序列背景色
        if (showSortColumnBgColor && (col as PrimaryTableCol).sorter && sortMap[col.colKey]) {
          classes.push(`${classPrefix}__sort-column`);
        }
        classes.push(getColumnClassName(col, { col, colIndex, type: 'th' }));
        return classes.filter(Boolean).join(' ');
      });

      // 表头内容类名与省略标记：ellipsisTitle 优先级高于 ellipsis
      const titleEllipsisList = (columns || []).map((col: BaseTableCol, colIndex: number) =>
        resolveEllipsis(col.ellipsisTitle !== undefined ? col.ellipsisTitle : col.ellipsis, { col, colIndex }),
      );
      const titleClassNames = titleEllipsisList.map((item: any, colIndex: number) => {
        const classes: string[] = [`${classPrefix}__th-content`];
        if (item.enabled) {
          classes.push(`${classPrefix}__th-content--ellipsis`, `${classPrefix}__th-content-${colIndex}`);
        }
        return classes.filter(Boolean).join(' ');
      });
      const titleEllipsisFlags = titleEllipsisList.map((item: any) => !!item.enabled);

      // 计算合并单元格
      const hasSpan = !!rowspanAndColspan && !!data?.length && !!columns?.length;
      const skipSpansMap = getSkipSpansMap(data, columns, rowKey, rowspanAndColspan as Function);

      // 构建渲染数据
      const renderData = (data || []).map((row: TableRowData, rowIndex: number) => {
        const cells = (columns || []).map((col: BaseTableCol, colIndex: number) => {
          const cellKey = getCellKey(row, rowKey, col.colKey, rowIndex, colIndex);
          const { rowspan, colspan, skipped } = handleCellSpan(cellKey, skipSpansMap);

          const isLastRow = isLastRowInSpan(rowIndex, rowspan, data.length);
          const isFirstCol = !!(rowspanAndColspan && isFirstColumnInSpan(colIndex));

          // 单元格完整类名（含列样式、固定列、合并单元格边框处理），供 template 直接使用
          const tdClasses: string[] = [`${classPrefix}__td`, `${classPrefix}__td-${colIndex}`];
          if (col.align && col.align !== 'left') tdClasses.push(`${prefix}-align-${col.align}`);
          if (col.fixed === 'left') tdClasses.push(`${classPrefix}__cell--fixed-left`);
          if (col.fixed === 'right') tdClasses.push(`${classPrefix}__cell--fixed-right`);
          if (colIndex === lastFixedLeftIndex) tdClasses.push(`${classPrefix}__cell--fixed-left-last`);
          if (colIndex === firstFixedRightIndex) tdClasses.push(`${classPrefix}__cell--fixed-right-first`);
          if (isLastRow) tdClasses.push(`${classPrefix}__td-last-row`);
          if (isFirstCol) tdClasses.push(`${classPrefix}__td-first-col`);
          // 排序列背景色
          if (showSortColumnBgColor && (col as PrimaryTableCol).sorter && sortMap[col.colKey]) {
            tdClasses.push(`${classPrefix}__sort-column`);
          }
          tdClasses.push(getColumnClassName(col, { row, col, rowIndex, colIndex, type: 'td' }));

          let cellContent = '';
          if (col.colKey === 'serial-number') {
            cellContent = String(rowIndex + 1);
          } else if (typeof col.cell === 'function') {
            cellContent = col.cell({ row, col, rowIndex, colIndex });
          } else {
            const val = get(row, col.colKey || '');
            if (val !== undefined && val !== null && val !== '') {
              cellContent = String(val);
            } else if (cellEmptyContent) {
              cellContent = cellEmptyContent as string;
            }
          }

          const cellEllipsis = resolveEllipsis(col.ellipsis, { row, col, rowIndex, colIndex });

          // 合并场景用 grid 定位实现跨行跨列，非合并场景沿用列宽样式
          const cellStyle = hasSpan
            ? `grid-column: ${colIndex + 1} / span ${colspan || 1}; grid-row: ${rowIndex + 1} / span ${rowspan || 1}`
            : colStyles[colIndex];

          const contentClasses: string[] = [`${classPrefix}__td-content`];
          if (cellEllipsis.enabled) {
            contentClasses.push(
              `${classPrefix}__td-content--ellipsis`,
              `${classPrefix}__td-content-${rowIndex}-${colIndex}`,
            );
          }

          return {
            colKey: col.colKey || String(colIndex),
            colIndex,
            content: cellContent,
            tdClass: tdClasses.filter(Boolean).join(' '),
            cellStyle,
            skipped: skipped || false,
            contentClass: contentClasses.filter(Boolean).join(' '),
            ellipsis: !!cellEllipsis.enabled,
          };
        });

        return {
          rowIndex,
          rowId: get(row, rowKey || 'id'),
          cells,
          row,
          draggingClass: '',
          dragTransform: '',
          rowClass: (() => {
            const classes: string[] = [];
            const dataLen = data.length;
            if (fixedTopRows > 0 && rowIndex < fixedTopRows) {
              classes.push(`${classPrefix}__row--fixed-top`);
            }
            if (fixedBottomRows > 0 && rowIndex >= dataLen - fixedBottomRows) {
              classes.push(`${classPrefix}__row--fixed-bottom`);
              if (rowIndex === dataLen - fixedBottomRows) {
                classes.push(`${classPrefix}__row--fixed-bottom-first`);
              }
            }
            if (fixedBottomRows > 0 && rowIndex === dataLen - fixedBottomRows - 1) {
              classes.push(`${classPrefix}__row--without-border-bottom`);
            }
            return classes.join(' ');
          })(),
          rowStyle: (() => {
            const dataLen = data.length;
            // 固定行的 z-index 需要高于固定列的 z-index（右侧固定列 z-index 为 31），否则横向滚动时固定列内容会覆盖固定行
            const fixedRowZIndex = this.data.hasFixedColumn ? 32 : 2;
            if (fixedTopRows > 0 && rowIndex < fixedTopRows) {
              // top/bottom 值将在 afterSetData 中通过实际 DOM 测量来设置
              return `position: sticky; top: 0px; z-index: ${fixedRowZIndex};`;
            }
            if (fixedBottomRows > 0 && rowIndex >= dataLen - fixedBottomRows) {
              return `position: sticky; bottom: 0px; z-index: ${fixedRowZIndex};`;
            }
            return '';
          })(),
        };
      });

      const isEmpty = !data || data.length === 0;

      // 合并场景 grid 列模板（display: grid 由 --rowspan-colspan 类提供）：
      // 列宽需与表头 flex 保持一致，有 width 用固定值，其余用 1fr 等分
      let tbodyStyles = '';
      if (hasSpan) {
        const templateColumns = (columns || [])
          .map((col: BaseTableCol) => {
            const width = formatCSSUnit(col.width);
            return width ? `${width}` : 'minmax(0, 1fr)';
          })
          .join(' ');
        tbodyStyles = `grid-template-columns: ${templateColumns};`;
      }

      // 内容区域类名（滚动阴影）
      const contentClasses = [
        `${classPrefix}__content`,
        hasFixedColumn ? `${classPrefix}__content--scrollable-to-right` : '',
      ]
        .filter(Boolean)
        .join(' ');

      this.setData(
        {
          tableClasses,
          tableContentStyles,
          tableElementStyles,
          theadClasses,
          tbodyClasses,
          layoutClass,
          renderData,
          isEmpty,
          colStyles,
          thClassNames,
          columnsLength: (columns || []).length,
          hasFixedColumn,
          hasSpan,
          tbodyStyles,
          contentClasses,
          hasEllipsis,
          titleClassNames,
          titleEllipsisFlags,
          isRowDraggable,
          isColDraggable,
          dragRowEnabled: isRowDraggable,
          dragColEnabled: isColDraggable,
          sortMap,
        },
        () => {
          // 动态测量行高，修正固定行的 top/bottom 值
          if (fixedTopRows > 0 || fixedBottomRows > 0) {
            this.measureAndFixStickyPositions(hasFixedHeader, fixedTopRows, fixedBottomRows, (data || []).length);
          }
          // 拖拽模式：测量实际行高/列宽，用于精确计算拖拽落点
          if (isRowDraggable || isColDraggable) {
            this.measureDragDimensions();
          }
        },
      );
    },

    // ========== 排序相关 ==========

    onSortIconClick(this: any, e: any) {
      const { colIndex, descending } = e.currentTarget.dataset;
      const { columns, multipleSort, sort, defaultSort } = this.properties;
      const col = (columns || [])[colIndex];
      if (!col || !col.sorter) return;

      const currentSort = sort || defaultSort;
      const sortArray: SortInfo[] = this.normalizeSort(currentSort);
      const { colKey } = col;

      let nextSort: TableSort;
      if (multipleSort) {
        // 多列排序
        const result = [...sortArray];
        const existIndex = result.findIndex((s) => s.sortBy === colKey);
        if (existIndex !== -1) {
          const existing = result[existIndex];
          // 再次点击相同方向则取消该列排序
          if (existing.descending === descending) {
            result.splice(existIndex, 1);
          } else {
            result[existIndex] = { sortBy: colKey, descending };
          }
        } else {
          result.push({ sortBy: colKey, descending });
        }
        nextSort = result;
      } else {
        // 单列排序
        const currentSingle = sortArray[0];
        if (currentSingle && currentSingle.sortBy === colKey && currentSingle.descending === descending) {
          // 再次点击相同方向则取消排序
          nextSort = undefined;
        } else {
          nextSort = { sortBy: colKey, descending };
        }
      }

      // 触发排序事件
      const nextSortArray: SortInfo[] = this.normalizeSort(nextSort);
      this.triggerEvent('sort-change', { sort: nextSort });
      if (nextSort) {
        this.triggerEvent('data-change', { trigger: 'sort' });
      }
      this.triggerEvent('change', { sorter: nextSort }, { trigger: 'sorter' });

      // 非受控模式下更新内部排序状态
      if (!sort) {
        this._innerSortChanged = true;
        this.setData({
          sortMap: this.buildSortMap(nextSortArray),
        });
        this.updateTable();
      }
    },

    buildSortMap(this: any, sortArray: SortInfo[]) {
      return sortArray.reduce((prev, cur, index) => {
        prev[cur.sortBy] = { index, ...cur };
        return prev;
      }, {});
    },

    normalizeSort(this: any, sort: TableSort): SortInfo[] {
      if (!sort) return [];
      return Array.isArray(sort) ? sort : [sort];
    },

    measureAndFixStickyPositions(
      this: any,
      hasFixedHeader: boolean,
      fixedTopRows: number,
      fixedBottomRows: number,
      dataLen: number,
    ) {
      const { classPrefix } = this.data;
      const query = this.createSelectorQuery();
      query.select(`.${classPrefix}__header`).boundingClientRect();
      query.selectAll(`.${classPrefix}__tr`).boundingClientRect();
      query.exec((res: any) => {
        if (!res) return;
        const headerRect = res[0];
        const rowRects = res[1];
        if (!rowRects || rowRects.length === 0) return;

        const headerHeight = hasFixedHeader && headerRect ? headerRect.height : 0;
        const updates: Record<string, string> = {};
        const fixedRowZIndex = this.data.hasFixedColumn ? 32 : 2;

        // 计算固定顶部行的 top 值
        let topOffset = headerHeight;
        for (let i = 0; i < fixedTopRows && i < rowRects.length; i += 1) {
          updates[`renderData[${i}].rowStyle`] = `position: sticky; top: ${topOffset}px; z-index: ${fixedRowZIndex};`;
          topOffset += rowRects[i].height;
        }

        // 计算固定底部行的 bottom 值
        let bottomOffset = 0;
        for (let i = dataLen - 1; i >= dataLen - fixedBottomRows && i >= 0; i -= 1) {
          if (i < rowRects.length) {
            updates[`renderData[${i}].rowStyle`] =
              `position: sticky; bottom: ${bottomOffset}px; z-index: ${fixedRowZIndex};`;
            bottomOffset += rowRects[i].height;
          }
        }

        if (Object.keys(updates).length > 0) {
          this.setData(updates);
        }
      });
    },

    measureDragDimensions(this: any) {
      const { classPrefix, isRowDraggable, isColDraggable } = this.data;
      const query = this.createSelectorQuery();
      if (isRowDraggable) {
        query.select(`.${classPrefix}__tr`).boundingClientRect();
      }
      if (isColDraggable) {
        query.selectAll(`.${classPrefix}__th`).boundingClientRect();
      }
      query.exec((res: any) => {
        if (!res) return;
        let idx = 0;
        if (isRowDraggable) {
          const rowRect = res[idx];
          if (rowRect && rowRect.height) {
            this._rowHeight = rowRect.height;
          }
          idx += 1;
        }
        if (isColDraggable) {
          const colRects = res[idx];
          if (colRects && colRects.length > 0) {
            this._colWidths = colRects.map((r: any) => r.width);
          }
        }
      });
    },

    onRowClick(this: any, e: any) {
      const { rowIndex } = e.currentTarget.dataset;
      const { data } = this.properties;
      if (data && data[rowIndex]) {
        this.triggerEvent('row-click', {
          row: data[rowIndex],
          index: rowIndex,
        });
      }
    },

    /** 展示超出省略内容的预览弹窗（仅当内容实际溢出时才弹出） */
    showEllipsisPopup(
      this: any,
      type: 'td' | 'th',
      rowIndex: number,
      colIndex: number,
      content: string,
      props: Record<string, any>,
    ) {
      if (!content) return;

      const { classPrefix } = this.data;
      const suffix = type === 'th' ? `${colIndex}` : `${rowIndex}-${colIndex}`;

      const query = this.createSelectorQuery();
      query.select(`.${classPrefix}__${type}-content-${suffix}`).boundingClientRect();
      query.select(`.${classPrefix}__${type}-text-${suffix}`).boundingClientRect();
      query.exec((res: any) => {
        const [contentRect, textRect] = res || [];
        // 内容实际宽度大于可视宽度才视为溢出（对齐桌面端 scrollWidth > clientWidth）
        if (!isTextEllipsis(contentRect, textRect)) return;

        this.setData({
          popupProps: {
            placement: props.placement || 'bottom',
            showOverlay: props.showOverlay !== false,
            closeOnOverlayClick: props.closeOnOverlayClick !== false,
            closeBtn: props.closeBtn !== false,
            usingCustomNavbar: !!props.usingCustomNavbar,
            title: props.title || '',
            content,
          },
          popupVisible: true,
        });
      });
    },

    /** 点击表头：表头内容超出省略时，弹出浮层预览完整标题 */
    onTitleClick(this: any, e: any) {
      const { colIndex } = e.currentTarget.dataset;
      const { columns } = this.properties;
      const col = columns && columns[colIndex];
      if (!col) return;

      const resolved = resolveEllipsis(col.ellipsisTitle !== undefined ? col.ellipsisTitle : col.ellipsis, {
        col,
        colIndex,
      });
      if (!resolved.enabled) return;

      this.showEllipsisPopup('th', 0, colIndex, resolved.content || col.title || '', resolved.props);
    },

    onPopupVisibleChange(this: any, e: any) {
      const { visible } = e.detail || {};
      if (!!visible !== this.data.popupVisible) {
        this.setData({ popupVisible: !!visible });
      }
    },

    onCellClick(this: any, e: any) {
      const { rowIndex, colIndex } = e.currentTarget.dataset;
      const { data, columns } = this.properties;
      const cell = this.data.renderData?.[rowIndex]?.cells?.[colIndex];
      const col = columns && columns[colIndex];
      if (cell && col) {
        const resolved = resolveEllipsis(col.ellipsis, { row: data[rowIndex], col, rowIndex, colIndex });
        if (resolved.enabled) {
          this.showEllipsisPopup('td', rowIndex, colIndex, resolved.content || cell.content, resolved.props);
        }
      }
      if (data && data[rowIndex] && columns && columns[colIndex]) {
        this.triggerEvent('cell-click', {
          row: data[rowIndex],
          col: columns[colIndex],
          rowIndex,
          colIndex,
        });
      }
      // 合并场景（grid 布局）无 __tr 行容器，tap 不会冒泡到 onRowClick，需手动补触发
      if (this.data.hasSpan && data && data[rowIndex]) {
        this.triggerEvent('row-click', {
          row: data[rowIndex],
          index: rowIndex,
        });
      }
    },

    onScroll(this: any, e: any) {
      const { classPrefix } = this.data;
      this.triggerEvent('scroll', { e });

      const target = e.detail || {};

      // 更新固定列滚动阴影状态
      if (this.data.hasFixedColumn && target.scrollLeft !== undefined) {
        const { scrollLeft } = target;
        const scrollWidth = target.scrollWidth || 0;
        // 使用 createSelectorQuery 获取实际宽度
        this.createSelectorQuery()
          .select(`.${classPrefix}__content`)
          .boundingClientRect()
          .exec((res: any) => {
            if (res && res[0]) {
              const containerWidth = res[0].width;
              const canScrollLeft = scrollLeft > 1;
              const canScrollRight = scrollWidth - scrollLeft - containerWidth > 1;
              const contentClasses = [
                `${classPrefix}__content`,
                canScrollLeft ? `${classPrefix}__content--scrollable-to-left` : '',
                canScrollRight ? `${classPrefix}__content--scrollable-to-right` : '',
              ]
                .filter(Boolean)
                .join(' ');

              if (contentClasses !== this.data.contentClasses) {
                this.setData({ contentClasses });
              }
            }
          });
      }

      // 滚动到底部检测
      if (
        target.scrollHeight &&
        target.scrollTop !== undefined &&
        target.scrollHeight - target.scrollTop - target.clientHeight <= 50
      ) {
        this.triggerEvent('scroll-to-bottom');
      }
    },

    // ========== 行拖拽排序 ==========

    onRowTouchStart(this: any, e: any) {
      if (!this.data.dragRowEnabled || this.data.hasSpan) return;
      const { rowIndex } = e.currentTarget.dataset;
      const touch = e.touches[0];
      this._dragRowState = {
        startY: touch.clientY,
        startX: touch.clientX,
        rowIndex,
        activated: false,
        lastMoveTime: 0,
        lastTargetIndex: rowIndex,
      };
    },

    onRowTouchMove(this: any, e: any) {
      if (!this._dragRowState) return;
      const touch = e.touches[0];
      const { startX, startY, rowIndex } = this._dragRowState;
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (!this._dragRowState.activated) {
        // 行拖拽主要判断纵向位移，排除横向滑动
        if (Math.abs(deltaY) > 10 && Math.abs(deltaY) > Math.abs(deltaX)) {
          this._dragRowState.activated = true;
          const { classPrefix } = this.data;
          this.setData({
            [`renderData[${rowIndex}].draggingClass`]: `${classPrefix}__tr--dragging`,
            [`renderData[${rowIndex}].dragTransform`]: `transform: translateY(${deltaY}px); z-index: 100;`,
          });
        } else {
          return;
        }
      }

      // 节流：每 16ms 更新一次（约 60fps）
      const now = Date.now();
      if (now - this._dragRowState.lastMoveTime < 16) return;
      this._dragRowState.lastMoveTime = now;

      // 获取行高（默认值，后续可通过测量修正）
      const rowHeight = this._rowHeight || 44;
      const targetIndex = Math.max(
        0,
        Math.min(this.data.renderData.length - 1, rowIndex + Math.round(deltaY / rowHeight)),
      );

      const updates: Record<string, any> = {
        [`renderData[${rowIndex}].dragTransform`]: `transform: translateY(${deltaY}px); z-index: 100;`,
      };
      // 只在目标索引变化时更新 dragState
      if (this._dragRowState.lastTargetIndex !== targetIndex) {
        updates.dragState = { type: 'row', startIndex: rowIndex, currentIndex: targetIndex };
        this._dragRowState.lastTargetIndex = targetIndex;
      }
      this.setData(updates);
    },

    onRowTouchEnd(this: any) {
      if (!this._dragRowState) return;
      const { activated, rowIndex } = this._dragRowState;
      this._dragRowState = null;

      // 清除拖拽状态
      const updates: Record<string, any> = {
        dragState: null,
        [`renderData[${rowIndex}].draggingClass`]: '',
        [`renderData[${rowIndex}].dragTransform`]: '',
      };

      if (!activated) {
        this.setData(updates);
        return;
      }

      const { dragState } = this.data;
      const targetIndex = dragState ? dragState.currentIndex : rowIndex;

      if (targetIndex === rowIndex) {
        this.setData(updates);
        return;
      }

      // 交换数据
      const { data } = this.properties;
      const newData = [...(data || [])];
      const [movedItem] = newData.splice(rowIndex, 1);
      newData.splice(targetIndex, 0, movedItem);

      const params = {
        currentIndex: rowIndex,
        current: (data || [])[rowIndex],
        targetIndex,
        target: (data || [])[targetIndex],
        data: data || [],
        newData,
        sort: 'row',
      };

      this.triggerEvent('dragSort', params);
      this.setData(updates);
    },

    // ========== 列拖拽排序 ==========

    onColTouchStart(this: any, e: any) {
      if (!this.data.dragColEnabled) return;
      const { colIndex } = e.currentTarget.dataset;
      const touch = e.touches[0];
      this._dragColState = {
        startX: touch.clientX,
        startY: touch.clientY,
        colIndex,
        activated: false,
        lastMoveTime: 0,
        lastTargetIndex: colIndex,
      };
    },

    onColTouchMove(this: any, e: any) {
      if (!this._dragColState) return;
      const touch = e.touches[0];
      const { startX, startY, colIndex } = this._dragColState;
      const deltaX = touch.clientX - startX;
      const deltaY = touch.clientY - startY;

      if (!this._dragColState.activated) {
        // 列拖拽主要判断横向位移
        if (Math.abs(deltaX) > 10 && Math.abs(deltaX) > Math.abs(deltaY)) {
          this._dragColState.activated = true;
          this.setData({
            colDragTransform: `transform: translateX(${deltaX}px); z-index: 100;`,
            draggingColIndex: colIndex,
          });
        } else {
          return;
        }
      }

      // 节流：每 16ms 更新一次
      const now = Date.now();
      if (now - this._dragColState.lastMoveTime < 16) return;
      this._dragColState.lastMoveTime = now;

      // 根据测量的列宽计算目标位置
      const colWidths = this._colWidths || [];
      const avgColWidth =
        colWidths.length > 0 ? colWidths.reduce((a: number, b: number) => a + b, 0) / colWidths.length : 80;
      const targetIndex = Math.max(
        0,
        Math.min(this.data.columns.length - 1, colIndex + Math.round(deltaX / avgColWidth)),
      );

      const updates: Record<string, any> = {
        colDragTransform: `transform: translateX(${deltaX}px); z-index: 100;`,
        draggingColIndex: colIndex,
      };
      if (this._dragColState.lastTargetIndex !== targetIndex) {
        updates.dragState = { type: 'col', startIndex: colIndex, currentIndex: targetIndex };
        this._dragColState.lastTargetIndex = targetIndex;
      }
      this.setData(updates);
    },

    onColTouchEnd(this: any) {
      if (!this._dragColState) return;
      const { activated, colIndex } = this._dragColState;
      this._dragColState = null;

      if (!activated) {
        this.setData({ dragState: null, draggingColIndex: -1, colDragTransform: '' });
        return;
      }

      const { dragState } = this.data;
      const targetIndex = dragState ? dragState.currentIndex : colIndex;

      if (targetIndex === colIndex) {
        this.setData({ dragState: null, draggingColIndex: -1, colDragTransform: '' });
        return;
      }

      // 交换列
      const { columns } = this.properties;
      const newColumns = [...(columns || [])];
      const [movedCol] = newColumns.splice(colIndex, 1);
      newColumns.splice(targetIndex, 0, movedCol);

      const params = {
        currentIndex: colIndex,
        current: (columns || [])[colIndex],
        targetIndex,
        target: (columns || [])[targetIndex],
        data: columns || [],
        newData: newColumns,
        sort: 'col',
      };

      this.triggerEvent('dragSort', params);
      this.setData({ dragState: null, draggingColIndex: -1, colDragTransform: '' });
    },
  };
}
