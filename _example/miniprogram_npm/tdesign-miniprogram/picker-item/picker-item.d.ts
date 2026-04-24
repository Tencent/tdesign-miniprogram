/// <reference types="miniprogram-api-typings" />
import { SuperComponent, RelationsOptions, ComponentsOptionsType } from '../common/src/index';
import { PickerItemOption } from './type';
declare type PickerWheelEvent = WechatMiniprogram.BaseEvent & {
    detail: {
        deltaX: number;
        deltaY: number;
        deltaZ: number;
        deltaMode?: number;
    };
};
export default class PickerItem extends SuperComponent {
    relations: RelationsOptions;
    options: ComponentsOptionsType;
    externalClasses: string[];
    properties: {
        useSlots: {
            type: BooleanConstructor;
            value: boolean;
        };
        format?: {
            type: undefined;
            value?: (option: PickerItemOption, columnIndex: number) => PickerItemOption;
        };
        options?: {
            type: ArrayConstructor;
            value?: PickerItemOption[];
        };
    };
    observers: {
        'options, keys'(): void;
    };
    data: {
        prefix: string;
        classPrefix: string;
        offset: number;
        duration: number;
        value: string;
        curIndex: number;
        columnIndex: number;
        keys: {};
        formatOptions: PickerItemOption[];
        enableVirtualScroll: boolean;
        visibleOptions: any[];
        virtualStartIndex: number;
        virtualOffsetY: number;
        totalHeight: number;
        itemHeight: number;
        visibleItemCount: number;
        wrapperPaddingY: number;
    };
    lifetimes: {
        created(): void;
        detached(): void;
    };
    methods: {
        resetWheel(): void;
        flushWheel(): void;
        onWheel(event: PickerWheelEvent): void;
        onClickItem(event: WechatMiniprogram.TouchEvent): void;
        onTouchStart(event: any): void;
        onTouchMove(event: any): void;
        onTouchEnd(event: any): void;
        scrollToIndex(index: number, isFastScroll?: boolean): void;
        formatOption(options: PickerItemOption[], columnIndex: number, format: any): any[];
        updateSelected(index: number, trigger: boolean): void;
        update(): void;
        computeVirtualRange(offset: number, totalCount: number, itemHeight: number, isFastScroll?: boolean): {
            startIndex: number;
            endIndex: number;
        };
        updateVisibleOptions(offset?: number, isFastScroll?: boolean): void;
        getCount(): any;
        getCurrentSelected(): {
            index: number;
            value: any;
            label: any;
        };
    };
}
export {};
