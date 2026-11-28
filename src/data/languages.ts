export type LanguageId = 'es' | 'en' | 'zh-cn' | 'zh-tw' | 'ja' | 'ko' | 'th';

export type KoreanDialectId = 'all' | 'seoul' | 'busan' | 'jeju';

export interface KoreanDialectOption {
  id: KoreanDialectId;
  name: string;
  nativeLabel: string;
  badge: string;
}

export const KOREAN_DIALECTS: KoreanDialectOption[] = [
  { id: 'all', name: 'Todos (Mixto)', nativeLabel: '전체 통합', badge: 'MIX' },
  { id: 'seoul', name: 'Seúl (Estándar)', nativeLabel: '서울 표준어', badge: 'SEOUL' },
  { id: 'busan', name: 'Busan (Gyeongsang)', nativeLabel: '부산 사투리', badge: 'BUSAN' },
  { id: 'jeju', name: 'Jeju (Isla Jeju)', nativeLabel: '제주 방언', badge: 'JEJU' },
];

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
      row1.map((ch, idx) => ({ id: `KO_${idx}`, label: ch, value: ch, kind: 'char', hint: String((idx + 1) % 10) })),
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
      row1.map((ch, i) => ({ id: `JA_${i}`, label: ch, value: ch, kind: 'char', hint: String((i + 1) % 10) })),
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
      ? ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']
      : ['ㄅ', 'ㄆ', 'ㄇ', 'ㄈ', 'ㄉ', 'ㄊ', 'ㄋ', 'ㄌ', 'ㄍ', 'ㄎ'];
    const row2 = isShift
      ? ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l', 'ˊ']
      : ['ㄏ', 'ㄐ', 'ㄑ', 'ㄒ', 'ㄓ', 'ㄔ', 'ㄕ', 'ㄖ', 'ㄗ', 'ㄘ'];
    const row3 = isShift
      ? ['z', 'x', 'c', 'v', 'b', 'n', 'm']
      : ['ㄙ', 'ㄧ', 'ㄨ', 'ㄩ', 'ㄚ', 'ㄛ', 'ㄜ'];
    rows = [
      row1.map((ch, i) => ({ id: `TW_${i}`, label: ch, value: ch, kind: 'char', hint: String((i + 1) % 10) })),
      row2.map((ch, i) => ({ id: `TW2_${i}`, label: ch, value: ch, kind: 'char' })),
      [
        { id: 'SHIFT', label: isShift ? '注音' : 'ABC', value: 'SHIFT', kind: 'shift', colSpan: 1.4 },
        ...row3.map((ch, i) => ({
          id: `TW3_${i}`,
          label: ch,
          value: ch,
          kind: 'char' as const,
        })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.4 },
      ],
    ];
  } else if (lang === 'zh-cn') {
    const row1 = isShift
      ? ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p']
      : ['手', '田', '水', '口', '廿', '卜', '山', '戈', '人', '心'];
    const row2 = isShift
      ? ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l']
      : ['日', '尸', '木', '火', '土', '竹', '十', '大', '中'];
    const row3 = isShift
      ? ['z', 'x', 'c', 'v', 'b', 'n', 'm']
      : ['重', '难', '金', '女', '月', '弓', '一'];
    const h1 = ['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'];
    const h2 = ['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'];
    const h3 = ['Z', 'X', 'C', 'V', 'B', 'N', 'M'];
    rows = [
      row1.map((ch, idx) => ({
        id: `ZH_${idx}`,
        label: ch,
        value: ch,
        kind: 'char',
        hint: isShift ? String((idx + 1) % 10) : h1[idx],
      })),
      row2.map((ch, idx) => ({
        id: `ZH2_${idx}`,
        label: ch,
        value: ch,
        kind: 'char',
        hint: isShift ? undefined : h2[idx],
      })),
      [
        { id: 'SHIFT', label: isShift ? '汉字' : '拼音', value: 'SHIFT', kind: 'shift', colSpan: 1.45 },
        ...row3.map((ch, idx) => ({
          id: `ZH3_${idx}`,
          label: ch,
          value: ch,
          kind: 'char' as const,
          hint: isShift ? undefined : h3[idx],
        })),
        { id: 'BACKSPACE', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', colSpan: 1.45 },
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
      row1.map((ch, i) => ({ id: `TH_${i}`, label: ch, value: ch, kind: 'char', hint: String((i + 1) % 10) })),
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
  } else if (lang === 'en') {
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

// Full Hangul 2-BulSik (두벌식) composition + compound vowels + double finals + Jamo decomposition
export const CHOSEONG = [
  'ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];
export const JUNGSEONG = [
  'ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ',
  'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ',
];
export const JONGSEONG = [
  '', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ',
  'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ',
  'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ',
];

const COMPOUND_VOWELS: Record<string, Record<string, string>> = {
  'ㅏ': { 'ㅣ': 'ㅐ' },
  'ㅓ': { 'ㅣ': 'ㅔ' },
  'ㅑ': { 'ㅣ': 'ㅒ' },
  'ㅕ': { 'ㅣ': 'ㅖ' },
  'ㅗ': { 'ㅏ': 'ㅘ', 'ㅐ': 'ㅙ', 'ㅣ': 'ㅚ' },
  'ㅜ': { 'ㅓ': 'ㅝ', 'ㅔ': 'ㅞ', 'ㅣ': 'ㅟ' },
  'ㅡ': { 'ㅣ': 'ㅢ' },
};

const COMPOUND_FINALS: Record<string, Record<string, string>> = {
  'ㄱ': { 'ㅅ': 'ㄳ' },
  'ㄴ': { 'ㅈ': 'ㄵ', 'ㅎ': 'ㄶ' },
  'ㄹ': { 'ㄱ': 'ㄺ', 'ㅁ': 'ㄻ', 'ㅂ': 'ㄼ', 'ㅅ': 'ㄽ', 'ㅌ': 'ㄾ', 'ㅍ': 'ㄿ', 'ㅎ': 'ㅀ' },
  'ㅂ': { 'ㅅ': 'ㅄ' },
};

export const SPLIT_COMPOUND_FINAL: Record<string, [string, string]> = {
  'ㄳ': ['ㄱ', 'ㅅ'],
  'ㄵ': ['ㄴ', 'ㅈ'],
  'ㄶ': ['ㄴ', 'ㅎ'],
  'ㄺ': ['ㄹ', 'ㄱ'],
  'ㄻ': ['ㄹ', 'ㅁ'],
  'ㄼ': ['ㄹ', 'ㅂ'],
  'ㄽ': ['ㄹ', 'ㅅ'],
  'ㄾ': ['ㄹ', 'ㅌ'],
  'ㄿ': ['ㄹ', 'ㅍ'],
  'ㅀ': ['ㄹ', 'ㅎ'],
  'ㅄ': ['ㅂ', 'ㅅ'],
};

const SPLIT_COMPOUND_VOWEL: Record<string, [string, string]> = {
  'ㅘ': ['ㅗ', 'ㅏ'],
  'ㅙ': ['ㅗ', 'ㅐ'],
  'ㅚ': ['ㅗ', 'ㅣ'],
  'ㅝ': ['ㅜ', 'ㅓ'],
  'ㅞ': ['ㅜ', 'ㅔ'],
  'ㅟ': ['ㅜ', 'ㅣ'],
  'ㅢ': ['ㅡ', 'ㅣ'],
};

export function decomposeHangulToJamo(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const cho = Math.floor(offset / (21 * 28));
      const jung = Math.floor((offset % (21 * 28)) / 28);
      const jong = offset % 28;
      const choChar = CHOSEONG[cho] ?? '';
      const jungChar = JUNGSEONG[jung] ?? '';
      const vParts = SPLIT_COMPOUND_VOWEL[jungChar];
      out += choChar + (vParts ? vParts[0] + vParts[1] : jungChar);
      if (jong > 0) {
        const jongChar = JONGSEONG[jong] ?? '';
        const fParts = SPLIT_COMPOUND_FINAL[jongChar];
        out += fParts ? fParts[0] + fParts[1] : jongChar;
      }
    } else {
      out += ch;
    }
  }
  return out;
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
    const currentVowel = JUNGSEONG[jung];

    // 2a. Compound vowel when no final consonant yet (ㅗ+ㅏ=ㅘ, ㅜ+ㅓ=ㅝ, etc.)
    if (jong === 0 && vIdx !== -1 && COMPOUND_VOWELS[currentVowel]?.[jamo]) {
      const mergedV = JUNGSEONG.indexOf(COMPOUND_VOWELS[currentVowel][jamo]);
      if (mergedV !== -1) {
        const updated = String.fromCharCode(0xac00 + cho * 21 * 28 + mergedV * 28);
        return prevText.slice(0, -1) + updated;
      }
    }

    // 2b. Add Jongseong final consonant if syllable currently has no final consonant
    if (jong === 0 && cIdx !== -1) {
      const jongIndex = JONGSEONG.indexOf(jamo);
      if (jongIndex > 0) {
        const updated = String.fromCharCode(0xac00 + cho * 21 * 28 + jung * 28 + jongIndex);
        return prevText.slice(0, -1) + updated;
      }
    }

    // 2c. Compound Jongseong final consonant (ㄹ+ㄱ=ㄺ, ㄴ+ㅈ=ㄵ, etc.)
    if (jong > 0 && cIdx !== -1) {
      const currentFinal = JONGSEONG[jong];
      const mergedFinal = COMPOUND_FINALS[currentFinal]?.[jamo];
      if (mergedFinal) {
        const mergedJongIdx = JONGSEONG.indexOf(mergedFinal);
        if (mergedJongIdx > 0) {
          const updated = String.fromCharCode(0xac00 + cho * 21 * 28 + jung * 28 + mergedJongIdx);
          return prevText.slice(0, -1) + updated;
        }
      }
    }

    // 2d. If syllable already has Jongseong and a vowel comes next, split Jongseong into new Choseong!
    if (jong > 0 && vIdx !== -1) {
      const jongChar = JONGSEONG[jong];
      const compoundParts = SPLIT_COMPOUND_FINAL[jongChar];
      if (compoundParts) {
        const keepJongIdx = JONGSEONG.indexOf(compoundParts[0]);
        const nextChoIdx = CHOSEONG.indexOf(compoundParts[1]);
        if (keepJongIdx > 0 && nextChoIdx !== -1) {
          const updatedPrev = String.fromCharCode(0xac00 + cho * 21 * 28 + jung * 28 + keepJongIdx);
          const nextSyl = String.fromCharCode(0xac00 + nextChoIdx * 21 * 28 + vIdx * 28);
          return prevText.slice(0, -1) + updatedPrev + nextSyl;
        }
      } else {
        const nextCho = CHOSEONG.indexOf(jongChar);
        if (nextCho !== -1) {
          const strippedPrev = String.fromCharCode(0xac00 + cho * 21 * 28 + jung * 28);
          const nextSyl = String.fromCharCode(0xac00 + nextCho * 21 * 28 + vIdx * 28);
          return prevText.slice(0, -1) + strippedPrev + nextSyl;
        }
      }
    }
  }

  return prevText + jamo;
}

const KO_WORDS_SEOUL = [
  // Single-syllable & double-consonant (Choseong + Batchim) builds: ㅇㅇ -> 응, 용, 영, 양, 왕, 잉, 웅, 이
  '이', '용', '응', '영', '양', '왕', '잉', '웅', '엉', '옹', '앙', '아', '어', '오', '우', '으', '야', '여', '요', '유', '에', '애', '와', '위',
  '국', '곡', '각', '공', '강', '꿈', '꽃', '길', '눈', '난', '날', '달', '돌', '땀', '말', '물', '맘', '몸', '밤', '밥', '봄', '빛', '별',
  '산', '손', '숨', '신', '성', '상', '생', '안', '인', '일', '잠', '집', '정', '진', '장', '중', '천', '책', '참', '큰', '하', '해', '형', '향', '힘',
  // Ultra-frequent 1-2 syllable & core greetings + repeated Choseong combos (ㅇㅇ, ㄱㄱ, ㅅㅅ, ㅎㅎ, ㅋㅋ, ㅂㅂ, ㅈㅈ, ㅁㅁ, ㄴㄴ, ㄷㄷ)
  '안녕', '안녕하세요', '안녕히', '감사', '감사합니다', '감사해요', '고마워', '고마워요',
  '우유', '아이', '이유', '영원', '여유', '오이', '응응', '아우', '안아', '어여', '이용', '이야기', '연예인',
  '예상', '약속', '일상', '안심', '웃음', '역사', '예술', '인정', '요즘', '우정', '오전', '유행', '여행', '영혼', '용기', '응원',
  '꼭', '가까워', '궁금', '고고', '가끔', '건강', '공감', '거기', '고기', '구경', '감각', '공간',
  '세상', '순서', '사실', '소식', '식사', '상상', '선물', '사진', '사람', '사랑', '시간', '사용',
  '사랑해', '사랑해요', '사랑합니다', '사랑스럽다', '사람들', '시작',
  'ㅎㅎㅎ', '하하하', '행복', '행복해', '행복해요', '화이팅', '환영해요', '확인', '호호', '하늘', '하나',
  'ㅋㅋㅋ', '코코아', '키보드', '커피', '카메라', '컴퓨터', '쿠키',
  '바보', '부분', '비빔밥', '반가워', '반가워요', '보고싶어', '보고싶어요', '부산', '바다', '바람', '별빛',
  '자주', '존중', '진짜', '정말', '정답', '집중', '집에가자', '잘자요', '잘지내요', '잠깐', '재미있어', '재미있어요',
  '마음', '미소', '무지개', '무지개빛', '미안', '미안해', '미안해요', '만나서', '맛있어', '맛있어요', '모모', '메모',
  '누나', '눈물', '나눔', '네', '너', '나', '나는', '내가', '아니', '아니요', '아침', '아름다워', '아프다',
  '도착', '다정', '대단해', '두근두근',
  '좋아', '좋아요', '좋은', '좋다', '지금', '오늘', '내일', '어제',
  '어디', '언제', '어떻게', '여기', '저기', '우리', '엄마', '아빠', '가족',
  '친구', '천사', '최고', '최신', '한국', '한국어', '학교', '함께',
  '빛나다', '비', '구름', '불', '빵', '차', '과일',
  '뭐해', '뭐해요', '무슨', '괜찮아', '괜찮아요', '귀여워', '귀엽다', '고생', '기분', '기다려', '계속', '공부',
  '투명', '투명키보드', '스마트폰', '사진기', '음악', '노래',
  '예쁘다', '예뻐요', '멋지다', '멋져요', '완벽해', '대박', '최고야', '신나요',
  '서울', '제주도', '인천', '대구', '날씨', '맑음', '여름', '겨울', '가을',
  '생일', '선생님', '학생', '일요일', '월요일', '화요일', '수요일',
  '목요일', '금요일', '토요일', '주말', '휴가', '게임', '유튜브', '영화', '드라마',
  '파란색', '빨간색', '노란색', '초록색', '보라색', '하얀색', '검은색', '금색', '은색',
  '가자', '가다', '오다', '자다', '먹다', '마시다', '보다', '듣다', '말하다', '쓰다',
  '읽다', '알다', '모르다', '있다', '없다', '하다', '되다', '크다', '작다', '많다', '빠르다',
  '누구', '무엇', '얼마', '왜', '그래', '그렇구나', '글쎄요', '물론', '당연히', '잠시만요',
  '사랑해요❤️', '축하해요', '수고했어요', '조심해요', '화이팅!',
];

const KO_WORDS_BUSAN = [
  '뭐하노', '밥뭇나', '억수로', '맞제', '단디', '와이라노', '아이가', '살아있네',
  '고맙데이', '사랑한데이', '괜찮데이', '알았다카이', '오데가노', '잘자래이',
  '멋지네예', '기다려보소', '가시나', '머스마', '이거보소', '마', '그라모',
  '짜증나네', '니가', '내한테', '진짜가', '어데고', '부산', '해운대', '광안리',
];

const KO_WORDS_JEJU = [
  '혼저옵서예', '하영', '맨도롱또똣', '폭싹속았수다', '어드레감수광', '무사',
  '곱닥하다', '놀당갑서', '잘도', '경허우꽈', '밥먹었수과', '사랑햄수다',
  '고맙수다', '반갑수다', '하르방', '할망', '삼춘', '바당', '오름', '한라산',
  '제주도', '감귤', '이시돌', '느영나영', '펜안하우꽈',
];

export const KOREAN_WORDS = Array.from(new Set([...KO_WORDS_SEOUL, ...KO_WORDS_BUSAN, ...KO_WORDS_JEJU]));

export function getKoreanWordPool(dialect: KoreanDialectId = 'all'): string[] {
  if (dialect === 'seoul') return Array.from(new Set([...KO_WORDS_SEOUL, ...KO_WORDS_BUSAN, ...KO_WORDS_JEJU]));
  if (dialect === 'busan') return Array.from(new Set([...KO_WORDS_BUSAN, ...KO_WORDS_SEOUL, ...KO_WORDS_JEJU]));
  if (dialect === 'jeju') return Array.from(new Set([...KO_WORDS_JEJU, ...KO_WORDS_SEOUL, ...KO_WORDS_BUSAN]));
  return KOREAN_WORDS;
}

export function extractHangulChoseong(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const choIdx = Math.floor((code - 0xac00) / (21 * 28));
      out += CHOSEONG[choIdx] ?? '';
    } else if (CHOSEONG.includes(ch)) {
      out += ch;
    }
  }
  return out;
}

