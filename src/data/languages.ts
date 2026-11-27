export type LanguageId = 'es' | 'en' | 'zh-cn' | 'zh-tw' | 'ja' | 'ko' | 'th';

export interface LanguageOption {
  id: LanguageId;
  shortLabel: string;
  name: string;
  nativeLabel: string;
  spaceLabel: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { id: 'es', shortLabel: 'ES', name: 'Español', nativeLabel: 'Español', spaceLabel: 'Español' },
  { id: 'en', shortLabel: 'EN', name: 'Inglés', nativeLabel: 'English', spaceLabel: 'English' },
  { id: 'zh-cn', shortLabel: '简中', name: 'Chino Simplificado', nativeLabel: '简体中文', spaceLabel: '拼音 · 简体' },
  { id: 'zh-tw', shortLabel: '繁台', name: 'Chino Tradicional (Taiwán)', nativeLabel: '繁體中文 (台灣)', spaceLabel: '台灣 · 繁體' },
  { id: 'ja', shortLabel: '日本語', name: 'Japonés', nativeLabel: '日本語', spaceLabel: '日本語' },
  { id: 'ko', shortLabel: '한국어', name: 'Coreano', nativeLabel: '한국어', spaceLabel: '한국어' },
  { id: 'th', shortLabel: 'ไทย', name: 'Tailandés', nativeLabel: 'ภาษาไทย', spaceLabel: 'ไทย' },
];

export interface RawKeyDef {
  id: string;
  label: string;
  value: string;
  colSpan?: number;
  kind?: 'char' | 'shift' | 'backspace' | 'mode' | 'emoji' | 'globe' | 'space' | 'enter';
  hint?: string;
}

const BOTTOM_ROW = (spaceLabel: string, isSymbol: boolean): RawKeyDef[] => [
  { id: 'MODE', label: isSymbol ? 'ABC' : '?123', value: 'MODE', kind: 'mode', colSpan: 1.35 },
  { id: 'GLOBE', label: 'Idioma', value: 'GLOBE', kind: 'globe', colSpan: 1.0 },
  { id: 'EMOJI_KEY', label: 'Emoji', value: 'EMOJI', kind: 'emoji', colSpan: 0.95 },
  { id: 'SPACE', label: spaceLabel, value: ' ', kind: 'space', colSpan: 3.9 },
  { id: 'DOT', label: '.', value: '.', kind: 'char', colSpan: 0.9, hint: '¿?' },
  { id: 'ENTER', label: 'Intro', value: '\n', kind: 'enter', colSpan: 1.55 },
];

export const SYMBOL_LAYOUT: RawKeyDef[][] = [
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((ch) => ({
    id: `SYM_${ch}`,
    label: ch,
    value: ch,
    kind: 'char',
  })),
  ['@', '#', '$', '%', '&', '-', '+', '(', ')', '/'].map((ch) => ({
    id: `SYM_${ch}`,
    label: ch,
    value: ch,
    kind: 'char',
  })),
  [
    { id: 'SYM_OPEN_Q', label: '¿', value: '¿', kind: 'char', colSpan: 1.2 },
    ...['*', '"', "'", ':', ';', '!', '?'].map((ch) => ({
      id: `SYM_${ch}`,
      label: ch,
      value: ch,
      kind: 'char' as const,
    })),
    { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.5 },
  ],
];

