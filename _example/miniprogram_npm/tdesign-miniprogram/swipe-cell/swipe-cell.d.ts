/// <reference types="miniprogram-api-typings" />
/// <reference types="miniprogram-api-typings" />
import { SuperComponent } from '../common/src/index';
export default class SwiperCell extends SuperComponent {
    externalClasses: string[];
    options: {
        multipleSlots: boolean;
    };
    properties: import("./type").TdSwipeCellProps;
    data: {
        prefix: string;
        wrapperStyle: string;
        closed: boolean;
        classPrefix: string;
        skipMove: boolean;
        cellWidth: number;
        settleEnd: number;
    };
    observers: {
        'left, right'(this: WechatMiniprogram.Component.TrivialInstance): void;
    };
    lifetimes: {
        attached(this: WechatMiniprogram.Component.TrivialInstance): void;
        ready(this: WechatMiniprogram.Component.TrivialInstance): void;
        detached(this: WechatMiniprogram.Component.TrivialInstance): void;
    };
    setSwipeWidth(): void;
    clearSettle(): void;
    startSettle(): void;
    onFullSwipe(this: WechatMiniprogram.Component.TrivialInstance, { side }: {
        side: 'left' | 'right';
    }): void;
    skipMove(): void;
    catchMove(): void;
    open(): void;
    close(): void;
    closeOther(): void;
    onTap(): void;
    onActionTap(event: WechatMiniprogram.TouchEvent): void;
}
