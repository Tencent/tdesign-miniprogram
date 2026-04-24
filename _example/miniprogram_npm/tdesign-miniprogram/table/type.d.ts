import { LoadingProps } from '../loading/index';
import { PopupProps } from '../popup/index';
import type { ClassName } from '../common/common';
export interface TdBaseTableProps<T extends TableRowData = TableRowData> {
    bordered?: {
        type: BooleanConstructor;
        value?: boolean;
    };
    cellEmptyContent?: {
        type: StringConstructor;
        value?: string;
    };
    columns?: {
        type: ArrayConstructor;
        value?: Array<BaseTableCol<T>>;
    };
    data?: {
        type: ArrayConstructor;
        value?: Array<T>;
    };
    empty?: {
        type: StringConstructor;
        value?: string;
    };
    fixedRows?: {
        type: ArrayConstructor;
        value?: Array<number>;
    };
    footerSummary?: {
        type: StringConstructor;
        value?: string;
    };
    height?: {
        type: null;
        value?: string | number;
    };
    loading?: {
        type: BooleanConstructor;
        value?: boolean;
    };
    loadingProps?: {
        type: ObjectConstructor;
        value?: Partial<LoadingProps>;
    };
    maxHeight?: {
        type: null;
        value?: string | number;
    };
    rowKey: {
        type: StringConstructor;
        value?: string;
        required?: boolean;
    };
    rowspanAndColspan?: {
        type: undefined;
        value?: TableRowspanAndColspanFunc<T>;
    };
    showHeader?: {
        type: BooleanConstructor;
        value?: boolean;
    };
    stripe?: {
        type: BooleanConstructor;
        value?: boolean;
    };
    tableContentWidth?: {
        type: StringConstructor;
        value?: string;
    };
    tableLayout?: {
        type: StringConstructor;
        value?: 'auto' | 'fixed';
    };
    verticalAlign?: {
        type: StringConstructor;
        value?: 'top' | 'middle' | 'bottom';
    };
}
export interface BaseTableCol<T extends TableRowData = TableRowData> {
    align?: 'left' | 'right' | 'center';
    cell?: string | ((params: BaseTableCellParams<T>) => string);
    className?: TableColumnClassName<T> | TableColumnClassName<T>[];
    colKey?: string;
    ellipsis?: boolean | PopupProps | {
        props: PopupProps;
        content: string;
    };
    ellipsisTitle?: boolean | PopupProps | {
        props: PopupProps;
        content: string;
    };
    fixed?: 'left' | 'right';
    minWidth?: string | number;
    width?: string | number;
}
export declare type TableRowspanAndColspanFunc<T extends TableRowData = TableRowData> = (params: BaseTableCellParams<T>) => RowspanColspan;
export interface RowspanColspan {
    colspan?: number;
    rowspan?: number;
}
export interface TableRowData {
    [key: string]: any;
    children?: TableRowData[];
}
export interface BaseTableCellParams<T extends TableRowData = TableRowData> {
    row: T;
    rowIndex: number;
    col: BaseTableCol<T>;
    colIndex: number;
}
export declare type TableColumnClassName<T extends TableRowData = TableRowData> = ClassName | ((context: CellData<T>) => ClassName);
export interface CellData<T extends TableRowData = TableRowData> extends BaseTableCellParams<T> {
    type: 'th' | 'td';
}
export interface BaseTableColParams<T> {
    col: BaseTableCol<T>;
    colIndex: number;
}
export declare type DataType = TableRowData;