export function getLanguageRows(
  lang: LanguageId,
  isSymbolMode: boolean,
  isShift: boolean,
  showNumberRow: boolean
): RawKeyDef[][] {
  const langMeta = SUPPORTED_LANGUAGES.find((l) => l.id === lang) ?? SUPPORTED_LANGUAGES[0];

  if (isSymbolMode) {
    return [...SYMBOL_LAYOUT, BOTTOM_ROW(langMeta.spaceLabel, true)];
  }

  const numRow: RawKeyDef[] = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0'].map((n) => ({
    id: `NUM_${n}`,
    label: n,
    value: n,
    kind: 'char',
  }));

  let rows: RawKeyDef[][];

  if (lang === 'ko') {
    const row1 = isShift
      ? ['ㅃ', 'ㅉ', 'ㄸ', 'ㄲ', 'ㅆ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅒ', 'ㅖ']
      : ['ㅂ', 'ㅈ', 'ㄷ', 'ㄱ', 'ㅅ', 'ㅛ', 'ㅕ', 'ㅑ', 'ㅐ', 'ㅔ'];
    const row2 = ['ㅁ', 'ㄴ', 'ㅇ', 'ㄹ', 'ㅎ', 'ㅗ', 'ㅓ', 'ㅏ', 'ㅣ'];
    const row3 = ['ㅋ', 'ㅌ', 'ㅊ', 'ㅍ', 'ㅠ', 'ㅜ', 'ㅡ'];
    rows = [
      row1.map((ch, idx) => ({ id: `KO_${idx}`, label: ch, value: ch, kind: 'char' })),
      row2.map((ch, idx) => ({ id: `KO2_${idx}`, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: 'Mayús', value: 'SHIFT', kind: 'shift', colSpan: 1.4 },
        ...row3.map((ch, idx) => ({
          id: `KO3_${idx}`,
          label: ch,
          value: ch,
          kind: 'char' as const,
        })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.4 },
      ],
    ];
  } else if (lang === 'ja') {
    const row1 = ['あ', 'か', 'さ', 'た', 'な', 'は', 'ま', 'や', 'ら', 'わ'];
    const row2 = ['い', 'き', 'し', 'ち', 'に', 'ひ', 'み', 'り', 'を', 'ん'];
    const row3 = ['う', 'く', 'す', 'つ', 'ぬ', 'ふ', 'む'];
    rows = [
      row1.map((ch, i) => ({ id: `JA_${i}`, label: ch, value: ch, kind: 'char' })),
      row2.map((ch, i) => ({ id: `JA2_${i}`, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: '濁点', value: 'SHIFT', kind: 'shift', colSpan: 1.35 },
        ...row3.map((ch, i) => ({
          id: `JA3_${i}`,
          label: ch,
          value: ch,
          kind: 'char' as const,
        })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.45 },
      ],
    ];
  } else if (lang === 'zh-tw') {
    const row1 = isShift
      ? ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P']
      : ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ', 'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ', 'ㄍ', 'ㄎ'];
    const row2 = isShift
      ? ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'ˊ']
      : ['ㄏ', 'ㄐ', 'ㄑ', 'ㄒ', 'ㄓ', 'ㄔ', 'ㄕ', 'ㄖ', 'ㄗ', 'ㄘ'];
    const row3 = isShift
      ? ['Z', 'X', 'C', 'V', 'B', 'N', 'M']
      : ['ㄙ', 'ㄧ', 'ㄨ', 'ㄩ', 'ㄚ', 'ㄛ', 'ㄜ'];
    rows = [
      row1.map((ch, i) => ({ id: `TW_${i}`, label: ch, value: ch, kind: 'char' })),
      row2.map((ch, i) => ({ id: `TW2_${i}`, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: 'ABC', value: 'SHIFT', kind: 'shift', colSpan: 1.4 },
        ...row3.map((ch, i) => ({
          id: `TW3_${i}`,
          label: ch,
          value: ch,
          kind: 'char' as const,
        })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.4 },
      ],
    ];
  } else if (lang === 'th') {
    const row1 = isShift
      ? ['ฎ', 'ฑ', 'ธ', 'ณ', 'ญ', 'ฐ', 'ฤ', 'ฆ', 'ฏ', 'โ']
      : ['ๆ', 'ไ', 'ำ', 'พ', 'ะ', 'ั', 'ี', 'ร', 'น', 'ย'];
    const row2 = isShift
      ? ['ฤ', 'ฆ', 'ฏ', 'โ', 'ฌ', '็', '๋', 'ษ', 'ศ', 'ซ']
      : ['ฟ', 'ห', 'ก', 'ด', 'เ', '้', '่', 'า', 'ส', 'ว'];
    const row3 = isShift
      ? ['(', ')', 'ฉ', 'ฮ', '์', '?', 'ฒ']
      : ['ผ', 'ป', 'แ', 'อ', 'ิ', 'ื', 'ท'];
    rows = [
      row1.map((ch, i) => ({ id: `TH_${i}`, label: ch, value: ch, kind: 'char' })),
      row2.map((ch, i) => ({ id: `TH2_${i}`, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: 'Shift', value: 'SHIFT', kind: 'shift', colSpan: 1.4 },
        ...row3.map((ch, i) => ({
          id: `TH3_${i}`,
          label: ch,
          value: ch,
          kind: 'char' as const,
        })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.4 },
      ],
    ];
  } else if (lang === 'en' || lang === 'zh-cn') {
    const row1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
    const row2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
    const row3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];
    rows = [
      row1.map((ch, idx) => ({
        id: ch,
        label: ch,
        value: ch,
        kind: 'char',
        hint: String((idx + 1) % 10),
      })),
      row2.map((ch) => ({ id: ch, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: 'Mayús', value: 'SHIFT', kind: 'shift', colSpan: 1.45 },
        ...row3.map((ch) => ({ id: ch, label: ch, value: ch, kind: 'char' as const })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.45 },
      ],
    ];
  } else {
    const row1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
    const row2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', 'Ñ'];
    const row3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];
    rows = [
      row1.map((ch, idx) => ({
        id: ch,
        label: ch,
        value: ch,
        kind: 'char',
        hint: String((idx + 1) % 10),
      })),
      row2.map((ch) => ({ id: ch, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: 'Mayús', value: 'SHIFT', kind: 'shift', colSpan: 1.4 },
        ...row3.map((ch) => ({ id: ch, label: ch, value: ch, kind: 'char' as const })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.4 },
      ],
    ];
  }

  const finalRows = showNumberRow ? [numRow, ...rows] : rows;
  return [...finalRows, BOTTOM_ROW(langMeta.spaceLabel, false)];
}

// Real Hangul 2-set (두벌식) Jamo composition helper
const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];
const JUNGSEONG = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
];
const JONGSEONG = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