/**
 * Extracts BOTH initial Choseong AND final Batchim (Jongseong) consonants per Hangul syllable,
 * e.g. "응" -> "ㅇㅇ", "용" -> "ㅇㅇ", "영" -> "ㅇㅇ", "안녕" -> "ㅇㄴㄴㅇ", "국" -> "ㄱㄱ".
 */
export function extractHangulConsonantSkeleton(text: string): string {
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 0xac00 && code <= 0xd7a3) {
      const offset = code - 0xac00;
      const choIdx = Math.floor(offset / (21 * 28));
      const jongIdx = offset % 28;
      out += CHOSEONG[choIdx] ?? '';
      if (jongIdx > 0) {
        const jongChar = JONGSEONG[jongIdx] ?? '';
        const parts = SPLIT_COMPOUND_FINAL[jongChar];
        out += parts ? parts[0] + parts[1] : jongChar;
      }
    } else if (CHOSEONG.includes(ch)) {
      out += ch;
    }
  }
  return out;
}

export const KOREAN_NEXT_WORDS: Record<string, [string, string, string]> = {
  '안녕': ['하세요', '잘자요', '친구'],
  '안녕하세요': ['오늘', '반가워요', '지금'],
  '오늘': ['날씨', '뭐해요', '시간'],
  '지금': ['어디예요', '뭐해요', '여기'],
  '정말': ['좋아요', '고마워요', '대박'],
  '진짜': ['최고', '예쁘다', '대박'],
  '사랑': ['해요', '합니다', '해'],
  '감사': ['합니다', '해요', '드려요'],
  '보고': ['싶어요', '싶어', '있어요'],
  '응': ['괜찮아요', '좋아요', '알겠어요'],
  '이': ['시간', '부분', '이야기'],
  '용': ['기', '서', '감'],
  '뭐하노': ['밥뭇나', '어데가노', '이거보소'],
  '억수로': ['좋데이', '고맙데이', '멋지네예'],
  '혼저옵서예': ['반갑수다', '맨도롱또똣', '놀당갑서'],
};

export const KOREAN_VOWEL_HINTS: Record<string, string[]> = {
  'ㅏ': ['아', '안', '아침', '사랑', '바다', '아름다운'],
  'ㅓ': ['어', '언', '어디', '서울', '저녁', '어제'],
  'ㅗ': ['오', '온', '오늘', '고마워요', '좋아요', '오후'],
  'ㅜ': ['우', '운', '우리', '우유', '부산', '우주'],
  'ㅡ': ['으', '응', '음악', '그냥', '느낌', '으뜸'],
  'ㅣ': ['이', '인', '지금', '시간', '친구', '이야기'],
  'ㅐ': ['애', '내일', '대박', '행복해요', '매일'],
  'ㅔ': ['에', '게임', '네', '세상', '예뻐요'],
  'ㅑ': ['야', '양', '이야기', '안녕', '약속', '야경'],
  'ㅕ': ['여', '영', '여기', '여행', '여유', '여름'],
  'ㅛ': ['요', '용', '요즘', '요리', '좋아요', '용기'],
  'ㅠ': ['유', '융', '유튜브', '우유', '뉴스', '유리'],
  'ㅘ': ['와', '왕', '완벽해', '화이팅'],
  'ㅙ': ['왜', '왠지', '괜찮아요'],
  'ㅚ': ['외', '외국', '외출', '최고'],
  'ㅝ': ['워', '원', '원래', '응원'],
  'ㅞ': ['웨', '웨딩', '스웨터'],
  'ㅟ': ['위', '위로', '쉬워요', '귀여워요'],
  'ㅢ': ['의', '의미', '희망', '의사'],
};

