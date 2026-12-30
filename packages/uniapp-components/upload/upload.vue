<template>
  <view
    :style="'' + tools._style([customStyle])"
    :class="
      classPrefix +
      ' ' +
      classPrefix +
      '--' +
      (theme || 'grid') +
      ' ' +
      (disabled ? classPrefix + '--disabled' : '') +
      ' ' +
      tClass
    "
  >
    <!-- ========== list 布局 ========== -->
    <block v-if="theme === 'list'">
      <!-- 上传触发按钮 -->
      <view v-if="addBtn && customLimit > 0" :class="classPrefix + '__list-trigger'" @click="onAddTap">
        <slot v-if="addContent === 'slot'" name="add-content" />
        <block v-else-if="addContent">
          {{ addContent }}
        </block>
        <t-button v-else theme="primary" size="medium" :disabled="disabled" icon="upload" @click="onAddTap">
          Upload
        </t-button>
      </view>
      <!-- 文件列表（非拖拽模式） -->
      <block v-if="!dragLayout">
        <view v-if="customFiles.length > 0" :class="classPrefix + '__list'">
          <view
            v-for="(file, index) in customFiles"
            :key="file.url || file.name || index"
            :class="
              classPrefix +
              '__list-item' +
              (file.status == 'failed' || file.status == 'reload' ? ' ' + classPrefix + '__list-item--fail' : '') +
              (file.status == 'loading' ? ' ' + classPrefix + '__list-item--progress' : '')
            "
            :data-file="file"
            :data-index="index"
            @click="(e) => onPreview(e, { file, index })"
          >
            <!-- 左侧图标/缩略图 -->
            <block v-if="file.status == 'loading'">
              <t-icon :t-class="classPrefix + '__list-item-loading'" name="loading" size="48rpx" aria-hidden />
            </block>
            <block v-else-if="file.status == 'failed' || file.status == 'reload'">
              <t-icon :t-class="classPrefix + '__list-item-error-icon'" name="error-circle-filled" aria-hidden />
            </block>
            <block v-else-if="isImageType(file) && file.url">
              <view style="position: relative; flex-shrink: 0">
                <t-image
                  :t-class="classPrefix + '__list-item-thumbnail'"
                  :src="file.thumb || file.url"
                  :mode="(imageProps && imageProps.mode) || 'aspectFill'"
                  shape="round"
                />
                <view v-if="disabled" :class="classPrefix + '__disabled-mask'" />
              </view>
            </block>
            <block v-else>
              <view :class="classPrefix + '__list-item-icon'">
                <t-icon
                  :t-class="classPrefix + '__file-type ' + getFileTypeIconColorClass(file, classPrefix)"
                  :name="getFileTypeIcon(file)"
                />
              </view>
            </block>
            <!-- 文件名与副文本 -->
            <view :class="classPrefix + '__list-item-content'">
              <view :class="classPrefix + '__list-item-name'">
                {{ file.name || '' }}
              </view>
              <view :class="classPrefix + '__list-item-size'">
                {{
                  file.status == 'loading'
                    ? file.percent
                      ? globalConfig.progress.uploadingText + ' ' + file.percent + '%'
                      : globalConfig.progress.uploadingText
                    : file.status == 'failed' || file.status == 'reload'
                      ? globalConfig.progress.failText
                      : formatSize(file.size)
                }}
              </view>
            </view>
            <!-- 删除按钮 -->
            <view
              v-if="tools.isBoolean(file.removeBtn) ? file.removeBtn : removeBtn"
              :class="classPrefix + '__list-item-action'"
              :data-index="index"
              aria-role="button"
              aria-label="删除"
              @click.stop="(e) => onDelete(e, { index })"
            >
              <t-icon :t-class="classPrefix + '__list-item-delete'" name="delete" />
            </view>
          </view>
        </view>
      </block>
      <!-- 文件列表（拖拽模式） -->
      <block v-else>
        <view
          :class="classPrefix + '__list-drag'"
          :list="dragList"
          :style="dragWrapStyle"
          :drag-base-data="dragBaseData"
        >
          <view
            v-for="(file, index) in customFiles"
            :key="file.url || file.name || index"
            :class="'' + getDragItemClass(index)"
            :style="'' + getDragItemStyle(index)"
            :data-index="index"
            @longpress="(e) => parseEventDynamicCode(e, 'longPress', index)"
            @touchmove.stop.prevent="(e) => parseEventDynamicCode(e, dragging ? 'touchMove' : '', index)"
            @touchend.stop.prevent="onItemTouchEnd($event, { file, index })"
            @touchstart="onItemTouchStart($event)"
          >
            <view
              :class="
                classPrefix +
                '__list-item' +
                (file.status == 'failed' || file.status == 'reload' ? ' ' + classPrefix + '__list-item--fail' : '') +
                (file.status == 'loading' ? ' ' + classPrefix + '__list-item--progress' : '')
              "
              :data-file="file"
              :data-index="index"
              @click="(e) => onPreview(e, { file, index })"
            >
              <!-- 左侧图标/缩略图 -->
              <block v-if="file.status == 'loading'">
                <t-icon :t-class="classPrefix + '__list-item-loading'" name="loading" size="48rpx" aria-hidden />
              </block>
              <block v-else-if="file.status == 'failed' || file.status == 'reload'">
                <t-icon :t-class="classPrefix + '__list-item-error-icon'" name="error-circle-filled" aria-hidden />
              </block>
              <block v-else-if="isImageType(file) && file.url">
                <view style="position: relative; flex-shrink: 0">
                  <t-image
                    :t-class="classPrefix + '__list-item-thumbnail'"
                    :src="file.thumb || file.url"
                    :mode="(imageProps && imageProps.mode) || 'aspectFill'"
                    shape="round"
                  />
                  <view v-if="disabled" :class="classPrefix + '__disabled-mask'" />
                </view>
              </block>
              <block v-else>
                <view :class="classPrefix + '__list-item-icon'">
                  <t-icon
                    :t-class="classPrefix + '__file-type ' + getFileTypeIconColorClass(file, classPrefix)"
                    :name="getFileTypeIcon(file)"
                  />
                </view>
              </block>
              <!-- 文件名与副文本 -->
              <view :class="classPrefix + '__list-item-content'">
                <view :class="classPrefix + '__list-item-name'">
                  {{ file.name || '' }}
                </view>
                <view :class="classPrefix + '__list-item-size'">
                  {{
                    file.status == 'loading'
                      ? file.percent
                        ? globalConfig.progress.uploadingText + ' ' + file.percent + '%'
                        : globalConfig.progress.uploadingText
                      : file.status == 'failed' || file.status == 'reload'
                        ? globalConfig.progress.failText
                        : formatSize(file.size)
                  }}
                </view>
              </view>
              <!-- 删除按钮 -->
              <view
                v-if="tools.isBoolean(file.removeBtn) ? file.removeBtn : removeBtn"
                :class="classPrefix + '__list-item-action'"
                :data-index="index"
                aria-role="button"
                aria-label="删除"
                @click.stop="(e) => onDelete(e, { index })"
                @touchstart.stop="onDeleteTapStart($event)"
                @touchend.stop="onDeleteTapEnd($event, { index })"
              >
                <t-icon :t-class="classPrefix + '__list-item-delete'" name="delete" />
              </view>
            </view>
          </view>
        </view>
      </block>
    </block>

    <!-- ========== grid 布局（默认） ========== -->
    <t-grid
      v-else
      :gutter="gutter"
      :border="false"
      align="center"
      :column="column"
      :custom-style="draggable ? 'overflow: visible' : ''"
    >
      <block v-if="!dragLayout">
        <t-grid-item
          v-for="(file, index) in customFiles"
          :key="file.url || file.name || index"
          :t-class="classPrefix + '__grid ' + classPrefix + '__grid-file'"
          :t-class-content="classPrefix + '__grid-content'"
          aria-role="presentation"
        >
          <view
            :class="
              classPrefix +
              '__wrapper ' +
              (!isImageType(file) && file.type !== 'video' ? classPrefix + '__wrapper--file' : '')
            "
            :style="gridItemStyle"
            :aria-role="ariaRole || getWrapperAriaRole(file)"
            :aria-label="ariaLabel || getWrapperAriaLabel(file)"
          >
            <!-- 图片 -->
            <t-image
              v-if="isImageType(file)"
              :data-file="file"
              :data-index="index"
              :t-class="classPrefix + '__thumbnail'"
              :custom-style="(imageProps && imageProps.style) || ''"
              :src="file.thumb || file.url"
              :mode="(imageProps && imageProps.mode) || 'aspectFill'"
              :error="(imageProps && imageProps.error) || 'default'"
              :lazy="(imageProps && imageProps.lazy) || false"
              :loading="(imageProps && imageProps.loading) || 'default'"
              :shape="(imageProps && imageProps.shape) || 'round'"
              :webp="(imageProps && imageProps.webp) || false"
              :show-menu-by-longpress="(imageProps && imageProps.showMenuByLongpress) || false"
              @click="(e) => onPreview(e, { file, index })"
            />
            <!-- 视频 -->
            <video
              v-else-if="file.type === 'video'"
              :class="classPrefix + '__thumbnail'"
              :src="file.url"
              :poster="file.thumb"
              controls
              :autoplay="false"
              objectFit="contain"
              :data-file="file"
              :data-index="index"
              @click.stop="(e) => onPreview(e, { file, index })"
            />
            <!-- 非图片文件：上传成功显示文件图标 + 文件名 -->
            <view
              v-else-if="!file.status || file.status == 'done'"
              :class="classPrefix + '__file-content'"
              :data-file="file"
              :data-index="index"
              @click.stop="(e) => onFileClick(e, { file, index })"
            >
              <view :class="classPrefix + '__file-icon'">
                <t-icon
                  :t-class="classPrefix + '__file-type ' + getFileTypeIconColorClass(file, classPrefix)"
                  :name="getFileTypeIcon(file)"
                />
              </view>
              <view :class="classPrefix + '__file-name'">
                {{ file.name || '' }}
              </view>
            </view>

            <!-- 非图片文件：上传中/失败/重试 -->
            <view
              v-if="!isImageType(file) && file.type !== 'video' && file.status && file.status != 'done'"
              :class="classPrefix + '__progress-mask ' + classPrefix + '__progress-mask--file'"
              :data-index="index"
              :data-file="file"
              @click.stop="(e) => onFileClick(e, { file, index })"
            >
              <block v-if="file.status == 'loading'">
                <t-icon :t-class="classPrefix + '__progress-loading'" name="loading" size="48rpx" aria-hidden />
                <view :class="classPrefix + '__progress-text'">
                  {{ file.percent ? file.percent + '%' : globalConfig.progress.uploadingText }}
                </view>
              </block>
              <t-icon v-else :name="file.status == 'reload' ? 'refresh' : 'close-circle'" size="48rpx" aria-hidden />
              <view v-if="file.status == 'reload' || file.status == 'failed'" :class="classPrefix + '__progress-text'">
                {{ file.status == 'reload' ? globalConfig.progress.reloadText : globalConfig.progress.failText }}
              </view>
            </view>

            <!-- 图片/视频：失败重试遮罩 -->
            <view
              v-if="(isImageType(file) || file.type === 'video') && file.status && file.status != 'done'"
              :class="classPrefix + '__progress-mask'"
              :data-index="index"
              :data-file="file"
              @click.stop="(e) => onFileClick(e, { file, index })"
            >
              <block v-if="file.status == 'loading'">
                <t-icon :t-class="classPrefix + '__progress-loading'" name="loading" size="48rpx" aria-hidden />
                <view :class="classPrefix + '__progress-text'">
                  {{ file.percent ? file.percent + '%' : globalConfig.progress.uploadingText }}
                </view>
              </block>
              <t-icon v-else :name="file.status == 'reload' ? 'refresh' : 'close-circle'" size="48rpx" aria-hidden />
              <view v-if="file.status == 'reload' || file.status == 'failed'" :class="classPrefix + '__progress-text'">
                {{ file.status == 'reload' ? globalConfig.progress.reloadText : globalConfig.progress.failText }}
              </view>
            </view>

            <!-- 禁用遮罩：图片/视频且非 loading/失败时显示 -->
            <view
              v-if="
                disabled &&
                (isImageType(file) || file.type === 'video') &&
                file.status !== 'loading' &&
                file.status !== 'failed' &&
                file.status !== 'reload'
              "
              :class="classPrefix + '__disabled-mask'"
            />

            <view
              v-if="tools.isBoolean(file.removeBtn) ? file.removeBtn : removeBtn"
              :class="classPrefix + '__close-btn hotspot-expanded'"
              :data-index="index"
              aria-role="button"
              aria-label="删除"
              @click.stop="(e) => onDelete(e, { index })"
            >
              <t-icon name="close" size="32rpx" color="#fff" />
            </view>
          </view>
        </t-grid-item>
        <t-grid-item
          v-if="addBtn && customLimit > 0"
          :t-class="classPrefix + '__grid'"
          :t-class-content="classPrefix + '__grid-content'"
          aria-label="上传"
          @click="onAddTap"
        >
          <view :class="classPrefix + '__wrapper'" :style="gridItemStyle">
            <slot v-if="addContent === 'slot'" name="add-content" />
            <block v-else-if="addContent">
              {{ addContent }}
            </block>
            <view v-else :class="classPrefix + '__add-icon ' + (disabled ? classPrefix + '__add-icon--disabled' : '')">
              <t-icon name="add" />
            </view>
          </view>
        </t-grid-item>
      </block>
      <block v-else>
        <view
          :class="classPrefix + '__drag'"
          :list="dragList"
          :style="dragWrapStyle + ';'"
          :drag-base-data="dragBaseData"
        >
          <view
            v-for="(file, index) in customFiles"
            :key="index"
            :ref="classPrefix + '__drag-item'"
            :class="'' + getDragItemClass(index)"
            :style="'' + getDragItemStyle(index)"
            :data-index="index"
            @longpress="(e) => parseEventDynamicCode(e, 'longPress', index)"
            @touchmove.stop.prevent="(e) => parseEventDynamicCode(e, dragging ? 'touchMove' : '', index)"
            @touchend.stop.prevent="onItemTouchEnd($event, { file, index })"
            @touchstart="onItemTouchStart($event)"
          >
            <t-grid-item
              :t-class="classPrefix + '__grid ' + classPrefix + '__grid-file'"
              :t-class-content="classPrefix + '__grid-content'"
              aria-role="presentation"
              custom-style="width: 100%"
            >
              <view
                :class="
                  classPrefix +
                  '__wrapper ' +
                  (!isImageType(file) && file.type !== 'video' ? classPrefix + '__wrapper--file' : '')
                "
                :style="gridItemStyle + ';'"
                :aria-role="ariaRole || getWrapperAriaRole(file)"
                :aria-label="ariaLabel || getWrapperAriaLabel(file)"
              >
                <t-image
                  v-if="isImageType(file)"
                  :data-file="file"
                  :data-index="index"
                  :t-class="classPrefix + '__thumbnail'"
                  :custom-style="(imageProps && imageProps.style) || ''"
                  :src="file.thumb || file.url"
                  :mode="(imageProps && imageProps.mode) || 'aspectFill'"
                  :error="(imageProps && imageProps.error) || 'default'"
                  :lazy="(imageProps && imageProps.lazy) || false"
                  :loading="(imageProps && imageProps.loading) || 'default'"
                  :shape="(imageProps && imageProps.shape) || 'round'"
                  :webp="(imageProps && imageProps.webp) || false"
                  :show-menu-by-longpress="(imageProps && imageProps.showMenuByLongpress) || false"
                  @click="(e) => onPreview(e, { file, index })"
                />
                <video
                  v-else-if="file.type === 'video'"
                  :class="classPrefix + '__thumbnail'"
                  :src="file.url"
                  :poster="file.thumb"
                  controls
                  :autoplay="false"
                  objectFit="contain"
                  :data-file="file"
                  @click.stop="(e) => onFileClick(e, { file, index })"
                />
                <view
                  v-else-if="!file.status || file.status == 'done'"
                  :class="classPrefix + '__file-content'"
                  :data-file="file"
                  :data-index="index"
                  @click.stop="(e) => onFileClick(e, { file, index })"
                >
                  <view :class="classPrefix + '__file-icon'">
                    <t-icon
                      :t-class="classPrefix + '__file-type ' + getFileTypeIconColorClass(file, classPrefix)"
                      :name="getFileTypeIcon(file)"
                    />
                  </view>
                  <view :class="classPrefix + '__file-name'">
                    {{ file.name || '' }}
                  </view>
                </view>

                <view
                  v-if="!isImageType(file) && file.type !== 'video' && file.status && file.status != 'done'"
                  :class="classPrefix + '__progress-mask ' + classPrefix + '__progress-mask--file'"
                  :data-index="index"
                  :data-file="file"
                  @click.stop="(e) => onFileClick(e, { file, index })"
                >
                  <block v-if="file.status == 'loading'">
                    <t-icon :t-class="classPrefix + '__progress-loading'" name="loading" size="48rpx" aria-hidden />
                    <view :class="classPrefix + '__progress-text'">
                      {{ file.percent ? file.percent + '%' : globalConfig.progress.uploadingText }}
                    </view>
                  </block>
                  <t-icon
                    v-else
                    :name="file.status == 'reload' ? 'refresh' : 'close-circle'"
                    size="48rpx"
                    aria-hidden
                  />
                  <view
                    v-if="file.status == 'reload' || file.status == 'failed'"
                    :class="classPrefix + '__progress-text'"
                  >
                    {{ file.status == 'reload' ? globalConfig.progress.reloadText : globalConfig.progress.failText }}
                  </view>
                </view>

                <view
                  v-if="(isImageType(file) || file.type === 'video') && file.status && file.status != 'done'"
                  :class="classPrefix + '__progress-mask'"
                  :data-index="index"
                  :data-file="file"
                  @click.stop="(e) => onFileClick(e, { file, index })"
                >
                  <block v-if="file.status == 'loading'">
                    <t-icon :t-class="classPrefix + '__progress-loading'" name="loading" size="48rpx" aria-hidden />
                    <view :class="classPrefix + '__progress-text'">
                      {{ file.percent ? file.percent + '%' : globalConfig.progress.uploadingText }}
                    </view>
                  </block>
                  <t-icon
                    v-else
                    :name="file.status == 'reload' ? 'refresh' : 'close-circle'"
                    size="48rpx"
                    aria-hidden
                  />
                  <view
                    v-if="file.status == 'reload' || file.status == 'failed'"
                    :class="classPrefix + '__progress-text'"
                  >
                    {{ file.status == 'reload' ? globalConfig.progress.reloadText : globalConfig.progress.failText }}
                  </view>
                </view>

                <view
                  v-if="
                    disabled &&
                    (isImageType(file) || file.type === 'video') &&
                    file.status !== 'loading' &&
                    file.status !== 'failed' &&
                    file.status !== 'reload'
                  "
                  :class="classPrefix + '__disabled-mask'"
                />

                <view
                  v-if="tools.isBoolean(file.removeBtn) ? file.removeBtn : removeBtn"
                  :class="classPrefix + '__close-btn hotspot-expanded'"
                  :data-index="index"
                  :data-url="file.url"
                  aria-role="button"
                  aria-label="删除"
                  @click.stop="(e) => onDelete(e, { index })"
                  @touchstart.stop="onDeleteTapStart($event)"
                  @touchend.stop="onDeleteTapEnd($event, { index })"
                >
                  <t-icon name="close" size="32rpx" color="#fff" />
                </view>
              </view>
            </t-grid-item>
          </view>
          <view
            v-if="addBtn && customLimit > 0"
            :ref="classPrefix + '__drag-item'"
            :class="'' + getDragItemClass(customFiles.length)"
            :style="'' + getDragItemStyle(customFiles.length)"
          >
            <t-grid-item
              :t-class="classPrefix + '__grid'"
              :t-class-content="classPrefix + '__grid-content'"
              aria-label="上传"
              custom-style="width: 100%"
              @click="onAddTap"
            >
              <view :class="classPrefix + '__wrapper'" :style="gridItemStyle">
                <slot v-if="addContent === 'slot'" name="add-content" />
                <block v-else-if="addContent">
                  {{ addContent }}
                </block>
                <view
                  v-else
                  :class="classPrefix + '__add-icon ' + (disabled ? classPrefix + '__add-icon--disabled' : '')"
                >
                  <t-icon name="add" />
                </view>
              </view>
            </t-grid-item>
          </view>
        </view>
      </block>
    </t-grid>
  </view>