function getHangulInitialChoseong(ch: string): string | null {
  if (!ch) return null;
  if (CHOSEONG.includes(ch)) return ch;
  const code = ch.charCodeAt(0);
  if (code >= 0xac00 && code <= 0xd7a3) {
    const choIdx = Math.floor((code - 0xac00) / (21 * 28));
    return CHOSEONG[choIdx] ?? null;
  }
  return null;
}

export function composeKoreanInput(prevText: string, jamo: string): string {
  if (!prevText) return jamo;
  const lastChar = prevText[prevText.length - 1];
  const lastCode = lastChar.charCodeAt(0);
  const vIdx = JUNGSEONG.indexOf(jamo);
  const cIdx = CHOSEONG.indexOf(jamo);

  // Case 1: previous char is standalone Choseong consonant + incoming Jungseong vowel -> Hangul syllable
  const prevCho = CHOSEONG.indexOf(lastChar);
  if (prevCho !== -1 && vIdx !== -1) {
    const syllable = String.fromCharCode(0xac00 + prevCho * 21 * 28 + vIdx * 28);
    return prevText.slice(0, -1) + syllable;
  }

  // Case 2: previous char is Hangul syllable (0xAC00..0xD7A3)
  if (lastCode >= 0xac00 && lastCode <= 0xd7a3) {
    const offset = lastCode - 0xac00;
    const cho = Math.floor(offset / (21 * 28));
    const jung = Math.floor((offset % (21 * 28)) / 28);
    const jong = offset % 28;

    // Add Jongseong final consonant if syllable currently has no final consonant
    if (jong === 0 && cIdx !== -1) {
      const jongIndex = JONGSEONG.indexOf(jamo);
      if (jongIndex > 0) {
        const updated = String.fromCharCode(0xac00 + cho * 21 * 28 + jung * 28 + jongIndex);
        return prevText.slice(0, -1) + updated;
      }
    }

    // If syllable already has Jongseong and a vowel comes next, split Jongseong into new Choseong!
    if (jong > 0 && vIdx !== -1) {
      const jongChar = JONGSEONG[jong];
      const nextCho = CHOSEONG.indexOf(jongChar);
      if (nextCho !== -1) {
        const strippedPrev = String.fromCharCode(0xac00 + cho * 21 * 28 + jung * 28);
        const nextSyl = String.fromCharCode(0xac00 + nextCho * 21 * 28 + vIdx * 28);
        return prevText.slice(0, -1) + strippedPrev + nextSyl;
      }
    }
  }

  return prevText + jamo;
}

const KOREAN_WORDS = [
  '안녕하세요', '안녕', '감사합니다', '사랑해요', '사랑', '좋아요', '지금', '여기', '어디',
  '오늘', '내일', '시간', '친구', '한국', '한국어', '서울', '부산', '커피', '음악', '사진',
  '보고싶어요', '잘자요', '화이팅', '대박', '진짜', '정말', '괜찮아요', '미안해요',
  '고마워요', '반가워요', '맛있어요', '행복해요', '투명키보드', '무지개빛', '빛나다',
  '네', '아니요', '뭐해요', '가자', '집에가자', '날씨', '바다', '별빛', '꿈', '천사',
  '컴퓨터', '스마트폰', '키보드', '카메라', '파란색', '빨간색', '노란색', '하늘',
  '초록색', '토요일', '일요일', '월요일', '학교', '숙제', '게임', '유튜브',
];