export const PINYIN_SIMPLIFIED: Record<string, string[]> = {
  a: ['啊', '爱', '安', '安静'],
  ai: ['爱', '爱你', '可爱', '爱情'],
  an: ['安', '安全', '晚安', '安静'],
  b: ['不', '白', '吧', '朋友', '北京'],
  ba: ['吧', '把', '爸', '八'],
  bai: ['白', '白色', '明白', '百'],
  ban: ['半', '办', '班'],
  bao: ['包', '宝', '宝宝', '保护'],
  bei: ['北京', '北', '杯', '被'],
  bi: ['比', '笔', '必须'],
  bu: ['不', '不是', '不错', '不用'],
  bj: ['北京', '比较', '背景'],
  c: ['从', '才', '彩', '错', '茶'],
  ca: ['擦', '猜', '彩'],
  cai: ['彩色', '才', '猜', '菜'],
  cao: ['草', '操'],
  ce: ['测', '测试', '侧'],
  ch: ['吃', '出', '长', '车', '城'],
  cha: ['茶', '查', '差'],
  chang: ['长', '常', '唱', '唱歌'],
  che: ['车', '车子', '彻'],
  cheng: ['成', '成功', '城', '城市'],
  chi: ['吃', '吃饭', '迟'],
  chu: ['出', '出去', '出发', '初'],
  chuan: ['穿', '传', '船'],
  chun: ['春', '春天', '纯'],
  d: ['的', '大', '对', '到', '等'],
  da: ['大', '大家', '打', '答案'],
  dai: ['带', '待', '代表'],
  dan: ['但', '但是', '单', '简单'],
  dao: ['到', '道', '知道', '到达'],
  de: ['的', '得', '地'],
  deng: ['等', '等一下', '灯', '灯光'],
  di: ['地', '第', '地方', '低'],
  dian: ['点', '电话', '电脑', '电视'],
  dong: ['东', '东西', '懂', '动'],
  dou: ['都', '都是', '豆'],
  du: ['读', '度', '都'],
  dui: ['对', '对不起', '对啊'],
  duo: ['多', '多少', '很多'],
  e: ['嗯', '饿', '而且', '二'],
  er: ['二', '而', '而且', '儿子'],
  f: ['发', '风', '放', '非常', '飞'],
  fa: ['发', '发现', '发送', '法'],
  fan: ['饭', '翻', '反', '方便'],
  fang: ['放', '方', '方法', '房间'],
  fei: ['飞', '非常', '飞机'],
  fen: ['分', '分钟', '分享', '粉红'],
  feng: ['风', '风景', '疯狂'],
  fu: ['服', '幸福', '付'],
  g: ['光', '高', '国', '给', '个'],
  ga: ['尬', '嘎'],
  gai: ['该', '改', '改变'],
  gan: ['感', '感觉', '感谢', '干嘛'],
  gang: ['刚', '刚刚', '钢'],
  gao: ['高', '高兴', '告诉', '高光'],
  ge: ['个', '歌', '哥', '给'],
  gei: ['给', '给你', '给我'],
  gen: ['跟', '根据', '根'],
  geng: ['更', '更好', '更多'],
  gong: ['工', '工作', '公共', '成功'],
  gu: ['国', '光', '古', '故事'],
  gua: ['挂', '刮', '瓜'],
  guang: ['光', '流光', '光明', '光芒'],
  guo: ['国', '过', '中国', '水果'],
  gx: ['高兴', '感谢', '关系'],
  h: ['好', '很', '和', '回', '会'],
  ha: ['好', '哈', '哈哈', '海'],
  hai: ['还', '还是', '海', '孩子'],
  han: ['汉', '汉字', '汉语', '寒'],
  hao: ['好', '好的', '好看', '好玩'],
  he: ['和', '喝', '河', '合适'],
  hei: ['黑', '黑色', '嘿'],
  hen: ['很', '很好', '很多', '很好看'],
  hong: ['红', '红色', '彩虹'],
  hou: ['后', '后来', '时候'],
  hu: ['湖', '互', '护'],
  hua: ['花', '画', '话', '华'],
  huan: ['欢', '欢迎', '换', '喜欢'],
  huang: ['黄', '黄色', '慌'],
  hui: ['回', '会', '回家', '回复'],
  huo: ['火', '活', '或者'],
  i: ['一', '以', '意'],
  j: ['今', '今天', '就', '家', '键'],
  ji: ['机', '几', '极', '极光', '记得'],
  jia: ['家', '加', '假', '家人'],
  jian: ['键盘', '见', '简单', '见面'],
  jiang: ['讲', '将', '江'],
  jiao: ['叫', '教', '交'],
  jie: ['接', '结', '解决', '姐姐'],
  jin: ['今天', '进', '近', '金'],
  jing: ['精', '精彩', '京', '经过'],
  jiu: ['就', '九', '久', '就是'],
  jp: ['键盘', '极品', '精品'],
  jt: ['今天', '交通', '家庭'],
  ju: ['具', '句', '距离'],
  jue: ['觉', '觉得', '决定'],
  k: ['看', '快', '开', '可', '可以'],
  ka: ['卡', '咖啡', '卡通'],
  kai: ['开', '开始', '开心', '打开'],
  kan: ['看', '看见', '看看'],
  ke: ['可以', '可爱', '可能', '客气'],
  kl: ['快乐', '看来', '可乐'],
  kong: ['空', '空间', '空气'],
  ku: ['酷', '哭', '苦'],
  kuai: ['快', '快乐', '快点'],
  kx: ['开心', '科学', '可惜'],
  l: ['来', '了', '亮', '蓝', '流光'],
  la: ['啦', '拉', '辣'],
  lai: ['来', '来到', '来自'],
  lan: ['蓝', '蓝色', '懒'],
  lao: ['老', '老师', '老板'],
  le: ['了', '乐', '快乐'],
  lei: ['累', '类', '泪'],
  li: ['里', '力', '丽', '美丽', '礼物'],
  lian: ['连', '脸', '练习'],
  liang: ['亮', '闪亮', '漂亮', '两'],
  liao: ['聊', '聊天', '了解'],
  liu: ['流光', '六', '留'],
  long: ['龙', '长', '笼'],
  lu: ['路', '绿', '录'],
  lv: ['绿', '绿色', '旅游'],
  m: ['明', '美', '没', '吗', '慢'],
  ma: ['吗', '妈', '妈妈', '马'],
  mai: ['买', '卖', '麦'],
  man: ['慢', '满', '慢慢'],
  mang: ['忙', '芒果', '盲'],
  mao: ['猫', '毛', '帽'],
  me: ['么', '什么', '怎么'],
  mei: ['美', '美丽', '没有', '没关系', '每天'],
  men: ['们', '我们', '门'],
  mgx: ['没关系', '敏感性'],
  mi: ['米', '秘密', '迷'],
  mian: ['面', '面包', '免费'],
  ming: ['明天', '明白', '名字', '明亮'],
  mo: ['魔', '模', '摸'],
  mt: ['明天', '每天', '媒体'],
  mu: ['木', '目', '母'],
  n: ['你', '你好', '那', '能', '年'],
  na: ['那', '哪', '拿', '哪里'],
  nan: ['男', '难', '南'],
  ne: ['呢', '那'],
  nei: ['内', '内容'],
  neng: ['能', '能够', '能力'],
  nh: ['你好', '你好吗', '女孩'],
  nhm: ['你好吗', '你好嘛'],
  ni: ['你', '你好', '你们', '你的'],
  nian: ['年', '想念', '今天'],
  nihao: ['你好', '你好吗', '你们好'],
  ning: ['宁', '柠檬'],
  niu: ['牛', '牛奶'],
  nu: ['努', '努力', '女'],
  nv: ['女', '女孩', '女生'],
  o: ['哦', '欧', '偶'],
  p: ['漂', '漂亮', '朋', '朋友', '盘'],
  pa: ['怕', '爬', '盘'],
  pai: ['拍', '拍照', '排'],
  pan: ['盘', '键盘', '盼'],
  pao: ['跑', '跑步', '泡'],
  peng: ['朋', '朋友', '碰'],
  pi: ['皮', '匹', '脾'],
  pian: ['片', '照片', '便宜'],
  piao: ['漂亮', '飘', '票'],
  pin: ['拼', '拼音', '品'],
  ping: ['平', '平安', '苹果', '屏幕'],
  po: ['破', '坡'],
  pu: ['普', '普通', '铺'],
  q: ['去', '请', '七', '前', '晴'],
  qi: ['起', '七', '气', '天气', '一起'],
  qian: ['前', '钱', '千'],
  qing: ['请', '清楚', '晴天', '青'],
  qiu: ['秋', '球', '求'],
  qu: ['去', '有趣', '取'],
  quan: ['全', '全部', '安全'],
  r: ['人', '日', '热', '让', '认'],
  ran: ['然', '然后', '当然'],
  rang: ['让', '让人'],
  re: ['热', '热爱', '热情'],
  ren: ['人', '认识', '认真', '人们'],
  ri: ['日', '日子', '生日'],
  rong: ['容', '容易', '内容'],
  ru: ['如', '如果', '入'],
  s: ['是', '色', '说', '手', '闪'],
  san: ['三', '散', '伞'],
  se: ['色', '色彩', '颜色'],
  sh: ['是', '什么', '手机', '上海', '生活'],
  sha: ['沙', '傻', '啥'],
  shan: ['闪', '闪亮', '山'],
  shang: ['上', '上海', '上午', '上班'],
  shao: ['少', '多少', '介绍'],
  she: ['设', '设计', '射'],
  shei: ['谁', '谁呀'],
  shen: ['什', '什么', '深'],
  sheng: ['生', '生日', '生活', '声音'],
  shi: ['是', '时', '时间', '世界', '十'],
  shou: ['手', '手机', '手势', '收到'],
  shu: ['书', '数', '舒适'],
  shui: ['水', '谁', '睡觉'],
  shuo: ['说', '说话', '说明'],
  si: ['思', '四', '思考'],
  song: ['送', '松', '送给'],
  su: ['速', '速度', '素'],
  sui: ['岁', '随', '虽然'],
  suo: ['所', '所以', '锁'],
  t: ['透', '透明', '天', '他', '她'],
  ta: ['他', '她', '它', '他们'],
  tai: ['太', '太阳', '台北', '台湾'],
  tan: ['谈', '弹性', '叹'],
  tang: ['糖', '汤', '躺'],
  tao: ['讨论', '套', '桃'],
  te: ['特', '特别', '特色'],
  teng: ['疼', '爱疼'],
  ti: ['提', '题', '问题', '体'],
  tian: ['天', '天气', '今天', '天天'],
  tiao: ['跳', '条', '调整'],
  ting: ['听', '挺', '停止'],
  tm: ['透明', '他们', '透明键盘'],
  tmk: ['透明键盘', '透明'],
  tong: ['同', '同学', '一起'],
  tou: ['透明', '透亮', '透'],
  tu: ['图', '图片', '突然'],
  u: ['无', '五', '物'],
  w: ['我', '我们', '为', '晚', '完'],
  wa: ['哇', '玩', '挖'],
  wai: ['外', '外面', '外国'],
  wan: ['晚', '晚上', '晚安', '完美', '玩'],
  wang: ['忘', '网', '网络', '希望'],
  wei: ['为', '为什么', '微', '微笑'],
  wen: ['问', '问题', '文', '文字'],
  wm: ['我们', '完美', '我们的'],
  wo: ['我', '我们', '我的', '我想', '我爱你'],
  wom: ['我们', '我们的'],
  women: ['我们', '我们的', '我们走吧'],
  wsm: ['为什么', '没什么'],
  wu: ['五', '无', '午', '中午'],
  x: ['想', '谢', '谢谢', '喜', '喜欢', '现'],
  xi: ['喜', '喜欢', '希', '希望', '西'],
  xia: ['下', '下午', '下雨', '下面'],
  xian: ['现', '现在', '先', '显示'],
  xiang: ['想', '相信', '像', '照片'],
  xiao: ['小', '笑', '开心', '效果'],
  xie: ['谢谢', '写', '谢谢你', '这些'],
  xih: ['喜欢', '喜欢你', '喜好'],
  xihuan: ['喜欢', '喜欢你', '非常喜欢'],
  xin: ['新', '心', '开心', '信息'],
  xing: ['星', '星光', '行', '星期'],
  xiu: ['修', '休息'],
  xu: ['需', '需要', '许多'],
  xue: ['学', '学习', '雪'],
  xx: ['谢谢', '学习', '休息', '小心'],
  y: ['一', '有', '也', '要', '月'],
  ya: ['呀', '牙', '鸭'],
  yan: ['颜', '颜色', '眼', '眼睛'],
  yang: ['阳', '阳光', '样', '样子'],
  yao: ['要', '需要', '药'],
  ye: ['也', '夜', '夜晚', '爷爷'],
  yi: ['一', '一起', '以', '意', '已经'],
  yin: ['音', '音乐', '因为', '银'],
  ying: ['影', '应该', '欢迎', '光影'],
  yo: ['哟', '哦'],
  yong: ['用', '永远', '使用'],
  you: ['有', '友', '朋友', '有趣'],
  yu: ['雨', '语', '语言', '鱼'],
  yuan: ['远', '愿', '元', '圆'],
  yue: ['月', '月亮', '音乐', '越'],
  yun: ['云', '运动', '晕'],
  z: ['在', '中', '这', '早', '再'],
  za: ['杂', '咱'],
  zai: ['在', '再', '再见', '现在'],
  zan: ['赞', '咱们', '太赞了'],
  zao: ['早', '早上', '早安'],
  ze: ['责', '选择'],
  zen: ['怎', '怎么', '怎么样'],
  zg: ['中国', '整个', '足够'],
  zh: ['中', '这', '知', '真', '照'],
  zhan: ['站', '展示', '展'],
  zhang: ['张', '长', '章'],
  zhao: ['照', '照片', '找', '找到'],
  zhe: ['这', '这个', '这样', '这里'],
  zhen: ['真', '真的', '真好'],
  zheng: ['正', '正在', '整'],
  zhi: ['知', '知道', '只', '直接'],
  zhong: ['中国', '中文', '中间', '重要'],
  zhou: ['周', '周末', '周围'],
  zhu: ['主', '祝', '住', '注意'],
  zhuan: ['专', '转'],
  zhuang: ['装', '状态'],
  zi: ['字', '自', '自己', '紫'],
  zm: ['怎么', '怎么样', '周末'],
  zong: ['总', '总是', '总结'],
  zou: ['走', '走吧', '一起走'],
  zsm: ['怎么', '怎么样', '为什么'],
  zt: ['昨天', '状态', '主题'],
  zui: ['最', '最近', '最好', '最美'],
  aa: ['啊啊', '爱你', '晚安'],
  bb: ['爸爸', '拜拜', '宝贝'],
  cc: ['常常', '彩彩', '猜猜'],
  dd: ['弟弟', '等等', '点点'],
  ee: ['嗯嗯', '饿了', '而且'],
  ff: ['方法', '飞飞', '纷纷'],
  gg: ['哥哥', '刚刚', '光芒'],
  hh: ['哈哈', '好好', '哈哈大笑'],
  ii: ['一一', '一起', '意义'],
  jj: ['姐姐', '今天', '键盘'],
  kk: ['看看', '开心', '快快'],
  ll: ['亮晶晶', '流光', '来了'],
  mm: ['妈妈', '慢慢', '美好'],
  nn: ['奶奶', '你好', '那年'],
  oo: ['哦哦', '偶尔', '欧洲'],
  pp: ['泡泡', '漂亮', '朋友'],
  qq: ['轻轻', '晴天', '请求'],
  rr: ['人人', '认真', '日常'],
  ss: ['试试', '闪闪', '色彩'],
  tt: ['天天', '透明', '太阳'],
  ia: ['呀', '压', '亚洲'],
  iao: ['要', '笑', '小'],
  ie: ['也', '夜', '感谢'],
  iu: ['有', '朋友', '流光'],
  ua: ['哇', '花', '画'],
  uai: ['外', '快', '快乐'],
  ue: ['月', '月亮', '音乐'],
  ui: ['微', '微笑', '水'],
  uo: ['我', '我们', '错'],
  ve: ['月', '月亮', '约'],
  uu: ['无聊', '五五', '物品'],
  ww: ['往往', '我们', '晚安'],
  yy: ['爷爷', '音乐', '一样'],
  zz: ['再见', '早安', '正在'],
  zuo: ['做', '昨天', '坐', '工作'],
};

