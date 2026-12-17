/* eslint-disable no-template-curly-in-string */
// 文件有效，为国际化做准备
import '../npm/dayjs/esm/locale/ko';

export default {
  actionSheet: {
    cancel: '취소',
  },
  calendar: {
    confirm: '확인',
    title: '날짜 선택',
    weekdays: ['일', '월', '화', '수', '목', '금', '토'],
    monthTitle: '{year}년 {month}',
    months: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
  },
  cascader: {
    title: '제목',
    placeholder: '옵션 선택',
    filterPlaceholder: '검색',
    empty: '일치하는 항목이 없습니다',
  },
  dropdownMenu: {
    reset: '초기화',
    confirm: '확인',
  },
  dateTimePicker: {
    dayjsLocale: 'ko',
    title: '날짜 선택',
    cancel: '취소',
    confirm: '확인',
    format: 'YYYY-MM-DD HH:mm:ss',
    months: ['1월', '2월', '3월', '4월', '5월', '6월', '7월', '8월', '9월', '10월', '11월', '12월'],
    yearLabel: '년',
    monthLabel: '월',
    dateLabel: '일',
    hourLabel: '시',
    minuteLabel: '분',
    secondLabel: '초',
  },
  form: {
    errorMessage: {
      date: '올바른 ${name}을(를) 입력해 주세요',
      url: '올바른 ${name}을(를) 입력해 주세요',
      required: '${name}은(는) 필수 항목입니다',
      whitespace: '${name}은(는) 비워 둘 수 없습니다',
      max: '${name}은(는) ${validate}자를 초과할 수 없습니다(한글 1자는 2자로 계산)',
      min: '${name}은(는) ${validate}자 이상이어야 합니다(한글 1자는 2자로 계산)',
      len: '${name}은(는) 정확히 ${validate}자여야 합니다(한글 1자는 2자로 계산)',
      enum: '${name}은(는) ${validate} 중 하나여야 합니다',
      idcard: '올바른 ${name}을(를) 입력해 주세요',
      telnumber: '올바른 ${name}을(를) 입력해 주세요',
      pattern: '올바른 ${name}을(를) 입력해 주세요',
      validator: '${name}이(가) 요구 사항에 맞지 않습니다',
      boolean: '${name}은(는) 불리언 값이어야 합니다',
      number: '${name}은(는) 숫자여야 합니다',
    },
    colonText: ':',
  },
  picker: {
    cancel: '취소',
    confirm: '확인',
  },
  pullDownRefresh: {
    loadingTexts: ['당겨서 새로고침', '놓으면 새로고침', '새로고침 중...', '새로고침 완료'],
  },
  rate: {
    texts: ['나쁨', '실망', '보통', '만족', '최고'],
    valueText: '{value}점',
    noValueText: '점수 없음',
  },
  tabBar: {
    newsAriaLabel: '새 메시지가 있습니다',
    moreNewsAriaLabel: '메시지가 많습니다',
    haveMoreNewsAriaLabel: '메시지가 {value}+건 있습니다',
    haveNewsAriaLabel: '메시지가 {value}건 있습니다',
  },
  table: {
    empty: '데이터 없음',
    confirmText: '확인',
    resetText: '초기화',
    searchResultText: '"{result}" 검색 결과 {count}건',
    clearFilterResultButtonText: '필터 지우기',
    loadingText: '로딩 중입니다',
  },
  list: {
    loading: '로딩 중...',
    loadingMoreText: '클릭하여 더 보기',
    pulling: '당겨서 새로고침...',
    loosing: '놓으면 새로고침...',
    success: '새로고침 성공',
  },
  upload: {
    progress: {
      uploadingText: '업로드 중...',
      waitingText: '대기 중',
      failText: '실패했습니다',
      successText: '성공했습니다',
      reloadText: '다시 업로드',
    },
  },
  guide: {
    next: '다음',
    skip: '건너뛰기',
    finish: '완료',
    back: '뒤로',
  },
  comment: {
    collapsedText: '답글 펼치기',
    expandMoreText: '답글 더 보기',
    collapseText: '접기',
  },
  typography: {
    expandText: '더보기',
    collapseText: '접기',
    copiedText: '복사 성공',
  },
  qrcode: {
    expiredText: '만료됨',
    refreshText: '새로고침',
    scannedText: '스캔됨',
  },
  attachments: {
    status: {
      pending: '업로드 중...',
      fail: '업로드 실패',
    },
  },
  chatActionbar: {
    actionBar: {
      replay: '새로고침',
      copy: '복사',
      good: '좋아요',
      bad: '싫어요',
      share: '공유',
      quote: '인용',
    },
  },
  chatRecord: {
    holdToTalk: '길게 눌러 말하기',
    requestAuth: '마이크 권한을 허용해 주세요',
    releaseToCancel: '놓으면 취소',
    releaseToSend: '놓으면 전송, 위로 밀면 취소',
    cancelText: '취소',
    sendText: '전송',
    busyTip: '인식 중입니다. 잠시만 기다려 주세요…',
    recognizeFailTip: '음성 인식에 실패했습니다. 다시 시도해 주세요',
    missingPluginTip: '음성 인식 플러그인 WechatSI가 없습니다',
    authSettingFail: '녹음 권한 설정을 가져오지 못했습니다',
    openSettingFail: '설정을 열지 못했습니다',
    systemMicTitle: '마이크를 사용할 수 없습니다',
    systemMicContent:
      '휴대폰 시스템에서 "WeChat"의 마이크 권한이 꺼져 있는 것으로 감지되었습니다.\n\n' +
      '시스템 설정에서 활성화해 주세요:\n' +
      '- iOS: 설정 > WeChat > 마이크\n' +
      '- Android: 설정 > 앱 관리 > WeChat > 권한 > 마이크\n\n' +
      '활성화한 후 미니 프로그램으로 돌아가 다시 시도해 주세요.',
  },
  chatSender: {
    placeholder: '메시지를 입력하세요...',
    sendText: '보내기',
    stopText: '중지',
  },
  chatThinking: {
    status: {
      pending: '생각 중...',
      complete: '생각 완료',
      stop: '생각 중지',
    },
  },
};