const KOREAN_VOWEL_HINTS: Record<string, [string, string, string]> = {
  'ㅏ': ['아침', '사랑', '바다'],
  'ㅓ': ['어디', '서울', '저녁'],
  'ㅗ': ['오늘', '고마워요', '좋아요'],
  'ㅜ': ['우리', '무지개', '부산'],
  'ㅡ': ['음악', '그냥', '느낌'],
  'ㅣ': ['지금', '시간', '친구'],
  'ㅐ': ['내일', '대박', '행복해요'],
  'ㅔ': ['게임', '네', '세상'],
  'ㅑ': ['야경', '안녕', '약속'],
  'ㅕ': ['여기', '여행', '여름'],
  'ㅛ': ['요즘', '요리', '좋아요'],
  'ㅠ': ['유튜브', '우유', '뉴스'],
};

const PINYIN_SIMPLIFIED: Record<string, [string, string, string]> = {
  n: ['你', '你好', '那'],
  ni: ['你', '你们', '你好'],
  nihao: ['你好', '你好吗', '你们好'],
  h: ['好', '和', '很'],
  ha: ['好', '哈', '海'],
  hao: ['好', '好的', '好看'],
  w: ['我', '我们', '问'],
  wo: ['我', '我们', '我的'],
  z: ['在', '中', '这'],
  zh: ['中', '这', '知'],
  zhong: ['中国', '中文', '中间'],
  g: ['光', '高', '国'],
  gu: ['国', '光', '古'],
  guang: ['光', '流光', '光明'],
  j: ['键', '今', '家'],
  ji: ['机', '几', '极'],
  jian: ['键盘', '见', '简单'],
  p: ['盘', '漂', '朋'],
  pa: ['盘', '怕', '爬'],
  pan: ['盘', '盼', '判'],
  x: ['谢', '喜', '小'],
  xi: ['喜欢', '西', '洗'],
  xie: ['谢谢', '写', '些'],
  a: ['爱', '啊', '安'],
  ai: ['爱', '爱你', '可爱'],
  s: ['色', '是', '说'],
  se: ['色彩', '色', '颜色'],
  c: ['彩', '从', '才'],
  ca: ['彩', '擦', '猜'],
  cai: ['彩色', '才', '猜'],
  l: ['亮', '来', '蓝'],
  li: ['里', '力', '丽'],
  liang: ['亮', '闪亮', '漂亮'],
  m: ['明', '美', '没'],
  t: ['透', '天', '他'],
  tou: ['透明', '透亮', '透'],
  k: ['看', '快', '开'],
  d: ['的', '大', '对'],
  b: ['不', '白', '吧'],
  f: ['发', '风', '放'],
  q: ['去', '请', '七'],
  y: ['有', '一', '月'],
  r: ['人', '日', '热'],
  o: ['哦', '欧', '偶'],
  e: ['嗯', '饿', '鹅'],
  u: ['无', '五', '物'],
  i: ['一', '以', '意'],
};

const CHINESE_NEXT_WORD: Record<string, [string, string, string]> = {
  你: ['好', '们', '在干嘛'],
  好: ['的', '看', '玩'],
  我: ['们', '喜欢', '知道'],
  谢: ['谢', '谢你', '意'],
  透: ['明', '明键盘', '亮'],
  光: ['彩', '芒', '影'],
  台: ['灣', '北', '中'],
  臺: ['灣', '北', '南'],
};