export const ZH_HANZI_KEY_TO_PINYIN: Record<string, string> = {
  手: 'q',
  田: 'w',
  水: 'e',
  口: 'r',
  廿: 't',
  卜: 'y',
  山: 'u',
  戈: 'i',
  人: 'o',
  心: 'p',
  日: 'a',
  尸: 's',
  木: 'd',
  火: 'f',
  土: 'g',
  竹: 'h',
  十: 'j',
  大: 'k',
  中: 'l',
  重: 'z',
  难: 'x',
  金: 'c',
  女: 'v',
  月: 'b',
  弓: 'n',
  一: 'm',
};

export const ZH_HANZI_COMBO_SEEDS: Record<string, string[]> = {
  手: ['手', '手机', '手心', '请问'],
  田: ['田', '我们', '我', '晚安'],
  水: ['水', '水晶', '水果', '生活'],
  口: ['口', '开心', '你好', '大家'],
  廿: ['廿', '天', '透明', '今天'],
  卜: ['卜', '一起', '音乐', '月'],
  山: ['山', '山水', '出', '风景'],
  戈: ['戈', '我', '一', '喜欢'],
  人: ['人', '人们', '人生', '你们'],
  心: ['心', '开心', '心情', '心意'],
  日: ['日', '今天', '太阳', '日本'],
  尸: ['尸', '是', '世界', '时间'],
  木: ['木', '林', '森林', '树木'],
  火: ['火', '炎', '温暖', '灯火'],
  土: ['土', '土地', '地球', '光明'],
  竹: ['竹', '好', '你好', '笑'],
  十: ['十', '早', '早安', '十分'],
  大: ['大', '大家', '大学', '大地'],
  中: ['中', '中国', '中文', '中心'],
  重: ['重', '重要', '再见', '早安'],
  难: ['难', '谢谢', '喜欢', '星光'],
  金: ['金', '金色', '彩虹', '成功'],
  女: ['女', '好', '你好', '好看'],
  月: ['月', '月亮', '朋友', '明'],
  弓: ['弓', '你', '你好', '你们'],
  一: ['一', '一起', '一样', '明天'],
  手手: ['拍', '手机', '手心'],
  田田: ['田野', '晚安', '我们'],
  水水: ['冰', '水晶', '水清'],
  口口: ['回', '品', '回家', '回来', '回答'],
  口口口: ['品', '品质', '作品'],
  廿廿: ['共', '世界', '春天'],
  卜卜: ['外', '自然', '夜晚'],
  山山: ['出', '出来', '出发', '出去'],
  戈戈: ['战', '战士', '喜欢'],
  人人: ['从', '人们', '众人', '朋友'],
  人人人: ['众', '众人', '大众'],
  心心: ['思', '心情', '开心', '心意'],
  日日: ['昌', '晶', '太阳', '每天'],
  日日日: ['晶', '亮晶晶', '水晶'],
  尸尸: ['尼', '世界', '时间'],
  木木: ['林', '森林', '树林', '双木'],
  木木木: ['森', '森林', '森罗'],
  火火: ['炎', '炎热', '热情'],
  火火火: ['焱', '光焰'],
  土土: ['圭', '土地'],
  竹竹: ['笑', '微笑', '开心'],
  十十: ['丰', '丰富', '十分'],
  大大: ['天', '太', '太阳', '天空'],
  中中: ['串', '中国', '中心'],
  女女: ['好', '她们', '女孩'],
  月月: ['朋', '朋友', '月亮'],
  弓弓: ['引', '引导', '你们'],
  一一: ['二', '一起', '一样'],
  一一一: ['三', '宇宙', '光芒'],
  日月: ['明', '明天', '明白', '明星', '光明'],
  日月一: ['明天', '明白', '明星'],
  月日: ['明', '明天', '明白'],
  日一: ['旦', '早安', '太阳'],
  日木: ['东', '东西', '太阳'],
  日心: ['音', '音乐', '声音'],
  女一: ['好', '你好', '好看', '好朋友'],
  一女: ['好', '你好', '美好'],
  女人: ['她', '她们', '女孩'],
  女心: ['爱', '喜欢', '开心'],
  人木: ['休', '休息', '休闲'],
  人大: ['太', '太阳', '太空'],
  人口: ['合', '合作', '合适'],
  山人: ['仙', '仙女', '我们', '山水'],
  山水: ['山水', '风景', '美丽'],
  水火: ['生活', '温暖'],
  水日: ['泉', '清泉', '水晶'],
  火山: ['灿', '灿烂', '星光'],
  火土: ['灯', '灯光', '温暖'],
  金水: ['银', '银河', '星光'],
  十日: ['早', '早安', '早上'],
  日十: ['早', '早安', '早上'],
  十口: ['古', '故事', '古老'],
  木口: ['杏', '呆'],
  大一: ['天', '天空', '天气'],
  手心: ['开心', '小心', '放心', '手机'],
  手木: ['推', '推荐', '手心'],
  心田: ['思', '思考', '思念'],
  大中: ['中国', '大家', '大学'],
  中大: ['中国', '大家', '快乐'],
  中心: ['中心', '开心', '真心'],
  弓戈: ['你', '你好', '你们', '你真好'],
  弓戈竹: ['你好', '你们好', '高兴'],
  弓戈竹日人: ['你好', '高兴', '朋友'],
  田人: ['我', '我们', '我的', '喜欢'],
  田人心: ['我们', '晚安', '喜欢'],
  难难: ['谢谢', '感谢', '开心'],
  廿一: ['透明', '透明键盘', '天天'],
  廿一中: ['透明键盘', '透明'],
  日戈: ['爱', '爱心', '喜欢'],
  日人: ['早安', '温暖', '太阳'],
  水戈: ['微笑', '美丽', '风景'],
  人山: ['欧洲', '朋友', '宇宙'],
  戈日: ['优雅', '亚洲', '漂亮'],
  戈水: ['夜晚', '星夜', '月亮'],
  戈山: ['流光', '宇宙', '自由'],
  山日: ['鲜花', '画画', '绚丽'],
  山水戈: ['微笑', '水光', '美丽'],
  女水: ['月光', '音乐', '美好'],
  日手: ['阳光', '晴天', '明媚'],
};

export function hanziKeysToPinyin(seq: string): string {
  let out = '';
  for (const ch of seq) {
    out += ZH_HANZI_KEY_TO_PINYIN[ch] ?? ch;
  }
  return out;
}

