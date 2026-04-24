Component({
  data: {
    singleAction: [{ text: '删除', className: 'btn delete-btn' }],
    multiActions: [
      { text: '收藏', className: 'btn favor-btn' },
      { text: '删除', className: 'btn delete-btn' },
    ],
  },

  methods: {
    showToast(title) {
      wx.showToast({ title, icon: 'none' });
    },

    onActionClick({ detail }) {
      this.showToast(detail.text);
    },

    // 插槽操作项正常点击
    onSlotTap(event) {
      this.showToast(event.currentTarget.dataset.action);
    },

    // 插槽写法全滑到底：detail 为 { source }
    onSlotFullSwipe({ detail }) {
      if (detail?.source) {
        this.showToast('删除');
      }
    },
  },
});