const ZHUYIN_TRADITIONAL: Record<string, [string, string, string]> = {
  'ㄅ': ['不', '白', '寶'],
  'ㄆ': ['漂', '朋', '盤'],
  'ㄇ': ['沒', '美', '明'],
  'ㄈ': ['飛', '風', '放'],
  'ㄉ': ['的', '大', '對'],
  'ㄊ': ['臺灣', '台灣', '透明'],
  'ㄋ': ['你好', '妳好', '那'],
  'ㄌ': ['亮', '流光', '藍'],
  'ㄍ': ['光', '國', '高'],
  'ㄎ': ['看', '快', '開'],
  'ㄏ': ['好', '很', '和'],
  'ㄐ': ['鍵盤', '今天', '精'],
  'ㄑ': ['去', '請', '清'],
  'ㄒ': ['謝謝', '喜歡', '小'],
  'ㄓ': ['這', '知', '真'],
  'ㄔ': ['吃', '出', '長'],
  'ㄕ': ['是', '時', '閃'],
  'ㄖ': ['人', '日', '熱'],
  'ㄗ': ['在', '早', '自'],
  'ㄘ': ['彩', '才', '猜'],
  'ㄙ': ['色', '思', '四'],
  'ㄧ': ['一', '一起', '意'],
  'ㄨ': ['我', '我們', '灣'],
  'ㄩ': ['雨', '月', '語'],
  'ㄚ': ['啊', '阿', '安'],
  'ㄛ': ['喔', '哦', '歐'],
  'ㄜ': ['餓', '額', '惡'],
  ni: ['妳好', '你好', '呢'],
  tai: ['臺灣', '台灣', '台北'],
  wan: ['灣', '晚安', '萬'],
  hao: ['好', '好的', '好看'],
};

const JAPANESE_WORDS = [
  'ありがとう', 'ありがとうございます', '愛してる', '青空', '明日',
  'おはよう', 'こんにちは', 'こんばんは', 'おやすみ', 'これ', '心',
  'きれい', '気持ち', '輝き', '今日', 'すごい', 'すみません',
  '日本語', '日本', '虹色', '透明', '透明キーボード', '友達', '天気', '東京',
  '大好き', '楽しい', '手', '光', '人', '日', '毎日', '写真', '音楽',
  'かわいい', 'かっこ', 'わかる', '私', '夜', '夢', '星', '海', '山',
  'いってきます', 'おかえり', 'ただいま', 'いいね', '最高',
];

const JAPANESE_SUGGESTIONS: Record<string, [string, string, string]> = {
  あ: ['ありがとう', '明日', '青空'],
  か: ['かわいい', '輝き', '風'],
  さ: ['最高', '桜', '写真'],
  た: ['楽しい', 'ただいま', '太陽'],
  な: ['なんで', '夏', '名前'],
  は: ['おはよう', '春', '花'],
  ま: ['毎日', 'またね', '待って'],
  や: ['やった', '優しい', '山'],
  ら: ['来週', '楽', 'ライト'],
  わ: ['わかる', '私', '笑い'],
  い: ['いいね', 'いま', 'いってきます'],
  き: ['きれい', '気持ち', '今日'],
  し: ['写真', '仕事', '白'],
  ち: ['ちょっと', '地図', '力'],
  に: ['日本語', '虹色', '日本'],
  ひ: ['光', '人', '秘密'],
  み: ['みんな', '未来', '水'],
  り: ['理由', '料理', '旅行'],
  を: ['を見る', 'をする', 'を使う'],
  ん: ['うん', 'みんな', 'こんばんは'],
  う: ['海', '嬉しい', '歌'],
  く: ['雲', '車', '暗い'],
  す: ['すごい', 'すみません', '好き'],
  つ: ['月', '次', '作る'],
  ぬ: ['ぬいぐるみ', 'ぬくもり', '布'],
  ふ: ['冬', '二人', '不思議'],
  む: ['紫', '無理', '昔'],
  こ: ['こんにちは', 'こんばんは', '心'],
  て: ['天気', '手', 'テレビ'],
  と: ['透明', '友達', '東京'],
};

const THAI_WORDS = [
  'สวัสดี', 'สวัสดีครับ', 'สวัสดีค่ะ', 'ขอบคุณ', 'สบายดี', 'รักนะ', 'สวยมาก',
  'น่ารัก', 'เพื่อน', 'เวลา', 'วันนี้', 'พรุ่งนี้', 'กรุงเทพ', 'อาหาร', 'เพลง',
  'ไฟนีออน', 'แสงสีรุ้ง', 'โปร่งใส', 'คีย์บอร์ด', 'ภาษาไทย', 'ดีใจ', 'คิดถึง',
  'ใช่เลย', 'ไม่เป็นไร', 'ยอดเยี่ยม', 'ทดสอบ', 'พิมพ์เร็ว', 'ปลอดภัย',
];