export const CHINESE_NEXT_WORD: Record<string, [string, string, string]> = {
  你: ['好', '们', '朋友'],
  好: ['的', '看', '玩'],
  我: ['们', '喜欢', '知道'],
  谢: ['谢', '谢你', '意'],
  透: ['明', '明键盘', '亮'],
  光: ['彩', '芒', '影'],
  今: ['天', '晚', '年'],
  明: ['天', '亮', '白'],
  喜: ['欢', '欢你', '庆'],
  台: ['灣', '北', '中'],
  臺: ['灣', '北', '南'],
  早: ['安', '早上', '点'],
  晚: ['安', '上', '饭'],
};

export const ZHUYIN_TRADITIONAL: Record<string, [string, string, string]> = {
  'ㄅ': ['不', '白', '寶'],
  'ㄅㄚ': ['爸', '吧', '八'],
  'ㄅㄨ': ['不', '不錯', '不用'],
  'ㄅㄠ': ['寶', '寶寶', '包'],
  'ㄆ': ['漂', '朋', '盤'],
  'ㄆㄥ': ['朋友', '朋', '碰'],
  'ㄇ': ['沒', '美', '明'],
  'ㄇㄚ': ['媽', '嗎', '媽媽'],
  'ㄇㄟ': ['沒關係', '美麗', '沒有'],
  'ㄇㄧㄥ': ['明天', '明白', '名字'],
  'ㄈ': ['飛', '風', '放'],
  'ㄈㄥ': ['風', '風景', '光風'],
  'ㄉ': ['的', '大', '對'],
  'ㄉㄚ': ['大', '大家', '大學'],
  'ㄉㄨㄟ': ['對', '對不起', '對啊'],
  'ㄊ': ['臺灣', '台灣', '透明'],
  'ㄊㄞ': ['臺灣', '台灣', '太陽'],
  'ㄊㄡ': ['透明', '透亮', '透'],
  'ㄋ': ['你好', '妳好', '那'],
  'ㄋㄧ': ['你', '你好', '你們'],
  'ㄌ': ['亮', '流光', '藍'],
  'ㄌㄜ': ['樂', '快樂', '了'],
  'ㄍ': ['光', '國', '高'],
  'ㄍㄨ': ['光', '故事', '古'],
  'ㄎ': ['看', '快', '開'],
  'ㄎㄞ': ['開心', '開始', '開'],
  'ㄏ': ['好', '很', '和'],
  'ㄏㄠ': ['好', '好的', '好看'],
  'ㄐ': ['鍵盤', '今天', '精'],
  'ㄐㄧ': ['今天', '極光', '精彩'],
  'ㄐㄧㄣ': ['今天', '進', '金'],
  'ㄑ': ['去', '請', '清'],
  'ㄑㄧ': ['起', '一起', '奇蹟'],
  'ㄒ': ['謝謝', '喜歡', '小'],
  'ㄒㄧ': ['喜歡', '希望', '西'],
  'ㄒㄧㄝ': ['謝謝', '謝謝你', '寫'],
  'ㄓ': ['這', '知', '真'],
  'ㄔ': ['吃', '出', '長'],
  'ㄕ': ['是', '時', '閃'],
  'ㄖ': ['人', '日', '熱'],
  'ㄗ': ['在', '早', '自'],
  'ㄘ': ['彩', '才', '猜'],
  'ㄙ': ['色', '思', '四'],
  'ㄧ': ['一', '一起', '意'],
  'ㄧㄚ': ['呀', '鴨', '優雅'],
  'ㄧㄛ': ['喲', '哦', '朋友'],
  'ㄧㄝ': ['夜', '也', '夜晚'],
  'ㄧㄞ': ['崖', '愛', '可愛'],
  'ㄧㄠ': ['要', '星光', '重要'],
  'ㄧㄡ': ['有', '友', '朋友'],
  'ㄧㄢ': ['顏', '顏色', '眼睛'],
  'ㄧㄣ': ['音', '音樂', '因為'],
  'ㄧㄤ': ['陽', '陽光', '太陽'],
  'ㄧㄥ': ['影', '光影', '英雄'],
  'ㄧㄧ': ['一一', '一起', '意義'],
  'ㄨ': ['我', '我們', '灣'],
  'ㄨㄚ': ['哇', '花', '畫'],
  'ㄨㄛ': ['我', '我們', '我的'],
  'ㄨㄞ': ['外', '愛', '可愛'],
  'ㄨㄟ': ['為', '微笑', '宇宙'],
  'ㄨㄢ': ['晚安', '完美', '玩'],
  'ㄨㄣ': ['文', '溫暖', '問題'],
  'ㄨㄤ': ['光', '光芒', '希望'],
  'ㄨㄥ': ['風', '夢', '夢想'],
  'ㄨㄨ': ['我們', '晚安', '宇宙'],
  'ㄩ': ['雨', '月', '語'],
  'ㄩㄝ': ['月', '月亮', '音樂'],
  'ㄩㄢ': ['遠', '永遠', '願望'],
  'ㄩㄣ': ['雲', '白雲', '運動'],
  'ㄩㄥ': ['用', '永遠', '勇氣'],
  'ㄩㄩ': ['月亮', '宇宙', '語言'],
  'ㄚ': ['啊', '阿', '安'],
  'ㄚㄚ': ['啊啊', '愛', '安好'],
  'ㄛ': ['喔', '哦', '歐'],
  'ㄛㄛ': ['哦哦', '朋友', '喔'],
  'ㄜ': ['餓', '額', '愛'],
  'ㄜㄜ': ['嗯嗯', '快樂', '愛'],
  'ㄝ': ['也', '夜', '謝謝'],
  'ㄝㄝ': ['謝謝', '夜晚', '月夜'],
  'ㄞ': ['愛', '愛心', '可愛'],
  'ㄞㄞ': ['愛', '愛心', '可愛'],
  'ㄟ': ['美', '美麗', '微笑'],
  'ㄟㄟ': ['美麗', '微笑', '飛翔'],
  'ㄠ': ['好', '你好', '星光'],
  'ㄠㄠ': ['好好', '早安', '你好'],
  'ㄡ': ['有', '朋友', '宇宙'],
  'ㄡㄡ': ['朋友', '擁有', '透亮'],
  'ㄢ': ['安', '晚安', '早安'],
  'ㄢㄢ': ['晚安', '安靜', '早安'],
  'ㄣ': ['恩', '感恩', '溫暖'],
  'ㄣㄣ': ['嗯嗯', '溫暖', '感恩'],
  'ㄤ': ['光', '陽光', '光芒'],
  'ㄤㄤ': ['光芒', '陽光', '亮光'],
  'ㄥ': ['風', '夢', '朋友'],
  'ㄥㄥ': ['夢', '夢想', '風景'],
  'ㄦ': ['二', '自然', '微笑'],
  'ㄧㄨ': ['宇宙', '友誼', '流光'],
  'ㄧㄩ': ['音樂', '月亮', '宇宙'],
  'ㄨㄧ': ['微笑', '唯一', '宇宙'],
  'ㄨㄩ': ['我們', '宇宙', '物語'],
  'ㄩㄧ': ['音樂', '友誼', '月光'],
  'ㄩㄨ': ['宇宙', '月光', '物語'],
  'ㄚㄧ': ['愛', '愛心', '可愛'],
  'ㄚㄨ': ['好', '星光', '花朵'],
  'ㄛㄧ': ['愛', '微笑', '我'],
  'ㄛㄨ': ['我', '朋友', '宇宙'],
  'ㄜㄧ': ['微笑', '美麗', '飛翔'],
  'ㄧㄜ': ['也', '夜', '月亮'],
  'ㄨㄜ': ['我', '我們', '快樂'],
  'ㄩㄚ': ['月光', '優雅', '願望'],
  'ㄩㄛ': ['月', '月亮', '約定'],
  ni: ['妳好', '你好', '你們'],
  tai: ['臺灣', '台灣', '台北'],
  wan: ['灣', '晚安', '完美'],
  hao: ['好', '好的', '好看'],
};

export const JAPANESE_WORDS = [
  'ありがとう', 'ありがとうございます', '愛してる', '青空', '明日', 'あした', 'あさ', 'あいたい',
  'おはよう', 'おはようございます', 'おやすみ', 'おめでとう', 'おいしい', 'お願い', 'おかえり',
  'こんにちは', 'こんばんは', 'これ', '心', 'ここ', 'ことば',
  'かわいい', 'かっこいい', 'かぞく', 'かぜ', 'かみ', 'がんばって',
  'きれい', '気持ち', '輝き', '今日', 'きょう', 'きらきら', 'きのう',
  'すごい', 'すみません', 'すき', '好き', 'すてき',
  'ただいま', '楽しい', 'たのしい', '大好き', 'だいすき', 'だれ', 'だいじょうぶ',
  '日本語', 'にほんご', '日本', 'にほん', '虹色', 'にじ', 'にゅーす',
  '透明', 'とうめい', '透明キーボード', '友達', 'ともだち', '天気', 'てんき', '東京', 'とうきょう',
  'なつ', 'なまえ', 'なんで', 'なるほど', 'なかよし',
  'はる', 'はな', 'はやく', 'ばしょ', 'ぱそこん',
  '光', 'ひかり', '人', 'ひと', '日', 'ひみつ', 'ぴかぴか',
  '毎日', 'まいにち', 'またね', '待って', 'まって', 'まほう',
  '未来', 'みらい', 'みんな', 'みず', 'みるく',
  'むらさき', 'むり', 'むかし',
  'ゆめ', '夢', 'ゆっくり', 'ゆうき',
  'よろしく', '夜', 'よる', 'よかった',
  'わたし', '私', 'わかる', 'わくわく', 'わらい',
  'いいね', 'いってきます', 'いま', 'いっしょ',
  'うみ', '海', 'うれしい', 'うた',
  'くも', 'くるま', 'くらい', 'クリスマス',
  'つき', '月', 'つぎ', 'つくる',
  'ふゆ', 'ふたり', 'ふしぎ',
  '最高', 'さいこう', '写真', 'しゃしん', '桜', 'さくら', '音楽', 'おんがく',
  '手', 'て', '山', 'やま', '星', 'ほし',
];

export const JA_ROMAJI_MAP: Record<string, string[]> = {
  a: ['ありがとう', '明日', '愛してる', '青空'],
  ar: ['ありがとう', 'ありがとうございます', 'あした'],
  ari: ['ありがとう', 'ありがとうございます', 'ありますか'],
  arig: ['ありがとう', 'ありがとうございます'],
  as: ['あした', '明日', 'あさ'],
  o: ['おはよう', 'おやすみ', 'おめでとう', 'おいしい'],
  oh: ['おはよう', 'おはようございます'],
  oha: ['おはよう', 'おはようございます'],
  oy: ['おやすみ', 'おやすみなさい'],
  k: ['こんにちは', 'かわいい', 'きれい', '今日'],
  ka: ['かわいい', 'かっこいい', 'かぞく', '輝き'],
  kaw: ['かわいい', 'かっこいい', 'かわる'],
  ki: ['きれい', '今日', '気持ち', 'きらきら'],
  ko: ['こんにちは', 'こんばんは', '心', 'これ'],
  kon: ['こんにちは', 'こんばんは'],
  konn: ['こんにちは', '今夜'],
  s: ['すごい', 'すみません', 'すき', '最高'],
  su: ['すごい', 'すみません', 'すき', 'すてき'],
  sug: ['すごい', 'すごく'],
  sum: ['すみません', 'すみ'],
  t: ['楽しい', 'ともだち', 'とうめい', '天気'],
  ta: ['楽しい', 'ただいま', '太陽'],
  to: ['ともだち', 'とうめい', '透明キーボード', '東京'],
  n: ['にほんご', 'にじ', 'なつ', 'なまえ'],
  ni: ['にほんご', '日本', '虹色'],
  h: ['ひかり', 'ほし', 'はる', 'はな'],
  hi: ['光', 'ひかり', 'ひと', 'ひみつ'],
  m: ['まいにち', 'またね', 'みんな', 'みらい'],
  ma: ['まいにち', 'またね', '待って'],
  mi: ['みんな', 'みらい', '未来'],
  y: ['ゆめ', 'よろしく', 'やあ', '山'],
  yo: ['よろしく', '夜', 'よかった'],
  w: ['わたし', 'わかる', 'わくわく'],
  wa: ['わたし', 'わかる', 'わくわく'],
};