</template>
<script>
import TButton from '../button/button';
import { prefix } from '../common/config';
import { parseEventDynamicCode } from '../common/event/dynamic';
import { uniComponent } from '../common/src/index';
import { isOverSize, coalesce, isWxWork, isPC } from '../common/utils';
import tools from '../common/utils.wxs';
import { isObject } from '../common/validator';
import TGrid from '../grid/grid';
import TGridItem from '../grid-item/grid-item';
import TIcon from '../icon/icon';
import TImage from '../image/image';

import usingConfig from '../mixins/using-config';

import { longPress, touchMove, touchEnd, baseDataObserver, listObserver } from './drag.computed.js';
import props from './props';

import {
  getWrapperAriaRole,
  getWrapperAriaLabel,
  isImageType,
  getFileTypeIcon,
  getFileTypeIconColorClass,
  formatSize,
} from './upload.computed.js';

const componentName = 'upload';
const name = `${prefix}-${componentName}`;

const makeMethods = () =>
  [
    [longPress, 'longPress'],
    [touchMove, 'touchMove'],
    [touchEnd, 'touchEnd'],
    [baseDataObserver, 'baseDataObserver'],
    [listObserver, 'listObserver'],
  ].reduce((acc, item) => {
    const func = item[0];
    return {
      ...acc,
      [item[1]](...args) {
        func.call(this, ...args);
      },
    };
  }, {});