export function getMultilingualSuggestions(
  lang: LanguageId,
  text: string,
  spanishFallback: [string, string, string]
): [string, string, string] {
  const tokens = text.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const lastToken = tokens[tokens.length - 1] ?? '';
  const tailChar = text.slice(-1);

  if (lang === 'en') {
    if (!lastToken || text.endsWith(' ')) {
      return ['transparent', 'iridescent', 'keyboard'];
    }
    const enPool = [
      'hello',
      'transparent',
      'iridescent',
      'keyboard',
      'floating',
      'haptic',
      'bright',
      'glow',
      'prism',
      'aurora',
      'crystal',
      'android',
      'privacy',
      'thanks',
      'awesome',
      'message',
      'search',
    ];
    const hits = enPool.filter((w) => w.startsWith(lastToken) && w !== lastToken).slice(0, 3);
    return [hits[0] ?? 'transparent', hits[1] ?? 'keyboard', hits[2] ?? 'glow'];
  }

  if (lang === 'zh-cn') {
    if (tailChar && CHINESE_NEXT_WORD[tailChar]) {
      return CHINESE_NEXT_WORD[tailChar];
    }
    // Check longest pinyin suffix match first (e.g. nihao, zhong, xie, ni, n)
    const keys = Object.keys(PINYIN_SIMPLIFIED).sort((a, b) => b.length - a.length);
    for (const py of keys) {
      if (lastToken.endsWith(py)) return PINYIN_SIMPLIFIED[py];
    }
    return ['你好', '透明键盘', '流光'];
  }

  if (lang === 'zh-tw') {
    if (tailChar && ZHUYIN_TRADITIONAL[tailChar]) return ZHUYIN_TRADITIONAL[tailChar];
    if (tailChar && CHINESE_NEXT_WORD[tailChar]) return CHINESE_NEXT_WORD[tailChar];
    const keys = Object.keys(ZHUYIN_TRADITIONAL).sort((a, b) => b.length - a.length);
    for (const py of keys) {
      if (lastToken.endsWith(py)) return ZHUYIN_TRADITIONAL[py];
    }
    return ['臺灣', '透明鍵盤', '流光'];
  }

  if (lang === 'ja') {
    if (lastToken && !text.endsWith(' ')) {
      const prefixHits = JAPANESE_WORDS.filter((w) => w.startsWith(lastToken) || w.startsWith(tailChar)).slice(0, 3);
      if (prefixHits.length === 3) return [prefixHits[0], prefixHits[1], prefixHits[2]];
      if (tailChar && JAPANESE_SUGGESTIONS[tailChar]) {
        const merged = Array.from(new Set([...prefixHits, ...JAPANESE_SUGGESTIONS[tailChar]]));
        return [merged[0], merged[1], merged[2]];
      }
      if (prefixHits.length > 0) {
        return [
          prefixHits[0],
          prefixHits[1] ?? 'ありがとう',
          prefixHits[2] ?? '透明キーボード',
        ];
      }
    }
    if (tailChar && JAPANESE_SUGGESTIONS[tailChar]) return JAPANESE_SUGGESTIONS[tailChar];
    return ['こんにちは', 'ありがとう', '透明キーボード'];
  }

  if (lang === 'ko') {
    if (lastToken && !text.endsWith(' ')) {
      // 1. Direct syllable/prefix match (e.g., "안" -> "안녕하세요", "안녕", "안부")
      const exactHits = KOREAN_WORDS.filter((w) => w.startsWith(lastToken));
      // 2. Match by initial Choseong Jamo of the first char of lastToken or tailChar
      const activeJamo = getHangulInitialChoseong(tailChar) ?? getHangulInitialChoseong(lastToken[0]);
      const jamoHits = activeJamo
        ? KOREAN_WORDS.filter((w) => getHangulInitialChoseong(w[0]) === activeJamo)
        : [];
      const vowelHints = KOREAN_VOWEL_HINTS[tailChar] ?? [];

      const combined = Array.from(
        new Set([...exactHits, ...jamoHits, ...vowelHints, '안녕하세요', '투명키보드', '무지개빛'])
      );
      return [combined[0], combined[1], combined[2]];
    }
    return ['안녕하세요', '감사합니다', '투명키보드'];
  }

  if (lang === 'th') {
    if (lastToken && !text.endsWith(' ')) {
      const hits = THAI_WORDS.filter(
        (w) => w.startsWith(lastToken) || (tailChar && w.includes(tailChar))
      );
      const combined = Array.from(
        new Set([...hits, 'สวัสดี', 'คีย์บอร์ดโปร่งใส', 'แสงสีรุ้ง'])
      );
      return [combined[0], combined[1], combined[2]];
    }
    return ['สวัสดี', 'คีย์บอร์ดโปร่งใส', 'แสงสีรุ้ง'];
  }

  return spanishFallback;
}