export const JAPANESE_SUGGESTIONS: Record<string, [string, string, string]> = {
  あ: ['ありがとう', '明日', '青空'],
  か: ['かわいい', '輝き', 'がんばって'],
  さ: ['最高', '桜', 'さくら'],
  た: ['楽しい', 'ただいま', '大好き'],
  な: ['なんで', 'なつ', 'なまえ'],
  は: ['おはよう', 'はる', 'ばしょ'],
  ま: ['まいにち', 'またね', '待って'],
  や: ['やった', 'やま', 'ゆめ'],
  ら: ['らいく', 'らく', 'ライト'],
  わ: ['わかる', 'わたし', 'わくわく'],
  い: ['いいね', 'いま', 'いってきます'],
  き: ['きれい', '気持ち', '今日'],
  し: ['写真', 'しゃしん', '白'],
  ち: ['ちょっと', '地図', '力'],
  に: ['日本語', '虹色', '日本'],
  ひ: ['光', 'ひと', 'ひみつ'],
  み: ['みんな', '未来', 'みず'],
  り: ['理由', '料理', '旅行'],
  を: ['を見る', 'をする', 'を使う'],
  ん: ['うん', 'みんな', 'こんばんは'],
  う: ['うみ', 'うれしい', 'うた'],
  く: ['くも', 'くるま', 'くらい'],
  す: ['すごい', 'すみません', 'すき'],
  つ: ['つき', 'つぎ', 'つくる'],
  ぬ: ['ぬいぐるみ', 'ぬくもり', '布'],
  ふ: ['ふゆ', 'ふたり', 'ふしぎ'],
  む: ['むらさき', 'むり', 'むかし'],
  こ: ['こんにちは', 'こんばんは', '心'],
  て: ['天気', '手', 'てがみ'],
  と: ['透明', '友達', '東京'],
};

const JA_VOICED_FOLD: Record<string, string> = {
  が: 'か', ぎ: 'き', ぐ: 'く', げ: 'け', ご: 'こ',
  ざ: 'さ', じ: 'し', ず: 'す', ぜ: 'せ', ぞ: 'そ',
  だ: 'た', ぢ: 'ち', づ: 'つ', で: 'て', ど: 'と', っ: 'つ',
  ば: 'は', び: 'ひ', ぶ: 'ふ', べ: 'へ', ぼ: 'ほ',
  ぱ: 'は', ぴ: 'ひ', ぷ: 'ふ', ぺ: 'へ', ぽ: 'ほ',
  ぁ: 'あ', ぃ: 'い', ぅ: 'う', ぇ: 'え', ぉ: 'お',
  ゃ: 'や', ゅ: 'ゆ', ょ: 'よ',
};

export function foldJapaneseKana(s: string): string {
  return Array.from(s)
    .map((ch) => JA_VOICED_FOLD[ch] ?? ch)
    .join('');
}

const JA_DAKUTEN_CYCLE: Record<string, string> = {
  か: 'が', が: 'か',
  き: 'ぎ', ぎ: 'き',
  く: 'ぐ', ぐ: 'く',
  け: 'げ', げ: 'け',
  こ: 'ご', ご: 'こ',
  さ: 'ざ', ざ: 'さ',
  し: 'じ', じ: 'し',
  す: 'ず', ず: 'す',
  せ: 'ぜ', ぜ: 'せ',
  そ: 'ぞ', ぞ: 'そ',
  た: 'だ', だ: 'た',
  ち: 'ぢ', ぢ: 'ち',
  つ: 'づ', づ: 'っ', っ: 'つ',
  て: 'で', で: 'て',
  と: 'ど', ど: 'と',
  は: 'ば', ば: 'ぱ', ぱ: 'は',
  ひ: 'び', び: 'ぴ', ぴ: 'ひ',
  ふ: 'ぶ', ぶ: 'ぷ', ぷ: 'ふ',
  へ: 'べ', べ: 'ぺ', ぺ: 'へ',
  ほ: 'ぼ', ぼ: 'ぽ', ぽ: 'ほ',
  あ: 'ぁ', ぁ: 'あ',
  い: 'ぃ', ぃ: 'い',
  う: 'ぅ', ぅ: 'う',
  や: 'ゃ', ゃ: 'や',
  ゆ: 'ゅ', ゅ: 'ゆ',
  よ: 'ょ', ょ: 'よ',
};

export function transformJapaneseDakuten(text: string): string {
  if (!text) return text;
  const last = text.slice(-1);
  const next = JA_DAKUTEN_CYCLE[last];
  return next ? text.slice(0, -1) + next : text;
}

export const THAI_WORDS = [
  'สวัสดี', 'สวัสดีครับ', 'สวัสดีค่ะ', 'ขอบคุณ', 'ขอบคุณครับ', 'ขอบคุณค่ะ',
  'สบายดี', 'สบายดีไหม', 'รักนะ', 'รักมาก', 'สวยมาก', 'น่ารัก', 'เพื่อน',
  'เวลา', 'วันนี้', 'พรุ่งนี้', 'เมื่อวาน', 'กรุงเทพ', 'อาหาร', 'อร่อย', 'เพลง',
  'ไฟนีออน', 'แสงสีรุ้ง', 'โปร่งใส', 'คีย์บอร์ด', 'ภาษาไทย', 'ดีใจ', 'คิดถึง',
  'ใช่เลย', 'ไม่เป็นไร', 'ยอดเยี่ยม', 'ทดสอบ', 'พิมพ์เร็ว', 'ปลอดภัย', 'โอเค', 'เข้าใจแล้ว',
];

export const ENGLISH_VOCAB = [
  'a', 'about', 'above', 'actually', 'after', 'again', 'against', 'air', 'all', 'almost', 'alone', 'already', 'also', 'always', 'amazing', 'and', 'android', 'animal', 'another', 'answer', 'any', 'anyone', 'anything', 'apple', 'are', 'area', 'around', 'art', 'ask', 'aurora', 'awesome', 'away',
  'back', 'bad', 'balance', 'battery', 'be', 'beach', 'beautiful', 'because', 'become', 'before', 'begin', 'behind', 'believe', 'best', 'better', 'between', 'big', 'black', 'blue', 'blur', 'book', 'both', 'bright', 'bring', 'brother', 'build', 'butterfly', 'button', 'buy', 'by',
  'call', 'calm', 'camera', 'can', 'car', 'care', 'cat', 'center', 'change', 'chat', 'check', 'choose', 'city', 'clean', 'clear', 'close', 'cloud', 'code', 'coffee', 'cold', 'color', 'colors', 'come', 'company', 'complete', 'control', 'cool', 'copy', 'could', 'country', 'create', 'crystal', 'custom',
  'dance', 'dark', 'data', 'day', 'deep', 'design', 'diamond', 'different', 'digital', 'dinner', 'direct', 'do', 'does', 'done', 'door', 'down', 'draw', 'dream', 'drink', 'drive', 'drop', 'dynamic',
  'each', 'early', 'earth', 'easy', 'eat', 'effect', 'effects', 'email', 'emoji', 'end', 'energy', 'enjoy', 'enough', 'enter', 'even', 'evening', 'ever', 'every', 'everyone', 'everything', 'example', 'eye',
  'face', 'fact', 'family', 'far', 'fast', 'favorite', 'feel', 'feeling', 'few', 'find', 'fine', 'finger', 'finish', 'fire', 'first', 'floating', 'flower', 'fly', 'focus', 'follow', 'food', 'for', 'forever', 'forget', 'form', 'free', 'friend', 'friends', 'from', 'front', 'full', 'fun', 'future',
  'gallery', 'game', 'games', 'glass', 'glide', 'glow', 'go', 'good', 'goodbye', 'great', 'green', 'group', 'grow', 'guess', 'guide',
  'hand', 'happen', 'happy', 'haptic', 'hard', 'have', 'he', 'head', 'health', 'hear', 'heart', 'hello', 'help', 'here', 'hey', 'hi', 'high', 'history', 'hold', 'home', 'hope', 'hot', 'hour', 'house', 'how', 'however', 'human',
  'i', 'ice', 'idea', 'if', 'image', 'imagine', 'important', 'in', 'include', 'incredible', 'inside', 'instant', 'into', 'iridescent', 'is', 'it', 'its',
  'job', 'join', 'joy', 'jump', 'just',
  'keep', 'key', 'keyboard', 'keys', 'kind', 'know',
  'language', 'large', 'laser', 'last', 'late', 'later', 'laugh', 'learn', 'leave', 'left', 'less', 'let', 'letter', 'life', 'light', 'like', 'line', 'link', 'list', 'listen', 'little', 'live', 'long', 'look', 'lose', 'love', 'luck', 'lunch',
  'magic', 'make', 'man', 'many', 'may', 'maybe', 'me', 'mean', 'meet', 'memory', 'message', 'middle', 'might', 'mind', 'minute', 'mirror', 'miss', 'mode', 'modern', 'moment', 'money', 'month', 'moon', 'more', 'morning', 'most', 'mother', 'move', 'movie', 'much', 'music', 'must', 'my',
  'name', 'nature', 'near', 'need', 'neon', 'never', 'new', 'news', 'next', 'nice', 'night', 'no', 'nobody', 'noise', 'normal', 'north', 'not', 'note', 'nothing', 'notice', 'now', 'number',
  'ocean', 'of', 'off', 'offer', 'office', 'often', 'oh', 'ok', 'okay', 'old', 'on', 'once', 'one', 'only', 'open', 'option', 'or', 'orange', 'order', 'other', 'our', 'out', 'outside', 'over', 'own',
  'page', 'paint', 'paper', 'park', 'part', 'party', 'pass', 'past', 'paste', 'pay', 'peace', 'people', 'perfect', 'perhaps', 'person', 'phone', 'photo', 'picture', 'piece', 'place', 'plan', 'planet', 'play', 'please', 'plus', 'point', 'position', 'possible', 'power', 'present', 'pretty', 'prism', 'privacy', 'probably', 'problem', 'project', 'promise', 'protect', 'public', 'pure', 'purple', 'push', 'put',
  'question', 'quick', 'quickly', 'quiet', 'quite',
  'rain', 'rainbow', 'read', 'ready', 'real', 'really', 'reason', 'receive', 'recent', 'record', 'red', 'remember', 'reply', 'report', 'rest', 'result', 'return', 'right', 'ring', 'ripple', 'river', 'road', 'room', 'rose', 'round', 'run',
  'safe', 'same', 'save', 'say', 'school', 'screen', 'search', 'second', 'secret', 'see', 'seem', 'send', 'sense', 'serious', 'service', 'set', 'seven', 'several', 'share', 'she', 'shine', 'short', 'should', 'show', 'side', 'sign', 'silent', 'silver', 'simple', 'since', 'sing', 'sister', 'sit', 'size', 'sky', 'sleep', 'slide', 'small', 'smart', 'smile', 'smooth', 'snow', 'so', 'social', 'soft', 'some', 'someone', 'something', 'sometimes', 'soon', 'sorry', 'sound', 'south', 'space', 'spark', 'speak', 'special', 'speed', 'spend', 'spirit', 'star', 'start', 'state', 'stay', 'step', 'still', 'stop', 'store', 'story', 'street', 'strong', 'study', 'style', 'such', 'suddenly', 'summer', 'sun', 'super', 'support', 'sure', 'sweet', 'swipe', 'system',
  'table', 'take', 'talk', 'tea', 'team', 'tell', 'ten', 'test', 'text', 'than', 'thank', 'thanks', 'that', 'the', 'their', 'them', 'then', 'there', 'these', 'they', 'thing', 'think', 'this', 'those', 'though', 'thought', 'three', 'through', 'time', 'to', 'today', 'together', 'tomorrow', 'tonight', 'too', 'top', 'touch', 'toward', 'transparent', 'travel', 'tree', 'true', 'trust', 'try', 'turn', 'two', 'type',
  'under', 'understand', 'unique', 'universe', 'until', 'up', 'update', 'us', 'use', 'useful', 'user', 'usually',
  'very', 'vibe', 'video', 'view', 'visit', 'voice',
  'wait', 'wake', 'walk', 'wall', 'want', 'warm', 'watch', 'water', 'wave', 'way', 'we', 'weather', 'week', 'welcome', 'well', 'west', 'what', 'when', 'where', 'which', 'while', 'white', 'who', 'whole', 'why', 'wide', 'will', 'win', 'wind', 'window', 'winter', 'wish', 'with', 'within', 'without', 'woman', 'wonder', 'word', 'words', 'work', 'world', 'worry', 'would', 'write', 'wrong',
  'year', 'yellow', 'yes', 'yesterday', 'yet', 'you', 'young', 'your', 'yourself',
  'zen', 'zero', 'zone', 'zoom',
];