export default {
  components: {
    TGrid,
    TGridItem,
    TIcon,
    TImage,
    TButton,
  },
  ...uniComponent({
    name,
    mixins: [usingConfig({ componentName })],
    options: {
      styleIsolation: 'shared',
    },
    controlledProps: [
      {
        key: 'files',
        event: 'success',
      },
    ],
    externalClasses: [`${prefix}-class`],
    props: {
      ...props,
    },
    emits: ['sortend', 'change'],
    data() {
      return {
        classPrefix: name,
        prefix,
        current: false,
        proofs: [],
        customFiles: [], // 内部动态修改的files
        customLimit: 0, // 内部动态修改的limit
        column: 4,
        dragBaseData: {}, // 拖拽所需要页面数据
        rows: 0, // 行数
        dragWrapStyle: '', // 拖拽容器的样式
        dragList: [], // 拖拽的数据列
        dragging: true, // 是否开始拖拽
        dragLayout: false, // 是否开启拖拽布局
        tools,

        gridItemStyle: '',

        fakeState: {},

        dragItemClassList: [],
        dragItemStyleList: [],
      };
    },
    watch: {
      files: {
        handler() {
          this.onWatchFilesLimit();
        },
        deep: true,
      },
      max: 'onWatchFilesLimit',
      draggable: {
        handler() {
          this.onWatchFilesLimit();
        },
        deep: true,
      },

      gridConfig: {
        handler() {
          this.updateGrid();
        },
        deep: true,
      },
      dragList: {
        handler(val) {
          setTimeout(() => {
            this.listObserver(val);
          }, 33);
        },
        deep: true,
        immediate: true,
      },
      dragBaseData: {
        handler(val) {
          this.baseDataObserver(val);
        },
        deep: true,
        immediate: true,
      },
    },
    mounted() {
      this.handleLimit(this.files, this.max);
      this.updateGrid();
    },
    methods: {
      getWrapperAriaRole,
      getWrapperAriaLabel,
      isImageType,
      getFileTypeIcon,
      getFileTypeIconColorClass,
      formatSize,

      ...makeMethods(),

      handleLimit(customFiles, max) {
        if (max === 0) {
          max = Number.MAX_SAFE_INTEGER;
        }
        this.customFiles = customFiles.length > max ? customFiles.slice(0, max) : customFiles;
        this.customLimit = max - customFiles.length;
        this.dragging = true;

        this.initDragLayout();
      },

      triggerSuccessEvent(files) {
        this._trigger('success', { files: [...this.customFiles, ...files] });
      },

      triggerFailEvent(err) {
        this.$emit('fail', err);
      },

      onFileClick(e, { file, index }) {
        this.$emit('click', { index, file });
      },

      /**
       * 由于小程序暂时在ios上不支持返回上传文件的fileType，这里用文件的后缀来判断
       * @param mediaType
       * @param tempFilePath
       * @returns string
       * @link https://developers.weixin.qq.com/community/develop/doc/00042820b28ee8fb41fc4d0c254c00
       */
      getFileType(mediaType, tempFilePath, fileType) {
        if (fileType) return fileType; // 如果有返回fileType就直接用
        if (mediaType.length === 1 && mediaType[0] !== 'mix') {
          // 在单选媒体类型（非 mix）的时候直接使用单选媒体类型
          return mediaType[0];
        }
        // 否则根据文件后缀进行判读
        const videoType = ['avi', 'wmv', 'mkv', 'mp4', 'mov', 'rm', '3gp', 'flv', 'mpg', 'rmvb'];
        const temp = tempFilePath.split('.');
        const postfix = temp[temp.length - 1];
        if (videoType.includes(postfix.toLocaleLowerCase())) {
          return 'video';
        }
        return 'image';
      },

      // 选中文件之后，计算一个随机的短文件名
      getRandFileName(filePath) {
        const extIndex = filePath.lastIndexOf('.');
        const extName = extIndex === -1 ? '' : filePath.substr(extIndex);
        return parseInt(`${Date.now()}${Math.floor(Math.random() * 900 + 100)}`, 10).toString(36) + extName;
      },

      checkFileSize(size, sizeLimit, fileType) {
        if (isOverSize(size, sizeLimit)) {
          let title = `${fileType === 'video' ? '视频' : '图片'}大小超过限制`;

          if (isObject(sizeLimit)) {
            const { size: limitSize, message: limitMessage } = sizeLimit;
            title = limitMessage?.replace('{sizeLimit}', String(limitSize));
          }
          uni.showToast({ icon: 'none', title });
          return true;
        }
        return false;
      },

      onDelete(e, { index }) {
        this.deleteHandle(index);
      },

      deleteHandle(index) {
        const { customFiles } = this;
        const delFile = customFiles[index];
        this.$emit('remove', { index, file: delFile });
      },

      onDeleteTapStart(e) {
        const t = e && e.changedTouches && e.changedTouches[0];
        this._deleteTapStart = t ? { x: t.clientX, y: t.clientY } : null;
      },
      onDeleteTapEnd(e, { index }) {
        const start = this._deleteTapStart;
        this._deleteTapStart = null;
        const t = e && e.changedTouches && e.changedTouches[0];
        if (!start || !t) return;
        // 位移超过阈值说明是滑动/拖动起始于删除按钮，不触发删除
        if (Math.abs(t.clientX - start.x) > 12 || Math.abs(t.clientY - start.y) > 12) return;
        this.deleteHandle(index);
      },

      /**
       * 拖拽项（非删除按钮区域）触摸起点记录
       * H5 下用于 tap 判定（短按是否要触发预览）；
       * 小程序端 @click(tap) 正常派发，无需该逻辑。
       */
      onItemTouchStart(e) {
        let parsed = false;
        // #ifndef H5
        parsed = true;
        // #endif
        if (parsed) return;

        const t = e && e.changedTouches && e.changedTouches[0];
        if (!t) return;
        const { target } = t;
        const cp = this.classPrefix || '';
        // 触摸起点是否落在删除按钮区域（list: __list-item-action / grid: __close-btn）
        const inDelete = !!(target && target.closest && target.closest(`.${cp}__list-item-action,.${cp}__close-btn`));
        this._dragItemTapStart = { x: t.clientX, y: t.clientY, inDelete };
      },

      /**
       * 拖拽项（非删除按钮区域）touchend 兜底：
       * - H5 下若触摸是 tap（位移小且不在删除按钮）→ 直接调 onPreview 触发预览（避免 click 被 .prevent 抑制）
       * - 否则（非 tap / 在删除按钮）走原有拖拽 dragEnd 逻辑
       * - 小程序端走原 dragEnd（@click 已经正常）
       */
      onItemTouchEnd(e, { file, index }) {
        // 小程序端：保留原 dragEnd handler
        let dragEndHandled = false;
        // #ifndef H5
        dragEndHandled = true;
        // #endif
        if (dragEndHandled) {
          parseEventDynamicCode.call(this, e, this.dragging ? 'touchEnd' : '', index);
          return;
        }

        // H5 端：tap 判定 → 触发预览 / 走 dragEnd
        const start = this._dragItemTapStart;
        this._dragItemTapStart = null;
        const t = e && e.changedTouches && e.changedTouches[0];
        let isTap = false;
        if (start && t) {
          if (Math.abs(t.clientX - start.x) <= 12 && Math.abs(t.clientY - start.y) <= 12) {
            isTap = true;
          }
        }
        if (isTap && start && !start.inDelete && file) {
          this.onPreview(e, { file, index });
          return;
        }
        // 非 tap 或在删除按钮区域：走原有拖拽 dragEnd
        parseEventDynamicCode.call(this, e, this.dragging ? 'touchEnd' : '', index);
      },

      updateGrid() {
        let { gridConfig = {} } = this;
        if (!isObject(gridConfig)) gridConfig = {};
        const { column = 4, width = 160, height = 160 } = gridConfig;

        this.gridItemStyle = `width:${width}rpx;height:${height}rpx`;
        this.column = column;
      },

      resetDragLayout() {
        this.dragBaseData = {};
        this.dragWrapStyle = '';
        this.dragLayout = false;
        this.dragItemClassList = [];
        this.dragItemStyleList = [];
      },

      initDragLayout() {
        const { draggable, disabled, customFiles } = this;
        if (!draggable || disabled || customFiles.length === 0) {
          this.resetDragLayout();
          return;
        }
        // 主题/文件变化后清理上一次拖拽累积的样式与 class，避免叠加
        this.dragItemClassList = [];
        this.dragItemStyleList = [];
        this.initDragList();
        setTimeout(() => {
          this.initDragBaseData();
        }, 33);
      },

      initDragList() {
        let i = 0;
        const { customFiles, customLimit, theme } = this;
        const isListTheme = theme === 'list';
        // list 布局是单列拖拽（列数固定 1）
        const dragColumn = this.getDragColumn();
        const dragList = [];
        customFiles.forEach((item, index) => {
          dragList.push({
            realKey: i, // 真实顺序
            sortKey: index, // 整体顺序
            tranX: `${(index % dragColumn) * 100}%`,
            tranY: `${Math.floor(index / dragColumn) * 100}%`,
            data: { ...item },
          });
          i += 1;
        });

        // list 布局下不添加 fixed 的"添加按钮"项（上传按钮在列表外部，独立渲染）
        if (customLimit > 0 && !isListTheme) {
          const listLength = dragList.length;
          dragList.push({
            realKey: listLength, // 真实顺序
            sortKey: listLength, // 整体顺序
            tranX: `${(listLength % dragColumn) * 100}%`,
            tranY: `${Math.floor(listLength / dragColumn) * 100}%`,
            fixed: true,
          });
        }
        this.rows = Math.ceil(dragList.length / dragColumn);

        this.dragList = dragList;
      },

      /**
       * 获取当前布局的拖拽列数（list 布局固定 1 列）
       */
      getDragColumn() {
        const { theme, column } = this;
        return theme === 'list' ? 1 : column;
      },

      /**
       * 获取拖拽项的间距补偿（list 布局需要加上列表项之间的间距）
       */
      getDragItemGap() {
        if (this.theme !== 'list') return 0;
        const { windowWidth } = uni.getSystemInfoSync();
        // less 中 __list 与 __list-drag-item 均使用 24rpx 行间距
        return (windowWidth / 750) * 24;
      },

      /**
       * 获取拖拽布局相关的选择器配置
       * 统一 list 和 grid 布局的选择器逻辑
       * list 布局使用非拖拽态的 list-item / list 选择器获取尺寸（拖拽态 DOM 由 dragLayout 切换后才渲染）
       * grid 布局使用 grid-item / grid 选择器（grid 容器在两种态下都存在）
       */
      getDragSelectors() {
        const { theme, classPrefix } = this;
        const isListTheme = theme === 'list';
        let itemSelector;
        let wrapSelector;
        // #ifdef H5 || APP
        itemSelector = isListTheme ? `.${classPrefix}__list-item` : `.${prefix}-grid-item`;
        wrapSelector = isListTheme ? `.${classPrefix}__list` : `.${prefix}-grid`;
        // #endif
        // #ifndef H5 || APP
        // 小程序端 grid 布局的节点在 t-grid/t-grid-item 自定义组件内部，需用 >>> 跨组件选择
        itemSelector = isListTheme ? `.${classPrefix}__list-item` : `.${classPrefix} >>> .${prefix}-grid-item`;
        wrapSelector = isListTheme ? `.${classPrefix}__list` : `.${classPrefix} >>> .${prefix}-grid`;
        // #endif

        return {
          itemSelector,
          wrapSelector,
        };
      },

      initDragBaseData() {
        const { classPrefix, rows } = this;
        const dragColumn = this.getDragColumn();
        const { itemSelector, wrapSelector } = this.getDragSelectors();

        let query;
        // #ifdef H5 || APP
        query = uni.createSelectorQuery().in(this);
        // #endif
        if (!query) {
          query = this.createSelectorQuery();
        }

        query.select(itemSelector).boundingClientRect();
        query.select(wrapSelector).boundingClientRect();
        query.selectViewport().scrollOffset();
        query.exec((res) => {
          // 选择器未匹配到节点（如主题切换瞬间 / 布局尚未渲染）时静默退出，避免解构 null 报错
          if (!res || !res[0] || !res[1]) return;
          const [{ width, height }, { left, top }, { scrollTop }] = res;

          // list 布局需要补偿列表项之间的间距（rpx -> px）
          const gap = this.getDragItemGap();
          const itemHeight = height + gap;

          const dragBaseData = {
            rows,
            classPrefix,
            itemWidth: width,
            itemHeight,
            wrapLeft: left,
            wrapTop: top + scrollTop,
            columns: dragColumn,
          };
          const dragWrapStyle = `height: ${rows * itemHeight}px`;

          this.dragBaseData = dragBaseData;
          this.dragWrapStyle = dragWrapStyle;
          this.dragLayout = true;

          // 为了给拖拽元素加上拖拽方法，同时控制不拖拽时不取消穿透
          const timer = setTimeout(() => {
            this.dragging = false;
            clearTimeout(timer);
          }, 0);
        });
      },

      getPreviewMediaSources() {
        const previewMediaSources = [];
        this.customFiles.forEach((ele) => {
          const mediaSource = {
            url: ele.url,
            type: ele.type,
            poster: ele.thumb || undefined,
          };
          previewMediaSources.push(mediaSource);
        });

        return previewMediaSources;
      },

      onPreview(e, { file, index }) {
        this.onFileClick(e, { file, index });
        const { preview } = this;

        if (!preview) return;

        const usePreviewMedia = this.customFiles.some((file) => file.type === 'video');
        if (usePreviewMedia) {
          this.onPreviewMedia({ index });
        } else {
          this.onPreviewImage({ index });
        }
      },

      onPreviewImage({ index }) {
        const urls = this.customFiles.filter((file) => file.percent !== -1).map((file) => file.url);
        const current = this.customFiles[index]?.url;
        uni.previewImage({
          urls,
          current,
          fail() {
            uni.showToast({ title: '预览图片失败', icon: 'none' });
          },
        });
      },

      onPreviewMedia({ index: current }) {
        const sources = this.getPreviewMediaSources();
        if (typeof uni.previewMedia !== 'function') return;

        uni.previewMedia({
          sources,
          current,
          fail() {
            uni.showToast({ title: '预览视频失败', icon: 'none' });
          },
        });
      },

      uploadFiles(files) {
        return Promise.resolve().then(() => {
          // 开始调用上传函数
          const task = this.requestMethod(files);
          if (task instanceof Promise) {
            return task;
          }
          return Promise.resolve({});
        });
      },

      startUpload(files) {
        // 如果传入了上传函数，则进度设为0并开始上传，否则跳过上传
        if (typeof this.requestMethod === 'function') {
          return this.uploadFiles(files)
            .then(() => {
              files.forEach((file) => {
                file.percent = 100;
              });
              this.triggerSuccessEvent(files);
            })
            .catch((err) => {
              this.triggerFailEvent(err);
            });
        }

        // 如果没有上传函数，success事件与微信api上传成功关联
        this.triggerSuccessEvent(files);

        this.handleLimit(this.customFiles, this.max);
        return Promise.resolve();
      },

      onWatchFilesLimit() {
        this.handleLimit(this.files, this.max);
      },

      onAddTap() {
        const { disabled, mediaType, source } = this;
        if (disabled) return;
        if (source === 'media') {
          this.chooseMedia(mediaType);
        } else {
          this.chooseMessageFile(mediaType);
        }
      },

      chooseMedia(mediaType) {
        const { customLimit } = this;
        const { config, sizeLimit } = this;

        let parsed = false;

        // #ifdef H5
        this.chooseFileH5(mediaType, customLimit, sizeLimit);
        parsed = true;
        // #endif

        if (parsed) {
          return;
        }

        let func = 'chooseMedia';
        // #ifdef MP-ALIPAY
        func = 'chooseImage';
        // #endif
        // #ifdef MP-WEIXIN
        if (isPC || isWxWork) {
          func = 'chooseImage';
        }
        // #endif
        uni[func]({
          count: Math.min(20, customLimit),
          mediaType,
          ...config,
          success: (res) => {
            const files = [];

            // 支持单/多文件
            res.tempFiles.forEach((temp) => {
              const {
                size,
                fileType,
                tempFilePath: tTempFilePath,
                path: tPath,
                width,
                height,
                duration,
                thumbTempFilePath,
                ...res
              } = temp;
              const tempFilePath = tTempFilePath || tPath;
              if (this.checkFileSize(size, sizeLimit, fileType)) return;

              const name = temp.name || this.getRandFileName(tempFilePath);
              files.push({
                name,
                type: this.getFileType(mediaType, temp.name || tempFilePath, fileType),
                url: tempFilePath,
                size,
                width,
                height,
                duration,
                thumb: thumbTempFilePath,
                percent: 0,
                ...res,
              });
            });
            this.afterSelect(files);
          },
          fail: (err) => {
            this.triggerFailEvent(err);
          },
          complete: (res) => {
            this.$emit('complete', res);
          },
        });
      },

      // #ifdef H5
      /**
       * H5 平台使用原生 input[type=file] 选择文件，支持图片和视频
       */
      chooseFileH5(mediaType, customLimit, sizeLimit) {
        const input = document.createElement('input');
        input.type = 'file';

        // 根据 mediaType 生成 accept
        const acceptTypes = [];
        if (mediaType.includes('image')) acceptTypes.push('image/*');
        if (mediaType.includes('video')) acceptTypes.push('video/*');
        input.accept = acceptTypes.join(',') || 'image/*,video/*';

        if (customLimit > 1) {
          input.multiple = true;
        }

        input.onchange = (e) => {
          const selectedFiles = Array.from(e.target.files || []);
          if (selectedFiles.length === 0) {
            this.$emit('complete', {});
            return;
          }

          // 限制数量
          const limitedFiles = selectedFiles.slice(0, Math.min(20, customLimit));
          const files = [];
          let processed = 0;

          limitedFiles.forEach((file) => {
            const fileType = file.type.startsWith('video/') ? 'video' : 'image';

            if (this.checkFileSize(file.size, sizeLimit, fileType)) {
              processed += 1;
              if (processed === limitedFiles.length) {
                this.afterSelect(files);
                this.$emit('complete', {});
              }
              return;
            }

            const url = URL.createObjectURL(file);
            const name = file.name || this.getRandFileName(url);

            if (fileType === 'image') {
              // 图片：获取宽高
              const img = new Image();
              img.onload = () => {
                files.push({
                  name,
                  type: 'image',
                  url,
                  size: file.size,
                  width: img.width,
                  height: img.height,
                  percent: 0,
                });
                processed += 1;
                if (processed === limitedFiles.length) {
                  this.afterSelect(files);
                  this.$emit('complete', {});
                }
              };
              img.onerror = () => {
                files.push({
                  name,
                  type: 'image',
                  url,
                  size: file.size,
                  percent: 0,
                });
                processed += 1;
                if (processed === limitedFiles.length) {
                  this.afterSelect(files);
                  this.$emit('complete', {});
                }
              };
              img.src = url;
            } else {
              // 视频：获取时长、宽高和封面
              const video = document.createElement('video');
              video.preload = 'metadata';
              video.onloadedmetadata = () => {
                const { duration } = video;
                const width = video.videoWidth;
                const height = video.videoHeight;

                // 尝试截取第一帧作为封面
                video.currentTime = 0.1;
                video.onseeked = () => {
                  let thumb = '';
                  try {
                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    canvas.getContext('2d').drawImage(video, 0, 0, width, height);
                    thumb = canvas.toDataURL('image/jpeg', 0.7);
                  } catch (err) {
                    // 跨域等情况下可能截图失败，忽略
                  }

                  files.push({
                    name,
                    type: 'video',
                    url,
                    size: file.size,
                    width,
                    height,
                    duration: Math.round(duration),
                    thumb,
                    percent: 0,
                  });
                  processed += 1;
                  if (processed === limitedFiles.length) {
                    this.afterSelect(files);
                    this.$emit('complete', {});
                  }
                  URL.revokeObjectURL(video.src);
                };
              };
              video.onerror = () => {
                files.push({
                  name,
                  type: 'video',
                  url,
                  size: file.size,
                  percent: 0,
                });
                processed += 1;
                if (processed === limitedFiles.length) {
                  this.afterSelect(files);
                  this.$emit('complete', {});
                }
              };
              video.src = url;
            }
          });
        };

        input.click();
      },
      // #endif

      chooseMessageFile(mediaType) {
        const { customLimit } = this;
        const { config, sizeLimit } = this;
        uni.chooseMessageFile({
          count: Math.min(100, customLimit),
          type: Array.isArray(mediaType) ? 'all' : mediaType,
          ...config,
          success: (res) => {
            const files = [];

            // 支持单/多文件
            res.tempFiles.forEach((temp) => {
              const { size, type: fileType, path: tempFilePath, ...res } = temp;

              if (this.checkFileSize(size, sizeLimit, fileType)) return;

              const name = this.getRandFileName(tempFilePath);
              files.push({
                name,
                type: this.getFileType(mediaType, tempFilePath, fileType),
                url: tempFilePath,
                size,
                percent: 0,
                ...res,
              });
            });
            this.afterSelect(files);
          },
          fail: (err) => this.triggerFailEvent(err),
          complete: (res) => this.$emit('complete', res),
        });
      },

      afterSelect(files) {
        this._trigger('select-change', {
          files: [...this.customFiles],
          currentSelectedFiles: [files],
        });
        this._trigger('add', { files });
        this.startUpload(files);
      },

      dragVibrate(e) {
        const { vibrateType } = e;
        const { draggable } = this;
        const dragVibrate = coalesce(draggable?.vibrate, true);
        const dragCollisionVibrate = draggable?.collisionVibrate;
        if ((dragVibrate && vibrateType === 'longPress') || (dragCollisionVibrate && vibrateType === 'touchMove')) {
          uni.vibrateShort({
            type: 'light',
          });
        }
      },

      dragStatusChange(e) {
        const { dragging } = e;
        this.dragging = dragging;
      },

      dragEnd(e) {
        const { dragCollisionList } = e;
        let files = [];
        if (dragCollisionList.length === 0) {
          files = this.customFiles;
        } else {
          files = dragCollisionList.reduce((list, item) => {
            const { realKey, data, fixed } = item;
            if (!fixed) {
              list[realKey] = {
                ...data,
              };
            }
            return list;
          }, []);
        }
        this.triggerDropEvent(files);
      },

      triggerDropEvent(files) {
        const { transition } = this;
        if (transition.backTransition) {
          const timer = setTimeout(() => {
            this.$emit('drop', { files });
            clearTimeout(timer);
          }, transition.duration);
        } else {
          this.$emit('drop', { files });
        }
      },
      getState() {
        return this.fakeState || {};
      },
      callMethod(...args) {
        return this[args[0]]?.(...args.slice(1));
      },
      parseEventDynamicCode,
      setDragItemClass(index, operation, val) {
        if (!this.dragItemClassList[index]) {
          this.dragItemClassList[index] = [];
        }
        const valList = Array.isArray(val) ? val : [val];
        if (operation === 'add') {
          this.dragItemClassList[index].push(...valList);
          return;
        }
        if (operation === 'remove') {
          this.dragItemClassList[index] = this.dragItemClassList[index].filter((item) => !valList.includes(item));
        }
      },
      getDragItemClass(index) {
        const { classPrefix, theme } = this;
        const itemClass = theme === 'list' ? `${classPrefix}__list-drag-item` : `${classPrefix}__drag-item`;
        return [itemClass, ...(this.dragItemClassList[index] || [])].join(' ');
      },
      setDragItemStyle(index, val) {
        if (!this.dragItemStyleList[index]) {
          this.dragItemStyleList[index] = [];
        }
        this.dragItemStyleList[index].push(val);
      },
      getDragItemStyle(index) {
        const { theme, column, transition } = this;
        const base = [
          // list 布局整行拖拽，宽度由样式表 __list-drag-item 控制（width: 100%）
          ...(theme === 'list' ? [] : [`width: ${100 / column}%`]),
          `--td-upload-drag-transition-duration: ${transition.duration}ms`,
          `--td-upload-drag-transition-timing-function: ${transition.timingFunction}`,
        ];

        return [...base, ...(this.dragItemStyleList[index] || [])].join(';');
      },
    },
  }),
};
</script>
<style scoped src="./upload.css"></style>
