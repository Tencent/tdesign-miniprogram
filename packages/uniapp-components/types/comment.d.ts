import type { TransformEventHandlers, ExtractNonOnProps } from '../common/common';
import type { TdCommentProps } from '../comment/type';

export type CommentProps = ExtractNonOnProps<TdCommentProps>;
export type CommentEmits = TransformEventHandlers<TdCommentProps, true>;
declare const CommentComponent: import('vue').DefineComponent<CommentProps, {}, {}, {}, {}, {}, {}, CommentEmits, any>;
export default CommentComponent;