export const ENGLISH_ABBREV: Record<string, string[]> = {
  thx: ['thanks', 'thankful', 'think'],
  ty: ['thanks', 'thankful', 'type'],
  pls: ['please', 'place', 'plus'],
  plz: ['please', 'place'],
  msg: ['message', 'messages'],
  kbd: ['keyboard', 'keys'],
  bcz: ['because', 'become'],
  bc: ['because', 'back'],
  tmr: ['tomorrow', 'time'],
  gm: ['morning', 'game'],
  gn: ['night', 'great'],
  idk: ['idea', 'understand'],
  omw: ['outside', 'today'],
  tbh: ['honest', 'thank'],
  btw: ['between', 'bright'],
  u: ['you', 'your', 'understand'],
  ur: ['your', 'you', 'update'],
  r: ['are', 'right', 'ready'],
  rn: ['now', 'rain', 'run'],
  w: ['with', 'what', 'will'],
  ppl: ['people', 'purple', 'place'],
};

export const SYMBOL_COMPLETIONS: Record<string, string[]> = {
  '@': ['@gmail.com', '@hotmail.com', '@outlook.com', '@icloud.com', '@yahoo.com'],
  '#': ['#viral', '#amor', '#teclado', '#música', '#foto', '#vitrokey'],
  '¿': ['¿Cómo?', '¿Qué?', '¿Dónde?', '¿Cuándo?', '¿Quién?', '¿Cuál?'],
  '¡': ['¡Hola!', '¡Gracias!', '¡Genial!', '¡Felicidades!', '¡Excelente!', '¡Increíble!'],
  ':': [':-)', ':D', ':P', ':/', ':O', ':*'],
  '/': ['https://', '/buscar', '/ayuda', '/compartir'],
  '$': ['$100', '$50', '$20', '$500', '$1,000'],
  '%': ['100%', '50%', '25%', '10%'],
  '(': ['(✧ω✧)', '(づ｡◕‿‿◕｡)づ', '(⌐■_■)', 'ʕ•ᴥ•ʔ'],
  '?': ['¿Qué?', '¿Cómo?', '¿Cuándo?', '¿Dónde?'],
  '!': ['¡Hola!', '¡Súper!', '¡Listo!', '¡Gracias!'],
  '+': ['+52', '+1', '+34', '+82'],
  '*': ['*gracias*', '*importante*', '✨', '★'],
  '-': ['—', '->', ':-)'],
  '"': ['"Hola"', '"Gracias"', '"Perfecto"'],
};

export const SYMBOL_TRIGGER_CHARS = new Set(Object.keys(SYMBOL_COMPLETIONS));

export function isOrderedSubsequence(pattern: string, target: string): boolean {
  if (!pattern || pattern.length > target.length) return false;
  let pi = 0;
  for (let i = 0; i < target.length && pi < pattern.length; i += 1) {
    if (target[i] === pattern[pi]) pi += 1;
  }
  return pi === pattern.length;
}

export function getActivePredictionToken(lang: LanguageId, text: string): string {
  if (!text) return '';
  if (text.endsWith(' ') || text.endsWith('\n')) return '';
  const symMatch = text.match(/([@#¿¡:$%(?!*+\-"'/][^\s]*)$/);
  if (symMatch && SYMBOL_TRIGGER_CHARS.has(symMatch[1][0])) {
    return symMatch[1];
  }
  if (lang === 'zh-cn') {
    const zh = text.match(/([a-zA-Z]+|[\u4e00-\u9fff]+)$/);
    return zh ? zh[0] : '';
  }
  if (lang === 'zh-tw') {
    const zy = text.match(/[ㄅ-ㄩˊˇˋ˙a-zA-Z]+$/);
    return zy ? zy[0] : '';
  }
  if (lang === 'ja') {
    const ja = text.match(/[ぁ-んァ-ヶーa-zA-Z]+$/);
    return ja ? ja[0] : '';
  }
  if (lang === 'ko') {
    const ko = text.match(/[ㄱ-ㅎㅏ-ㅣ가-힣]+$/);
    return ko ? ko[0] : '';
  }
  if (lang === 'th') {
    const th = text.match(/[ก-๙]+$/);
    return th ? th[0] : '';
  }
  const tokens = text.split(/\s+/);
  return tokens[tokens.length - 1] ?? '';
}

function getSymbolSuggestions(token: string): [string, string, string] | null {
  if (!token) return null;
  const first = token[0];
  const pool = SYMBOL_COMPLETIONS[first];
  if (!pool) return null;
  const rest = token.slice(1).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const matches = rest
    ? pool.filter((item) => {
        const cleanItem = item.slice(1).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
        return cleanItem.startsWith(rest) || cleanItem.includes(rest);
      })
    : pool;
  const merged = Array.from(new Set([...matches, ...pool]));
  return [merged[0] ?? pool[0], merged[1] ?? pool[1] ?? pool[0], merged[2] ?? pool[2] ?? pool[0]];
}

export function matchGlideWord(
  lang: LanguageId,
  swipedChars: string[],
  spanishPool: string[]
): string {
  if (swipedChars.length === 0) return '';
  if (lang === 'ko') {
    const jamoSeq = swipedChars.join('');
    const hit = KOREAN_WORDS.find((w) => decomposeHangulToJamo(w).startsWith(jamoSeq.slice(0, 2)));
    if (hit) return hit;
    return swipedChars.reduce((acc, ch) => composeKoreanInput(acc, ch), '');
  }
  const cleanSeq = swipedChars.join('').toLowerCase();
  if (cleanSeq.length <= 1) return cleanSeq;
  const first = cleanSeq[0];
  const last = cleanSeq[cleanSeq.length - 1];
  const pool = lang === 'en' ? ENGLISH_VOCAB : spanishPool;

  let bestWord = cleanSeq;
  let bestScore = -1;
  for (const word of pool) {
    const norm = word.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
    if (norm[0] !== first) continue;
    let score = norm[norm.length - 1] === last ? 4 : 0;
    let cursor = 0;
    for (const c of norm) {
      const idx = cleanSeq.indexOf(c, cursor);
      if (idx >= 0) {
        score += 2;
        cursor = idx;
      }
    }
    score -= Math.abs(norm.length - Math.min(norm.length, cleanSeq.length)) * 0.4;
    if (score > bestScore) {
      bestScore = score;
      bestWord = word;
    }
  }
  return bestScore >= 4 ? bestWord : cleanSeq;
}

export function getMultilingualSuggestions(
  lang: LanguageId,
  text: string,
  spanishFallback: [string, string, string],
  koDialect: KoreanDialectId = 'all'
): [string, string, string] {
  const activeToken = getActivePredictionToken(lang, text);
  const symbolHits = getSymbolSuggestions(activeToken);
  if (symbolHits) return symbolHits;

  const trimmedTokens = text.trim().split(/\s+/).filter(Boolean);
  const lastSpaceToken = (trimmedTokens[trimmedTokens.length - 1] ?? '').toLowerCase();
  const tailChar = text.slice(-1);

  if (lang === 'en') {
    if (!activeToken || text.endsWith(' ')) {
      const nextEn: Record<string, [string, string, string]> = {
        hello: ['friends', 'world', 'everyone'],
        good: ['morning', 'night', 'idea'],
        thank: ['you', 'everyone', 'always'],
        transparent: ['keyboard', 'glass', 'colors'],
        floating: ['keys', 'glow', 'keyboard'],
        how: ['are', 'is', 'about'],
        see: ['you', 'later', 'soon'],
      };
      return nextEn[lastSpaceToken] ?? ['transparent', 'iridescent', 'keyboard'];
    }
    const cleanQ = activeToken.toLowerCase();
    const preserveCap = activeToken[0] && activeToken[0] === activeToken[0].toUpperCase() && activeToken[0] !== activeToken[0].toLowerCase();
    const abbrev = ENGLISH_ABBREV[cleanQ] ?? [];
    const prefixHits = ENGLISH_VOCAB.filter((w) => w.startsWith(cleanQ)).sort((a, b) => {
      if (a === cleanQ && b !== cleanQ) return 1;
      if (b === cleanQ && a !== cleanQ) return -1;
      return a.length - b.length;
    });
    const subseqStartHits =
      prefixHits.length < 3 && cleanQ.length >= 2
        ? ENGLISH_VOCAB.filter((w) => w[0] === cleanQ[0] && !w.startsWith(cleanQ) && isOrderedSubsequence(cleanQ, w))
        : [];
    const subseqAnywhereHits =
      prefixHits.length + subseqStartHits.length < 3 && cleanQ.length >= 2
        ? ENGLISH_VOCAB.filter((w) => w[0] !== cleanQ[0] && isOrderedSubsequence(cleanQ, w))
        : [];
    const initialCharHits =
      prefixHits.length + subseqStartHits.length + subseqAnywhereHits.length < 3 && cleanQ.length >= 1
        ? ENGLISH_VOCAB.filter((w) => w[0] === cleanQ[0])
        : [];
    const merged = Array.from(
      new Set([...abbrev, ...prefixHits, ...subseqStartHits, ...subseqAnywhereHits, ...initialCharHits, 'transparent', 'keyboard', 'glow'])
    );
    const top3: [string, string, string] = [merged[0], merged[1], merged[2]];
    if (preserveCap) {
      return [
        top3[0].charAt(0).toUpperCase() + top3[0].slice(1),
        top3[1].charAt(0).toUpperCase() + top3[1].slice(1),
        top3[2].charAt(0).toUpperCase() + top3[2].slice(1),
      ];
    }
    return top3;
  }

  if (lang === 'zh-cn') {
    if (activeToken) {
      const hanziHits = ZH_HANZI_COMBO_SEEDS[activeToken] ?? [];
      const hanziPrefixHits = Object.keys(ZH_HANZI_COMBO_SEEDS)
        .filter((k) => k !== activeToken && k.startsWith(activeToken))
        .flatMap((k) => ZH_HANZI_COMBO_SEEDS[k]);
      const py = hanziKeysToPinyin(activeToken).toLowerCase();
      const exact = PINYIN_SIMPLIFIED[py] ?? [];
      const prefixKeys = Object.keys(PINYIN_SIMPLIFIED)
        .filter((k) => k !== py && k.startsWith(py))
        .sort((a, b) => a.length - b.length);
      const prefixWords = prefixKeys.flatMap((k) => PINYIN_SIMPLIFIED[k]);
      const subseqWords =
        hanziHits.length + exact.length + prefixWords.length < 3 && py.length >= 2
          ? Object.keys(PINYIN_SIMPLIFIED)
              .filter((k) => k.length >= py.length && isOrderedSubsequence(py, k))
              .sort((a, b) => a.length - b.length)
              .flatMap((k) => PINYIN_SIMPLIFIED[k])
          : [];
      const initialFallback =
        hanziHits.length + exact.length + prefixWords.length + subseqWords.length < 3
          ? (ZH_HANZI_COMBO_SEEDS[activeToken[0]] ?? PINYIN_SIMPLIFIED[py[0]] ?? [])
          : [];
      const merged = Array.from(
        new Set([
          ...hanziHits,
          ...exact,
          ...hanziPrefixHits,
          ...prefixWords,
          ...subseqWords,
          ...initialFallback,
          '你好',
          '我们',
          '谢谢',
        ])
      );
      return [merged[0], merged[1], merged[2]];
    }
    if (tailChar && CHINESE_NEXT_WORD[tailChar]) {
      return CHINESE_NEXT_WORD[tailChar];
    }
    return ['你好', '透明键盘', '流光'];
  }

  if (lang === 'zh-tw') {
    const zy = activeToken.toLowerCase();
    if (zy) {
      const exact = ZHUYIN_TRADITIONAL[zy] ?? [];
      const prefixWords = Object.keys(ZHUYIN_TRADITIONAL)
        .filter((k) => k !== zy && k.startsWith(zy))
        .sort((a, b) => a.length - b.length)
        .flatMap((k) => ZHUYIN_TRADITIONAL[k]);
      const initialHits = ZHUYIN_TRADITIONAL[zy[0]] ?? [];
      const merged = Array.from(new Set([...exact, ...prefixWords, ...initialHits, '臺灣', '你好', '謝謝']));
      return [merged[0], merged[1], merged[2]];
    }
    if (tailChar && CHINESE_NEXT_WORD[tailChar]) return CHINESE_NEXT_WORD[tailChar];
    return ['臺灣', '透明鍵盤', '流光'];
  }

  if (lang === 'ja') {
    if (activeToken) {
      const lower = activeToken.toLowerCase();
      if (/^[a-z]+$/.test(lower)) {
        const exact = JA_ROMAJI_MAP[lower] ?? [];
        const prefixWords = Object.keys(JA_ROMAJI_MAP)
          .filter((k) => k !== lower && k.startsWith(lower))
          .sort((a, b) => a.length - b.length)
          .flatMap((k) => JA_ROMAJI_MAP[k]);
        const initialHits = JA_ROMAJI_MAP[lower[0]] ?? [];
        const merged = Array.from(new Set([...exact, ...prefixWords, ...initialHits, 'ありがとう', 'こんにちは', 'かわいい']));
        return [merged[0], merged[1], merged[2]];
      }
      for (let start = 0; start < activeToken.length; start += 1) {
        const slice = activeToken.slice(start);
        const exactHits = JAPANESE_WORDS.filter((w) => w.startsWith(slice));
        const foldedSlice = foldJapaneseKana(slice);
        const foldedHits = JAPANESE_WORDS.filter(
          (w) => !w.startsWith(slice) && foldJapaneseKana(w).startsWith(foldedSlice)
        );
        const subseqHits =
          exactHits.length + foldedHits.length < 3 && foldedSlice.length >= 2
            ? JAPANESE_WORDS.filter((w) => isOrderedSubsequence(foldedSlice, foldJapaneseKana(w)))
            : [];
        if (exactHits.length > 0 || foldedHits.length > 0 || subseqHits.length > 0) {
          const tailHints = JAPANESE_SUGGESTIONS[slice.slice(-1)] ?? [];
          const merged = Array.from(
            new Set([...exactHits, ...foldedHits, ...subseqHits, ...tailHints, 'ありがとう', 'こんにちは', '透明キーボード'])
          );
          return [merged[0], merged[1], merged[2]];
        }
      }
      const firstHints = JAPANESE_SUGGESTIONS[activeToken[0]] ?? [];
      const tailHints = tailChar ? (JAPANESE_SUGGESTIONS[tailChar] ?? []) : [];
      if (firstHints.length > 0 || tailHints.length > 0) {
        const merged = Array.from(new Set([...tailHints, ...firstHints, 'こんにちは', 'ありがとう', '透明キーボード']));
        return [merged[0], merged[1], merged[2]];
      }
    }
    if (tailChar && JAPANESE_SUGGESTIONS[tailChar]) return JAPANESE_SUGGESTIONS[tailChar];
    return ['こんにちは', 'ありがとう', '透明キーボード'];
  }

  if (lang === 'ko') {
    const koPool = getKoreanWordPool(koDialect);
    const koPrev = trimmedTokens[trimmedTokens.length - 1] ?? '';
    if (text.endsWith(' ') && koPrev) {
      if (KOREAN_NEXT_WORDS[koPrev]) return KOREAN_NEXT_WORDS[koPrev];
    }
    if (activeToken) {
      // 1. Direct Hangul syllable prefix ("사" -> "사랑", "사람", "사진")
      const exactHits = koPool.filter((w) => w.startsWith(activeToken));
      // 2. Real-time Jamo progression ("ㅅㅏㄹ" / "살" -> "사랑", "사랑해요", "사람")
      const typedJamo = decomposeHangulToJamo(activeToken);
      const jamoSeqHits = koPool.filter(
        (w) => !w.startsWith(activeToken) && decomposeHangulToJamo(w).startsWith(typedJamo)
      );
      // 3. Consonant-only Choseong prefix ("ㅇㅇ" -> "우유", "아이", "이유"; "ㅇㅅ" -> "예상", "약속"; "ㄱㄱ" -> "꼭", "가까워")
      const isConsonantsOnly = Array.from(activeToken).every((ch) => CHOSEONG.includes(ch));
      const choseongHits = isConsonantsOnly
        ? koPool.filter(
            (w) =>
              !w.startsWith(activeToken) &&
              extractHangulChoseong(w).startsWith(activeToken)
          )
        : [];
      // 4. Ordered Choseong subsequence ("ㅇㅅ" -> "안녕하세요", "ㅇㅇ" -> "안녕하세요" etc.)
      const choseongSubseqHits =
        isConsonantsOnly && activeToken.length >= 2
          ? koPool.filter((w) => isOrderedSubsequence(activeToken, extractHangulChoseong(w)))
          : [];
      // 5. Ordered Jamo subsequence anywhere (repeated vowels "ㅏㅏ" -> "사랑"/"아빠", or arbitrary consonant+stroke combos!)
      const jamoSubseqHits =
        typedJamo.length >= 2
          ? koPool.filter((w) => isOrderedSubsequence(typedJamo, decomposeHangulToJamo(w)))
          : [];
      // 6. Contains match + vowel/initial Jamo fallbacks
      const containsHits = koPool.filter((w) => w.includes(activeToken) && !w.startsWith(activeToken));
      const vowelHints = KOREAN_VOWEL_HINTS[tailChar] ?? KOREAN_VOWEL_HINTS[activeToken[0]] ?? [];
      const firstCh = activeToken[0];
      const initialJamoHits = CHOSEONG.includes(firstCh)
        ? koPool.filter((w) => extractHangulChoseong(w).startsWith(firstCh))
        : [];

      const dialectDefaults =
        koDialect === 'busan'
          ? ['뭐하노', '억수로', '고맙데이']
          : koDialect === 'jeju'
          ? ['혼저옵서예', '폭싹속았수다', '반갑수다']
          : ['안녕하세요', '사랑해요', '감사합니다'];

      const combined = Array.from(
        new Set([
          ...exactHits,
          ...jamoSeqHits,
          ...choseongHits,
          ...choseongSubseqHits,
          ...jamoSubseqHits,
          ...containsHits,
          ...vowelHints,
          ...initialJamoHits,
          ...dialectDefaults,
        ])
      );
      return [combined[0], combined[1], combined[2]];
    }
    if (koDialect === 'busan') return ['뭐하노', '억수로', '살아있네'];
    if (koDialect === 'jeju') return ['혼저옵서예', '맨도롱또똣', '폭싹속았수다'];
    return ['안녕하세요', '감사합니다', '사랑해요'];
  }

  if (lang === 'th') {
    if (activeToken) {
      const starts = THAI_WORDS.filter((w) => w.startsWith(activeToken));
      const contains = THAI_WORDS.filter((w) => !w.startsWith(activeToken) && w.includes(activeToken));
      const subseq =
        starts.length + contains.length < 3 && activeToken.length >= 2
          ? THAI_WORDS.filter((w) => isOrderedSubsequence(activeToken, w))
          : [];
      const firstCharHits = THAI_WORDS.filter((w) => w.startsWith(activeToken[0]));
      const combined = Array.from(
        new Set([...starts, ...contains, ...subseq, ...firstCharHits, 'สวัสดี', 'ขอบคุณ', 'คีย์บอร์ดโปร่งใส'])
      );
      return [combined[0], combined[1], combined[2]];
    }
    return ['สวัสดี', 'ขอบคุณ', 'คีย์บอร์ดโปร่งใส'];
  }

  return spanishFallback;
}
