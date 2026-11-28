import {
  CHINESE_NEXT_WORD,
  CHOSEONG,
  ENGLISH_ABBREV,
  ENGLISH_VOCAB,
  JA_ROMAJI_MAP,
  JAPANESE_SUGGESTIONS,
  JAPANESE_WORDS,
  JONGSEONG,
  JUNGSEONG,
  KOREAN_NEXT_WORDS,
  KOREAN_VOWEL_HINTS,
  KoreanDialectId,
  LanguageId,
  PINYIN_SIMPLIFIED,
  SYMBOL_COMPLETIONS,
  SYMBOL_TRIGGER_CHARS,
  THAI_WORDS,
  ZH_HANZI_COMBO_SEEDS,
  ZHUYIN_TRADITIONAL,
  composeKoreanInput,
  decomposeHangulToJamo,
  extractHangulChoseong,
  extractHangulConsonantSkeleton,
  foldJapaneseKana,
  getKoreanWordPool,
  hanziKeysToPinyin,
  isOrderedSubsequence,
} from '../data/languages';
import { SPANISH_VOCAB, getSpanishSuggestions, stripAccents } from '../data/spanishDictionary';

export interface ActiveSequenceTarget {
  /** Normalized active sequence without extra spaces for jamo chains (e.g. 'ㅇㅇ' from 'ㅇ ㅇ') */
  token: string;
  /** Exact number of trailing characters in the editor that selecting a suggestion should replace */
  replaceLen: number;
  /** True if the active token starts with a symbol trigger like @ # ¿ ¡ etc. */
  isSymbolTrigger: boolean;
  /** True if the Korean token came from space-separated standalone Jamo (e.g. 'ㅇ ㅇ') */
  isSpacedJamo: boolean;
}

const KO_SYLLABLE_COMBO_SEEDS: Record<string, string[]> = {
  'ㅇ': ['이', '아', '안녕', '오늘', '응', '이야기'],
  'ㅇㅇ': ['이', '용', '응', '영', '양', '우유', '아이', '이유', '영원'],
  'ㅇㅇㅇ': ['이야기', '연예인', '응원해', '이유없이', '아이스아메리카노', '응원'],
  'ㅇㅇㅠ': ['이유', '우유', '여유', '유유'],
  'ㅇㅇㅏ': ['아이', '안아', '이야기', '양', '아이스아메리카노'],
  'ㅇㅇㅗ': ['오이', '이용', '영원', '오후', '오늘'],
  'ㅇㅇㅓ': ['어여', '여유', '영어', '어제'],
  'ㅇㅇㅡ': ['응', '으응', '이응', '음악'],
  'ㅇㅇㅎ': ['이해', '여행', '영혼', '안녕히', '응원'],
  'ㅇㅇㅅ': ['예상', '일상', '안심', '웃음', '역사', '예술'],
  'ㄱ': ['그', '가', '고마워요', '괜찮아요', '감사합니다'],
  'ㄱㄱ': ['국', '곡', '각', '꼭', '건강', '감각', '가까워', '고고'],
  'ㄱㄱㄱ': ['가까워', '건강관리', '고구마', '기억과', '감사합니다'],
  'ㄴ': ['나', '너', '내일', '누구', '너무'],
  'ㄴㄴ': ['눈', '난', '누나', '눈물', '나눔', '내일'],
  'ㄷ': ['다', '더', '대박', '도착', '달빛'],
  'ㄷㄷ': ['단단', '두근두근', '대단해', '도착했어요'],
  'ㄹ': ['라', '리', '로', '러브', '리듬'],
  'ㄹㄹ': ['랄라', '룰루', '리듬', '롤러코스터'],
  'ㅁ': ['뭐', '마음', '미안해', '맛있어요'],
  'ㅁㅁ': ['몸', '맘', '마음', '모모', '메모', '만남'],
  'ㅂ': ['보', '바다', '보고싶어요', '반가워요'],
  'ㅂㅂ': ['밥', '바보', '부분', '비빔밥', '보고싶어요', '별빛'],
  'ㅅ': ['사', '사랑해요', '사진', '시간'],
  'ㅅㅅ': ['세상', '순서', '사실', '소식', '식사', '상상', '산책', '선생님'],
  'ㅅㄹ': ['사랑', '사랑해', '사랑해요', '사람', '사랑합니다'],
  'ㅅㄹㅎ': ['사랑해', '사랑해요', '사랑합니다', '사랑한다'],
  'ㅅㄹㅎㅇ': ['사랑해요', '사랑합니다'],
  'ㅈ': ['저', '좋아요', '지금', '정말'],
  'ㅈㅈ': ['집중', '자주', '존중', '진짜', '정직', '자연'],
  'ㅊ': ['친', '친구', '최고', '축하해요'],
  'ㅊㅊ': ['추천', '축하', '칭찬', '차근차근'],
  'ㅋ': ['크', '커피', '키보드', '쿠키'],
  'ㅋㅋ': ['ㅋㅋㅋ', '코코아', '쿠키', '키보드'],
  'ㅌ': ['투', '투명', '투명키보드', '티타임'],
  'ㅌㅌ': ['튼튼', '톡톡', '투명'],
  'ㅍ': ['파', '파란색', '편지', '파이팅'],
  'ㅍㅍ': ['폭포', '팡팡', '편안한'],
  'ㅎ': ['하', '행복해요', '한국', '화이팅'],
  'ㅎㅎ': ['형', '향', '하하하', 'ㅎㅎㅎ', '행복', '행복해요', '환영해요'],
  'ㅇㅅ': ['예상', '약속', '일상', '안심', '웃음', '역사', '예술', '인사'],
  'ㅇㅎ': ['이해', '유행', '여행', '영혼', '응원'],
  'ㅎㅇ': ['형', '향', '환영', '화이팅', '행복'],
  'ㅂㄱ': ['반가워요', '보고싶어요', '비교', '방금'],
  'ㄱㅅ': ['감사', '감사합니다', '감사해요', '고생'],
  'ㄱㅅㅎ': ['감사해요', '감사합니다', '고생'],
  'ㅊㅎ': ['축하', '축하해요', '친구'],
  'ㅇㄴ': ['안녕', '안녕하세요', '아니요', '언니', '오늘'],
  'ㅁㅇ': ['마음', '미안해', '미안해요', '무엇'],
  'ㅏㅏ': ['아아', '아빠', '아침', '아름다운'],
  'ㅏㅓ': ['아어', '아이', '어머니', '어제'],
  'ㅏㅗ': ['아오', '와', '왕', '완벽'],
  'ㅏㅜ': ['아우', '아우라', '우유', '우주'],
  'ㅏㅡ': ['아으', '마음', '바람', '가을'],
  'ㅏㅣ': ['애', '아이', '애정', '아이스'],
  'ㅏㅏㄴ': ['안녕', '안아', '아니요', '아닌'],
  'ㅏㄴ': ['안', '안녕', '아니', '아니요', '안아'],
  'ㅓㅏ': ['어아', '엄마', '어머니'],
  'ㅓㅓ': ['어어', '어디', '서울', '어제'],
  'ㅓㅗ': ['어오', '서울', '여유'],
  'ㅓㅜ': ['어우', '워', '서울', '겨울'],
  'ㅓㅡ': ['어으', '여름', '느낌'],
  'ㅓㅣ': ['에', '에어', '에너지', '게임'],
  'ㅗㅏ': ['와', '왕', '완벽', '완전', '와우'],
  'ㅗㅏㅇ': ['왕', '왕자', '왕관'],
  'ㅗㅐ': ['왜', '왠지', '괜찮아요'],
  'ㅗㅓ': ['오어', '오늘', '오래'],
  'ㅗㅗ': ['오오', '오늘', '좋아요', '고마워요', '오후'],
  'ㅗㅜ': ['오우', '오후', '우유', '오류'],
  'ㅗㅡ': ['오으', '오늘', '음악'],
  'ㅗㅣ': ['외', '오이', '외국', '외출'],
  'ㅗㄴ': ['온', '오늘', '온기'],
  'ㅜㅏ': ['우아', '우와', '우아해'],
  'ㅜㅓ': ['워', '원', '원래', '응원'],
  'ㅜㅓㄴ': ['원', '원래', '원해', '응원'],
  'ㅜㅔ': ['웨', '웨딩', '스웨터'],
  'ㅜㅗ': ['우오', '우주', '우리'],
  'ㅜㅜ': ['우유', '우리', '우주', '우산'],
  'ㅜㅡ': ['우으', '우승', '구름'],
  'ㅜㅣ': ['위', '위로', '위치', '위험'],
  'ㅜㄹ': ['울', '우리', '울림'],
  'ㅡㅏ': ['으아', '음악', '희망'],
  'ㅡㅓ': ['으어', '그것', '언어'],
  'ㅡㅗ': ['으오', '음악', '고마워'],
  'ㅡㅜ': ['으우', '우유', '구름'],
  'ㅡ ㅡ': ['응', '음악', '그냥', '느낌'],
  'ㅡㅡ': ['응', '음악', '그냥', '느낌'],
  'ㅡㅣ': ['의', '의미', '의사', '희망'],
  'ㅣㅏ': ['이아', '이야기', '아이'],
  'ㅣㅓ': ['이어', '여유', '여행', '영어'],
  'ㅣㅗ': ['이오', '오이', '이용', '이온'],
  'ㅣㅜ': ['이우', '이유', '이웃', '우유'],
  'ㅣㅡ': ['이으', '이응', '이름', '음악'],
  'ㅣㅣ': ['이이', '아이', '오이', '이름'],
  'ㅣㄹ': ['일', '일상', '일요일', '이야기'],
  'ㅐㅐ': ['애애', '매일', '행복', '사랑해'],
  'ㅔㅔ': ['에에', '세계', '네트워크', '게임'],
  'ㅑㅑ': ['야야', '야구', '야경', '약속'],
  'ㅕㅕ': ['여여', '여행', '여름', '여유'],
  'ㅛㅛ': ['요요', '요리', '요즘', '용기'],
  'ㅠㅠ': ['유유', '유리', '우유', '유행'],
};

const KO_SINGLE_WORDS_FALLBACK: string[] = [
  '안녕하세요', '감사합니다', '사랑해요', '고마워요', '괜찮아요', '보고싶어요',
  '행복해요', '좋아요', '이야기', '오늘', '내일', '투명키보드', '반가워요',
  '파이팅', '응원', '마음', '친구', '시간', '우주', '별빛',
];

const EN_SINGLE_WORDS_FALLBACK: string[] = [
  'transparent', 'iridescent', 'keyboard', 'awesome', 'amazing', 'beautiful',
  'floating', 'glowing', 'tomorrow', 'friends', 'magical', 'universe',
];

const EN_SEQUENCE_MAP: Record<string, string[]> = {
  il: ['illuminate', 'illusion', 'love'],
  ilu: ['illuminate', 'illustration', 'luminous'],
  hru: ['hello', 'here', 'hurry'],
  hyd: ['hydrate', 'hello', 'hybrid'],
  tyvm: ['thanks', 'thankful', 'tomorrow'],
  tysm: ['thanks', 'thankful', 'today'],
  gm: ['morning', 'game', 'glow'],
  gn: ['night', 'great', 'glowing'],
  hgd: ['happy', 'great', 'good'],
  sys: ['system', 'soon', 'sparkle'],
  brb: ['bright', 'back', 'brilliant'],
  kbd: ['keyboard', 'keys', 'keyboards'],
};

const ES_SINGLE_WORDS_FALLBACK: string[] = [
  'transparente', 'tornasol', 'gracias', 'teclado', 'brillante',
  'mágico', 'cosmos', 'naturaleza', 'genial', 'perfecto',
];

const ZH_CN_SINGLE_WORDS_FALLBACK: string[] = [
  '你好', '谢谢', '透明键盘', '我们', '今天', '明天',
  '开心', '朋友', '晚安', '魔法', '宇宙', '自然',
];

const ZH_CN_PHRASE_SEEDS: Record<string, string[]> = {
  nihao: ['你好', '你们好', '高兴'],
  nh: ['你好', '你好吗', '开心'],
  nhm: ['你好吗', '你好', '开心'],
  wxh: ['喜欢', '我喜欢', '快乐'],
  wxhn: ['喜欢你', '爱你', '开心'],
  jttq: ['今天', '天气', '晴天'],
  jt: ['今天', '家庭', '交通'],
  xx: ['谢谢', '学习', '休息'],
  xxn: ['谢谢你', '感谢', '谢谢'],
  za: ['早安', '早上', '早点'],
  wa: ['晚安', '晚上', '完美'],
  mgx: ['没关系', '关系', '微笑'],
  tmk: ['透明键盘', '透明', '键盘'],
  wmyq: ['我们', '一起', '朋友'],
};

const ZH_TW_SINGLE_WORDS_FALLBACK: string[] = [
  '臺灣', '你好', '謝謝', '透明鍵盤', '今天', '明天',
  '開心', '朋友', '晚安', '魔法', '宇宙', '自然',
];

const JA_SINGLE_WORDS_FALLBACK: string[] = [
  'こんにちは', 'ありがとう', '透明キーボード', 'おはよう', 'おやすみ',
  'よろしく', 'きれい', 'かわいい', '魔法', '宇宙', '未来', '桜',
];

const JA_KANA_SEQUENCE_SEEDS: Record<string, string[]> = {
  'ああ': ['ああ', 'ありがとう', '明日', '青空', '愛してる'],
  'あい': ['愛してる', 'あいたい', '青空', 'あいさつ'],
  'あお': ['青空', '青', 'あおい'],
  'いえ': ['家', 'いえ', 'いいえ'],
  'うえ': ['上', 'うれしい'],
  'えい': ['永遠', '映画', '英語'],
  'おう': ['おうえん', '王様', 'おはよう'],
  'かか': ['かわいい', 'かっこいい', '輝き', 'かぞく'],
  'ささ': ['最高', 'さくら', 'さようなら'],
  'たた': ['楽しい', 'ただいま', '大好き'],
  'なな': ['なまえ', 'なつ', 'なるほど'],
  'はは': ['おはよう', 'はな', 'はる', 'ばしょ'],
  'まま': ['まいにち', 'またね', 'まほう'],
  'やや': ['やった', 'やま', 'やさしい'],
  'らら': ['らく', 'ライト', 'らいく'],
  'わわ': ['わたし', 'わくわく', 'わかる'],
  'いい': ['いいね', 'いま', 'いっしょ', 'いってきます'],
  'きき': ['きれい', 'きらきら', '今日', '気持ち'],
  'ここ': ['こんにちは', 'こんばんは', '心', 'ここ'],
  'すす': ['すごい', 'すてき', 'すき', 'すみません'],
  'とと': ['透明', 'ともだち', '透明キーボード', '東京'],
  'にに': ['日本語', '虹色', '日本'],
  'おお': ['おはよう', 'おはようございます', 'おいしい', 'おやすみなさい'],
  'ありが': ['ありがとう', 'ありがとうございます'],
  'おはよ': ['おはよう', 'おはようございます'],
  'こんに': ['こんにちは', '今夜'],
  'おやす': ['おやすみ', 'おやすみなさい'],
  'よろし': ['よろしく', 'よろしくお願いします'],
};

function isSingleWordPrediction(word: string): boolean {
  const trimmed = word.trim();
  if (!trimmed) return false;
  if (/\s/.test(trimmed)) return false;
  if (/[，。、？！,?!]/.test(trimmed)) return false;
  return true;
}

function finalizeSingleWords(items: string[], limit: number): string[] {
  return Array.from(new Set(items.filter(isSingleWordPrediction))).slice(0, limit);
}

function isStandaloneJamo(ch: string): boolean {
  if (!ch) return false;
  const code = ch.charCodeAt(0);
  return code >= 0x3131 && code <= 0x3163;
}

const COMPOUND_VOWEL_PAIRS: Record<string, Record<string, string>> = {
  'ㅗ': { 'ㅏ': 'ㅘ', 'ㅐ': 'ㅙ', 'ㅣ': 'ㅚ' },
  'ㅜ': { 'ㅓ': 'ㅝ', 'ㅔ': 'ㅞ', 'ㅣ': 'ㅟ' },
  'ㅡ': { 'ㅣ': 'ㅢ' },
  'ㅏ': { 'ㅣ': 'ㅐ', 'ㅗ': 'ㅘ' },
  'ㅓ': { 'ㅣ': 'ㅔ', 'ㅜ': 'ㅝ' },
  'ㅑ': { 'ㅣ': 'ㅒ' },
  'ㅕ': { 'ㅣ': 'ㅖ' },
  'ㅣ': { 'ㅡ': 'ㅢ', 'ㅗ': 'ㅚ', 'ㅜ': 'ㅟ', 'ㅏ': 'ㅐ', 'ㅓ': 'ㅔ' },
};

/**
 * Dynamically builds Korean syllables from Jamo & ALL vowel-to-vowel sequences
 * like 'ㅇㅇ', 'ㄱㄱ', 'ㅗㅏ', 'ㅜㅓ', 'ㅡㅣ', 'ㅏㅓ', 'ㅗㅏㅇ', 'ㅏㅏ'
 * so every combination writes and predicts real single Hangul words/syllables.
 */
function synthesizeKoreanSyllables(jamoSeq: string): string[] {
  if (!jamoSeq) return [];
  const results: string[] = [];

  const composed = Array.from(jamoSeq).reduce((acc, ch) => composeKoreanInput(acc, ch), '');
  if (composed && composed !== jamoSeq && !/[ㄱ-ㅎㅏ-ㅣ]$/.test(composed)) {
    results.push(composed);
  }

  const chars = Array.from(jamoSeq);
  const commonVowels = ['ㅣ', 'ㅛ', 'ㅡ', 'ㅕ', 'ㅑ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ'];
  const ieungIdx = CHOSEONG.indexOf('ㅇ');

  // 1. Standalone 2-vowel or 3-vowel+consonant compound synthesis (e.g. ㅗ+ㅏ -> 와, ㅗ+ㅏ+ㅇ -> 왕, ㅜ+ㅓ -> 워, ㅜ+ㅓ+ㄴ -> 원, ㅡ+ㅣ -> 의)
  if (chars.length >= 2 && JUNGSEONG.includes(chars[0]) && JUNGSEONG.includes(chars[1]) && ieungIdx !== -1) {
    const mergedV = COMPOUND_VOWEL_PAIRS[chars[0]]?.[chars[1]];
    if (mergedV) {
      const mvIdx = JUNGSEONG.indexOf(mergedV);
      if (mvIdx !== -1) {
        if (chars.length === 2) {
          results.push(String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + mvIdx * 28));
          for (const fin of ['ㅇ', 'ㄴ', 'ㄹ', 'ㄱ']) {
            const jIdx = JONGSEONG.indexOf(fin);
            if (jIdx > 0) results.push(String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + mvIdx * 28 + jIdx));
          }
        } else if (chars.length === 3 && JONGSEONG.indexOf(chars[2]) > 0) {
          const jIdx = JONGSEONG.indexOf(chars[2]);
          results.push(String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + mvIdx * 28 + jIdx));
        }
      }
    }
  }

  // 2. Two consonants: e.g. ㅇㅇ -> 이, 용, 응, 영, 양, 웅, 앙, 옹
  if (chars.length === 2 && CHOSEONG.includes(chars[0]) && CHOSEONG.includes(chars[1])) {
    const choIdx = CHOSEONG.indexOf(chars[0]);
    const jongIdx = JONGSEONG.indexOf(chars[1]);
    const openVowels = chars[0] === 'ㅇ' ? ['ㅣ', 'ㅏ', 'ㅗ', 'ㅜ'] : ['ㅏ', 'ㅓ', 'ㅗ', 'ㅣ'];
    for (const v of openVowels) {
      const vIdx = JUNGSEONG.indexOf(v);
      if (vIdx !== -1) {
        results.push(String.fromCharCode(0xac00 + choIdx * 21 * 28 + vIdx * 28));
      }
    }
    if (jongIdx > 0) {
      for (const v of commonVowels) {
        const vIdx = JUNGSEONG.indexOf(v);
        if (vIdx !== -1) {
          results.push(String.fromCharCode(0xac00 + choIdx * 21 * 28 + vIdx * 28 + jongIdx));
        }
      }
    }
  } else if (chars.length === 1 && CHOSEONG.includes(chars[0])) {
    const choIdx = CHOSEONG.indexOf(chars[0]);
    const topV = chars[0] === 'ㅇ' ? ['ㅣ', 'ㅏ', 'ㅗ', 'ㅜ', 'ㅡ'] : ['ㅏ', 'ㅓ', 'ㅗ', 'ㅣ', 'ㅡ'];
    for (const v of topV) {
      const vIdx = JUNGSEONG.indexOf(v);
      if (vIdx !== -1) {
        results.push(String.fromCharCode(0xac00 + choIdx * 21 * 28 + vIdx * 28));
      }
    }
  } else if (chars.every((c) => JUNGSEONG.includes(c))) {
    // Any pure vowel combo: ㅏㅓ -> 아어, ㅏㅏ -> 아아, ㅗㅏ -> 와/오아, ㅡㅣ -> 의/으이
    if (ieungIdx !== -1) {
      const multi = chars
        .map((vc) => {
          const vi = JUNGSEONG.indexOf(vc);
          return vi !== -1 ? String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + vi * 28) : vc;
        })
        .join('');
      if (multi.length >= 2) results.push(multi);
      const vIdx = JUNGSEONG.indexOf(chars[0]);
      if (vIdx !== -1) {
        results.push(String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + vIdx * 28));
        for (const fin of ['ㅇ', 'ㄴ', 'ㄱ', 'ㄹ']) {
          const jIdx = JONGSEONG.indexOf(fin);
          if (jIdx > 0) {
            results.push(String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + vIdx * 28 + jIdx));
          }
        }
      }
    }
  } else if (chars.length >= 2) {
    // Mixed arbitrary sequence fallback: e.g. ㅏㄴ -> 안, ㅇㅇㅠ -> 이유, ㅋㅌㅍ -> 카타파
    if (chars.length === 2 && JUNGSEONG.includes(chars[0]) && JONGSEONG.indexOf(chars[1]) > 0) {
      const vIdx = JUNGSEONG.indexOf(chars[0]);
      const jIdx = JONGSEONG.indexOf(chars[1]);
      if (ieungIdx !== -1 && vIdx !== -1 && jIdx > 0) {
        results.push(String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + vIdx * 28 + jIdx));
      }
    }
    let assembled = '';
    for (let i = 0; i < chars.length; i += 1) {
      const ch = chars[i];
      if (CHOSEONG.includes(ch)) {
        const next = chars[i + 1];
        if (next && JUNGSEONG.includes(next)) {
          assembled = composeKoreanInput(assembled, ch);
          assembled = composeKoreanInput(assembled, next);
          i += 1;
        } else {
          const cIdx = CHOSEONG.indexOf(ch);
          const vIdx = JUNGSEONG.indexOf(ch === 'ㅇ' ? 'ㅣ' : 'ㅏ');
          if (cIdx !== -1 && vIdx !== -1) {
            assembled += String.fromCharCode(0xac00 + cIdx * 21 * 28 + vIdx * 28);
          }
        }
      } else if (JUNGSEONG.includes(ch)) {
        const nextV = chars[i + 1];
        const mergedV = nextV && JUNGSEONG.includes(nextV) ? COMPOUND_VOWEL_PAIRS[ch]?.[nextV] : undefined;
        if (mergedV && ieungIdx !== -1) {
          const mvIdx = JUNGSEONG.indexOf(mergedV);
          if (mvIdx !== -1) {
            assembled += String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + mvIdx * 28);
            i += 1;
            continue;
          }
        }
        const vIdx = JUNGSEONG.indexOf(ch);
        if (ieungIdx !== -1 && vIdx !== -1) {
          assembled += String.fromCharCode(0xac00 + ieungIdx * 21 * 28 + vIdx * 28);
        }
      }
    }
    if (assembled) results.push(assembled);
  }

  return Array.from(new Set(results));
}

export function extractActiveSequenceToken(lang: LanguageId, text: string): ActiveSequenceTarget {
  if (!text) {
    return { token: '', replaceLen: 0, isSymbolTrigger: false, isSpacedJamo: false };
  }

  // Korean supports space-separated standalone Jamo sequences like "ㅇ ㅇ" or "ㄱ ㄱ"
  if (lang === 'ko') {
    const spacedMatch = text.match(/(?:^|[\s\n])([ㄱ-ㅎㅏ-ㅣ](?:\s+[ㄱ-ㅎㅏ-ㅣ])+)$/);
    if (spacedMatch) {
      const rawSpan = spacedMatch[1];
      return {
        token: rawSpan.replace(/\s+/g, ''),
        replaceLen: rawSpan.length,
        isSymbolTrigger: false,
        isSpacedJamo: true,
      };
    }
  }

  if (text.endsWith(' ') || text.endsWith('\n')) {
    return { token: '', replaceLen: 0, isSymbolTrigger: false, isSpacedJamo: false };
  }

  const symMatch = text.match(/([@#¿¡:$%(?!*+\-"'/][^\s]*)$/);
  if (symMatch && SYMBOL_TRIGGER_CHARS.has(symMatch[1][0])) {
    return {
      token: symMatch[1],
      replaceLen: symMatch[1].length,
      isSymbolTrigger: true,
      isSpacedJamo: false,
    };
  }

  if (lang === 'zh-cn') {
    const zh = text.match(/([a-zA-Z]+|[\u4e00-\u9fff]+)$/);
    const tok = zh ? zh[0] : '';
    return { token: tok, replaceLen: tok.length, isSymbolTrigger: false, isSpacedJamo: false };
  }
  if (lang === 'zh-tw') {
    const zy = text.match(/[ㄅ-ㄩˊˇˋ˙a-zA-Z]+$/);
    const tok = zy ? zy[0] : '';
    return { token: tok, replaceLen: tok.length, isSymbolTrigger: false, isSpacedJamo: false };
  }
  if (lang === 'ja') {
    const ja = text.match(/[ぁ-んァ-ヶーa-zA-Z]+$/);
    const tok = ja ? ja[0] : '';
    return { token: tok, replaceLen: tok.length, isSymbolTrigger: false, isSpacedJamo: false };
  }
  if (lang === 'ko') {
    const ko = text.match(/[ㄱ-ㅎㅏ-ㅣ가-힣]+$/);
    const tok = ko ? ko[0] : '';
    return { token: tok, replaceLen: tok.length, isSymbolTrigger: false, isSpacedJamo: false };
  }
  if (lang === 'th') {
    const th = text.match(/[ก-๙]+$/);
    const tok = th ? th[0] : '';
    return { token: tok, replaceLen: tok.length, isSymbolTrigger: false, isSpacedJamo: false };
  }

  const tokens = text.split(/\s+/);
  const lastTok = tokens[tokens.length - 1] ?? '';
  return {
    token: lastTok,
    replaceLen: lastTok.length,
    isSymbolTrigger: false,
    isSpacedJamo: false,
  };
}

function getSymbolSequenceSuggestions(token: string, limit: number): string[] | null {
  if (!token) return null;
  const first = token[0];
  const pool = SYMBOL_COMPLETIONS[first];
  if (!pool) return null;
  const rest = stripAccents(token.slice(1));
  const matches = rest
    ? pool.filter((item) => {
        const cleanItem = stripAccents(item.slice(1));
        return cleanItem.startsWith(rest) || cleanItem.includes(rest);
      })
    : pool;
  return Array.from(new Set([...matches, ...pool])).slice(0, limit);
}

/**
 * Local sequence-based prediction engine across English, Chinese, Korean, Japanese, Spanish & Thai.
 * Predicts single characters/syllables and single words in real time (no multi-word sentences).
 */
export function getSequencePredictions(
  lang: LanguageId,
  text: string,
  koDialect: KoreanDialectId = 'all',
  limit = 6
): string[] {
  const active = extractActiveSequenceToken(lang, text);
  if (active.isSymbolTrigger) {
    const symHits = getSymbolSequenceSuggestions(active.token, limit);
    if (symHits) return symHits.filter((s) => s.trim().length > 0 && !/\s/.test(s.trim())).slice(0, limit);
  }

  const activeToken = active.token;
  const trimmedTokens = text.trim().split(/\s+/).filter(Boolean);
  const lastSpaceToken = (trimmedTokens[trimmedTokens.length - 1] ?? '').toLowerCase();
  const tailChar = text.slice(-1);

  if (lang === 'ko') {
    const koPool = getKoreanWordPool(koDialect);
    const fullSearchCorpus = Array.from(new Set([...koPool, ...KO_SINGLE_WORDS_FALLBACK]));
    const koPrev = trimmedTokens[trimmedTokens.length - 1] ?? '';

    if (!activeToken && text.endsWith(' ') && koPrev) {
      const nextHits = KOREAN_NEXT_WORDS[koPrev] ?? [];
      const fallback = koDialect === 'busan'
        ? ['뭐하노', '밥뭇나', '고맙데이', '괜찮데이', '억수로', '아이고']
        : koDialect === 'jeju'
        ? ['혼저옵서예', '반갑수다', '맨도롱또똣', '폭싹속았수다', '하영', '감귤']
        : ['안녕하세요', '반가워요', '고마워요', '감사합니다', '괜찮아요', '좋아요'];
      return finalizeSingleWords([...nextHits, ...fallback], limit);
    }

    if (activeToken) {
      const seedHits = KO_SYLLABLE_COMBO_SEEDS[activeToken] ?? [];
      const synthSyllables = synthesizeKoreanSyllables(activeToken);
      const typedJamo = decomposeHangulToJamo(activeToken);
      const isConsonantsOnly = Array.from(activeToken).every((ch) => CHOSEONG.includes(ch));
      const hasStandaloneJamo = Array.from(activeToken).some((ch) => isStandaloneJamo(ch));
      const seqConsonants = Array.from(typedJamo).filter((ch) => CHOSEONG.includes(ch)).join('');
      const seqVowels = Array.from(typedJamo).filter((ch) => JUNGSEONG.includes(ch)).join('');

      const exactHits = fullSearchCorpus.filter((w) => w.startsWith(activeToken));
      const jamoSeqHits = fullSearchCorpus.filter(
        (w) => !w.startsWith(activeToken) && decomposeHangulToJamo(w).startsWith(typedJamo)
      );

      const skeletonHits = isConsonantsOnly
        ? fullSearchCorpus.filter((w) => {
            const sk = extractHangulConsonantSkeleton(w);
            return sk === activeToken || sk.startsWith(activeToken);
          })
        : [];

      const choseongHits = isConsonantsOnly
        ? fullSearchCorpus.filter((w) => extractHangulChoseong(w).startsWith(activeToken))
        : [];

      const mixedSkeletonHits =
        !isConsonantsOnly && hasStandaloneJamo
          ? fullSearchCorpus.filter((w) => {
              const wJamo = decomposeHangulToJamo(w);
              if (seqConsonants.length > 0 && seqVowels.length > 0) {
                const sk = extractHangulConsonantSkeleton(w);
                return (
                  (sk.startsWith(seqConsonants) || isOrderedSubsequence(seqConsonants, sk)) &&
                  isOrderedSubsequence(seqVowels, wJamo)
                );
              }
              if (seqVowels.length > 0) {
                return isOrderedSubsequence(seqVowels, wJamo);
              }
              return false;
            })
          : [];

      const choseongSubseqHits =
        isConsonantsOnly && activeToken.length >= 2
          ? fullSearchCorpus.filter(
              (w) =>
                isOrderedSubsequence(activeToken, extractHangulConsonantSkeleton(w)) ||
                isOrderedSubsequence(activeToken, extractHangulChoseong(w))
            )
          : [];

      const jamoSubseqHits =
        typedJamo.length >= 2
          ? fullSearchCorpus.filter((w) => isOrderedSubsequence(typedJamo, decomposeHangulToJamo(w)))
          : [];

      const lastVowel = Array.from(activeToken).reverse().find((ch) => JUNGSEONG.includes(ch));
      const vowelHints = lastVowel ? (KOREAN_VOWEL_HINTS[lastVowel] ?? []) : [];
      const firstCh = activeToken[0];
      const initialJamoHits = CHOSEONG.includes(firstCh)
        ? fullSearchCorpus.filter((w) => extractHangulChoseong(w).startsWith(firstCh))
        : [];
      const containsHits = fullSearchCorpus.filter((w) => w.includes(activeToken) && !w.startsWith(activeToken));

      const dialectDefaults =
        koDialect === 'busan'
          ? ['뭐하노', '억수로', '고맙데이', '밥뭇나']
          : koDialect === 'jeju'
          ? ['혼저옵서예', '폭싹속았수다', '반갑수다', '하영']
          : KO_SINGLE_WORDS_FALLBACK;

      const prioritized = hasStandaloneJamo
        ? [
            ...seedHits,
            ...exactHits,
            ...mixedSkeletonHits,
            ...skeletonHits.filter((w) => w.length <= 2),
            ...synthSyllables,
            ...choseongHits.filter((w) => w.length <= 4),
            ...skeletonHits,
            ...choseongHits,
            ...jamoSeqHits,
            ...choseongSubseqHits,
            ...jamoSubseqHits,
            ...vowelHints,
            ...initialJamoHits,
            ...containsHits,
            ...dialectDefaults,
          ]
        : [
            ...exactHits,
            ...seedHits,
            ...jamoSeqHits,
            ...synthSyllables,
            ...skeletonHits,
            ...choseongHits,
            ...jamoSubseqHits,
            ...containsHits,
            ...vowelHints,
            ...initialJamoHits,
            ...dialectDefaults,
          ];

      return finalizeSingleWords(prioritized, limit);
    }

    if (koDialect === 'busan') {
      return finalizeSingleWords(['뭐하노', '억수로', '살아있네', '고맙데이', '밥뭇나', '이거보소'], limit);
    }
    if (koDialect === 'jeju') {
      return finalizeSingleWords(['혼저옵서예', '맨도롱또똣', '폭싹속았수다', '반갑수다', '하영', '감귤'], limit);
    }
    return finalizeSingleWords(KO_SINGLE_WORDS_FALLBACK, limit);
  }

  if (lang === 'en') {
    if (!activeToken || text.endsWith(' ')) {
      const nextEn: Record<string, string[]> = {
        i: ['love', 'am', 'think', 'want', 'need', 'believe'],
        hello: ['friends', 'world', 'everyone', 'today', 'welcome'],
        how: ['are', 'is', 'about', 'wonderful'],
        good: ['morning', 'night', 'idea', 'luck'],
        thank: ['you', 'everyone', 'always', 'friends'],
        transparent: ['keyboard', 'glass', 'colors', 'light'],
        floating: ['keys', 'glow', 'keyboard'],
        see: ['you', 'later', 'soon', 'tomorrow'],
      };
      return finalizeSingleWords([...(nextEn[lastSpaceToken] ?? []), ...EN_SINGLE_WORDS_FALLBACK], limit);
    }

    const cleanQ = activeToken.toLowerCase();
    const preserveCap =
      activeToken[0] &&
      activeToken[0] === activeToken[0].toUpperCase() &&
      activeToken[0] !== activeToken[0].toLowerCase();

    const seqHits = EN_SEQUENCE_MAP[cleanQ] ?? [];
    const abbrev = ENGLISH_ABBREV[cleanQ] ?? [];
    const prefixHits = ENGLISH_VOCAB.filter((w) => w.startsWith(cleanQ)).sort((a, b) => {
      if (a === cleanQ && b !== cleanQ) return 1;
      if (b === cleanQ && a !== cleanQ) return -1;
      return a.length - b.length;
    });
    const subseqStartHits =
      prefixHits.length < limit && cleanQ.length >= 2
        ? ENGLISH_VOCAB.filter((w) => w[0] === cleanQ[0] && !w.startsWith(cleanQ) && isOrderedSubsequence(cleanQ, w))
        : [];
    const subseqAnywhereHits =
      prefixHits.length + subseqStartHits.length < limit && cleanQ.length >= 2
        ? ENGLISH_VOCAB.filter((w) => w[0] !== cleanQ[0] && isOrderedSubsequence(cleanQ, w))
        : [];

    const merged = finalizeSingleWords(
      [...seqHits, ...abbrev, ...prefixHits, ...subseqStartHits, ...subseqAnywhereHits, ...EN_SINGLE_WORDS_FALLBACK],
      limit
    );

    if (preserveCap) {
      return merged.map((w) => w.charAt(0).toUpperCase() + w.slice(1));
    }
    return merged;
  }

  if (lang === 'zh-cn') {
    if (activeToken) {
      const hanziExact = ZH_HANZI_COMBO_SEEDS[activeToken] ?? [];
      const hanziPrefix = Object.keys(ZH_HANZI_COMBO_SEEDS)
        .filter((k) => k !== activeToken && k.startsWith(activeToken))
        .flatMap((k) => ZH_HANZI_COMBO_SEEDS[k]);
      const hanziSubseq = activeToken.length >= 2
        ? Object.keys(ZH_HANZI_COMBO_SEEDS)
            .filter((k) => k !== activeToken && isOrderedSubsequence(activeToken, k))
            .flatMap((k) => ZH_HANZI_COMBO_SEEDS[k])
        : [];
      const py = hanziKeysToPinyin(activeToken).toLowerCase();
      const phraseExact = ZH_CN_PHRASE_SEEDS[py] ?? [];
      const phrasePrefix = Object.keys(ZH_CN_PHRASE_SEEDS)
        .filter((k) => k !== py && k.startsWith(py))
        .flatMap((k) => ZH_CN_PHRASE_SEEDS[k]);
      const exact = PINYIN_SIMPLIFIED[py] ?? [];
      const prefixKeys = Object.keys(PINYIN_SIMPLIFIED)
        .filter((k) => k !== py && k.startsWith(py))
        .sort((a, b) => a.length - b.length);
      const prefixWords = prefixKeys.flatMap((k) => PINYIN_SIMPLIFIED[k]);
      const subseqWords =
        hanziExact.length + phraseExact.length + exact.length + prefixWords.length < limit && py.length >= 2
          ? Object.keys(PINYIN_SIMPLIFIED)
              .filter((k) => k.length >= py.length && isOrderedSubsequence(py, k))
              .sort((a, b) => a.length - b.length)
              .flatMap((k) => PINYIN_SIMPLIFIED[k])
          : [];
      const initialFallback =
        hanziExact.length + exact.length + prefixWords.length + subseqWords.length < limit
          ? [
              ...(ZH_HANZI_COMBO_SEEDS[activeToken[activeToken.length - 1]] ?? []),
              ...(ZH_HANZI_COMBO_SEEDS[activeToken[0]] ?? []),
              ...(PINYIN_SIMPLIFIED[py[0]] ?? []),
            ]
          : [];
      return finalizeSingleWords(
        [
          ...hanziExact,
          ...phraseExact,
          ...exact,
          ...hanziPrefix,
          ...phrasePrefix,
          ...prefixWords,
          ...hanziSubseq,
          ...subseqWords,
          ...initialFallback,
          ...ZH_CN_SINGLE_WORDS_FALLBACK,
        ],
        limit
      );
    }
    if (tailChar && CHINESE_NEXT_WORD[tailChar]) {
      return finalizeSingleWords([...CHINESE_NEXT_WORD[tailChar], ...ZH_CN_SINGLE_WORDS_FALLBACK], limit);
    }
    return finalizeSingleWords(ZH_CN_SINGLE_WORDS_FALLBACK, limit);
  }

  if (lang === 'zh-tw') {
    const zy = activeToken.toLowerCase();
    if (zy) {
      const exact = ZHUYIN_TRADITIONAL[zy] ?? [];
      const prefixWords = Object.keys(ZHUYIN_TRADITIONAL)
        .filter((k) => k !== zy && k.startsWith(zy))
        .sort((a, b) => a.length - b.length)
        .flatMap((k) => ZHUYIN_TRADITIONAL[k]);
      const subseqWords =
        exact.length + prefixWords.length < limit && zy.length >= 2
          ? Object.keys(ZHUYIN_TRADITIONAL)
              .filter((k) => k !== zy && k.length >= zy.length && isOrderedSubsequence(zy, k))
              .sort((a, b) => a.length - b.length)
              .flatMap((k) => ZHUYIN_TRADITIONAL[k])
          : [];
      const initialHits = [
        ...(ZHUYIN_TRADITIONAL[zy[zy.length - 1]] ?? []),
        ...(ZHUYIN_TRADITIONAL[zy[0]] ?? []),
      ];
      return finalizeSingleWords(
        [...exact, ...prefixWords, ...subseqWords, ...initialHits, ...ZH_TW_SINGLE_WORDS_FALLBACK],
        limit
      );
    }
    if (tailChar && CHINESE_NEXT_WORD[tailChar]) {
      return finalizeSingleWords([...CHINESE_NEXT_WORD[tailChar], ...ZH_TW_SINGLE_WORDS_FALLBACK], limit);
    }
    return finalizeSingleWords(ZH_TW_SINGLE_WORDS_FALLBACK, limit);
  }

  if (lang === 'ja') {
    const corpus = Array.from(new Set([...JAPANESE_WORDS, ...JA_SINGLE_WORDS_FALLBACK]));
    if (activeToken) {
      const lower = activeToken.toLowerCase();
      if (/^[a-z]+$/.test(lower)) {
        const exact = JA_ROMAJI_MAP[lower] ?? [];
        const prefixWords = Object.keys(JA_ROMAJI_MAP)
          .filter((k) => k !== lower && k.startsWith(lower))
          .sort((a, b) => a.length - b.length)
          .flatMap((k) => JA_ROMAJI_MAP[k]);
        const initialHits = JA_ROMAJI_MAP[lower[0]] ?? [];
        return finalizeSingleWords([...exact, ...prefixWords, ...initialHits, ...JA_SINGLE_WORDS_FALLBACK], limit);
      }

      const seedHits = JA_KANA_SEQUENCE_SEEDS[activeToken] ?? [];
      for (let start = 0; start < activeToken.length; start += 1) {
        const slice = activeToken.slice(start);
        const exactHits = corpus.filter((w) => w.startsWith(slice));
        const foldedSlice = foldJapaneseKana(slice);
        const foldedHits = corpus.filter(
          (w) => !w.startsWith(slice) && foldJapaneseKana(w).startsWith(foldedSlice)
        );
        const subseqHits =
          seedHits.length + exactHits.length + foldedHits.length < limit && foldedSlice.length >= 2
            ? corpus.filter((w) => isOrderedSubsequence(foldedSlice, foldJapaneseKana(w)))
            : [];
        if (seedHits.length > 0 || exactHits.length > 0 || foldedHits.length > 0 || subseqHits.length > 0) {
          const tailHints = JAPANESE_SUGGESTIONS[slice.slice(-1)] ?? [];
          return finalizeSingleWords(
            [...seedHits, ...exactHits, ...foldedHits, ...subseqHits, ...tailHints, ...JA_SINGLE_WORDS_FALLBACK],
            limit
          );
        }
      }
      const firstHints = JAPANESE_SUGGESTIONS[activeToken[0]] ?? [];
      const tailHints = tailChar ? (JAPANESE_SUGGESTIONS[tailChar] ?? []) : [];
      return finalizeSingleWords([...seedHits, ...tailHints, ...firstHints, ...JA_SINGLE_WORDS_FALLBACK], limit);
    }
    if (tailChar && JAPANESE_SUGGESTIONS[tailChar]) {
      return finalizeSingleWords([...JAPANESE_SUGGESTIONS[tailChar], ...JA_SINGLE_WORDS_FALLBACK], limit);
    }
    return finalizeSingleWords(JA_SINGLE_WORDS_FALLBACK, limit);
  }

  if (lang === 'th') {
    if (activeToken) {
      const starts = THAI_WORDS.filter((w) => w.startsWith(activeToken));
      const contains = THAI_WORDS.filter((w) => !w.startsWith(activeToken) && w.includes(activeToken));
      const subseq =
        starts.length + contains.length < limit && activeToken.length >= 2
          ? THAI_WORDS.filter((w) => isOrderedSubsequence(activeToken, w))
          : [];
      const firstCharHits = THAI_WORDS.filter((w) => w.startsWith(activeToken[0]));
      return finalizeSingleWords(
        [...starts, ...contains, ...subseq, ...firstCharHits, 'สวัสดี', 'ขอบคุณ', 'คีย์บอร์ดโปร่งใส', 'น่ารัก', 'วันนี้', 'โอเค'],
        limit
      );
    }
    return finalizeSingleWords(['สวัสดี', 'ขอบคุณ', 'คีย์บอร์ดโปร่งใส', 'น่ารัก', 'วันนี้', 'โอเค'], limit);
  }

  // Spanish: strictly single-word suggestions
  const esBase = getSpanishSuggestions(text);
  if (!activeToken || text.endsWith(' ')) {
    return finalizeSingleWords([...esBase, ...ES_SINGLE_WORDS_FALLBACK], limit);
  }
  const normQ = stripAccents(activeToken);
  const extraPrefix = SPANISH_VOCAB.filter((w) => stripAccents(w).startsWith(normQ)).slice(0, 6);
  const extraSubseq =
    normQ.length >= 2
      ? SPANISH_VOCAB.filter((w) => w[0] && stripAccents(w[0]) === normQ[0] && isOrderedSubsequence(normQ, stripAccents(w))).slice(0, 4)
      : [];
  return finalizeSingleWords([...esBase, ...extraPrefix, ...extraSubseq, ...ES_SINGLE_WORDS_FALLBACK], limit);
}

export function applySequenceSuggestion(lang: LanguageId, prevText: string, chosenWord: string): string {
  const active = extractActiveSequenceToken(lang, prevText);
  if (active.isSymbolTrigger) {
    return prevText.slice(0, prevText.length - active.replaceLen) + chosenWord + ' ';
  }
  if (lang === 'zh-cn' || lang === 'zh-tw') {
    return (active.replaceLen > 0 ? prevText.slice(0, prevText.length - active.replaceLen) : prevText) + chosenWord;
  }
  if (lang === 'ja') {
    if (!active.token) return prevText + chosenWord;
    if (/^[a-zA-Z]+$/.test(active.token)) {
      return prevText.slice(0, prevText.length - active.replaceLen) + chosenWord;
    }
    for (let start = 0; start < active.token.length; start += 1) {
      const slice = active.token.slice(start);
      if (chosenWord.startsWith(slice) || JA_KANA_SEQUENCE_SEEDS[slice]?.includes(chosenWord)) {
        return prevText.slice(0, prevText.length - slice.length) + chosenWord;
      }
    }
    return prevText.slice(0, prevText.length - active.replaceLen) + chosenWord;
  }
  if (lang === 'ko') {
    const base = active.replaceLen > 0 ? prevText.slice(0, prevText.length - active.replaceLen) : prevText;
    // Keep single-syllable or spaced-ready suffix cleanly spaced so the user can keep composing or tap space
    return base + chosenWord + (chosenWord.length === 1 ? '' : ' ');
  }
  if (lang === 'th') {
    return (active.replaceLen > 0 ? prevText.slice(0, prevText.length - active.replaceLen) : prevText) + chosenWord;
  }
  if (prevText.length === 0 || prevText.endsWith(' ') || prevText.endsWith('\n')) {
    return prevText + chosenWord + ' ';
  }
  const lastSpace = Math.max(prevText.lastIndexOf(' '), prevText.lastIndexOf('\n'));
  const prefix = lastSpace >= 0 ? prevText.slice(0, lastSpace + 1) : '';
  return prefix + chosenWord + ' ';
}

export interface KoreanLiveSeqState {
  rawJamoSeq: string;
  rendered: string;
  synthesized: boolean;
}

function pickBestKoreanAutoWord(rawSeq: string, koDialect: KoreanDialectId): string {
  const preds = getSequencePredictions('ko', rawSeq, koDialect, 6);
  if (rawSeq.length >= 3) {
    const specificWord = preds.find((w) => isSingleWordPrediction(w) && w.length >= 2);
    if (specificWord) return specificWord;
  }
  return preds[0] ?? synthesizeKoreanSyllables(rawSeq)[0] ?? rawSeq;
}

/**
 * Live sequence auto-composer for Korean:
 * - Preserves standard 2-BulSik whenever it forms a valid Hangul syllable (e.g. ㅇ+ㅏ -> 아, 아+ㄴ -> 안).
 * - Whenever 2+ Jamo cannot combine via 2-BulSik (e.g. ㅇ+ㅇ, ㄱ+ㄱ, ㅅ+ㄹ, ㅗ+ㅏ+ㅇ, ㅏ+ㅏ, ㅏ+ㄴ), automatically
 *   writes the formed Hangul combination directly into the text while tracking the raw sequence so a 3rd/4th
 *   tap refines it into an even more specific single word!
 */
export function applyKoreanLiveSequenceKey(
  beforeText: string,
  jamo: string,
  prevState: KoreanLiveSeqState | null,
  koDialect: KoreanDialectId = 'all'
): {
  updatedBefore: string;
  nextState: KoreanLiveSeqState | null;
} {
  // 1. Continue an active synthesized chain (e.g. "이" from "ㅇㅇ" + 3rd tap "ㅇ" -> "이야기")
  if (prevState?.synthesized && beforeText.endsWith(prevState.rendered)) {
    const nextRawSeq = prevState.rawJamoSeq + jamo;
    const bestWord = pickBestKoreanAutoWord(nextRawSeq, koDialect);
    const updatedBefore =
      beforeText.slice(0, beforeText.length - prevState.rendered.length) + bestWord;
    return {
      updatedBefore,
      nextState: {
        rawJamoSeq: nextRawSeq,
        rendered: bestWord,
        synthesized: true,
      },
    };
  }

  // 2. Try standard 2-BulSik composition first
  const composed = composeKoreanInput(beforeText, jamo);
  const trailingMatch = beforeText.match(/[ㄱ-ㅎㅏ-ㅣ]+$/);
  const composedEndsWithJamo = /[ㄱ-ㅎㅏ-ㅣ]$/.test(composed);

  // If previous tail was uncomposed standalone Jamo (e.g. "ㅇ", "ㅏ", "ㅅ") and adding `jamo` STILL left uncomposed Jamo:
  if (trailingMatch && composedEndsWithJamo) {
    const rawSeq = trailingMatch[0] + jamo;
    const bestWord = pickBestKoreanAutoWord(rawSeq, koDialect);
    const updatedBefore =
      beforeText.slice(0, beforeText.length - trailingMatch[0].length) + bestWord;
    return {
      updatedBefore,
      nextState: {
        rawJamoSeq: rawSeq,
        rendered: bestWord,
        synthesized: true,
      },
    };
  }

  // Standard 2-BulSik composed cleanly (or 1st standalone jamo like "ㅇ" or "안"+"ㄴ"="안ㄴ")
  return {
    updatedBefore: composed,
    nextState: null,
  };
}

export function stepBackKoreanLiveSequence(
  beforeText: string,
  prevState: KoreanLiveSeqState | null,
  koDialect: KoreanDialectId = 'all'
): {
  updatedBefore: string;
  nextState: KoreanLiveSeqState | null;
} | null {
  if (!prevState?.synthesized || !beforeText.endsWith(prevState.rendered)) {
    return null;
  }
  const prevRaw = prevState.rawJamoSeq.slice(0, -1);
  const base = beforeText.slice(0, beforeText.length - prevState.rendered.length);
  if (prevRaw.length <= 1) {
    return {
      updatedBefore: base + prevRaw,
      nextState: null,
    };
  }
  const prevBest = pickBestKoreanAutoWord(prevRaw, koDialect);
  return {
    updatedBefore: base + prevBest,
    nextState: {
      rawJamoSeq: prevRaw,
      rendered: prevBest,
      synthesized: true,
    },
  };
}

function pickBestChineseAutoWord(rawSeq: string, lang: 'zh-cn' | 'zh-tw' = 'zh-cn'): string | null {
  if (rawSeq.length < 2) return null;
  if (lang === 'zh-tw') {
    const exact = ZHUYIN_TRADITIONAL[rawSeq];
    if (exact && exact.length > 0 && isSingleWordPrediction(exact[0])) return exact[0];
    const prefixKey = Object.keys(ZHUYIN_TRADITIONAL)
      .filter((k) => k !== rawSeq && k.startsWith(rawSeq))
      .sort((a, b) => a.length - b.length)[0];
    if (prefixKey) {
      const hit = ZHUYIN_TRADITIONAL[prefixKey].find(isSingleWordPrediction);
      if (hit) return hit;
    }
    return null;
  }
  const direct = ZH_HANZI_COMBO_SEEDS[rawSeq];
  if (direct && direct.length > 0 && isSingleWordPrediction(direct[0])) return direct[0];
  const py = hanziKeysToPinyin(rawSeq).toLowerCase();
  const phraseExact = ZH_CN_PHRASE_SEEDS[py];
  if (phraseExact && phraseExact.length > 0 && isSingleWordPrediction(phraseExact[0])) return phraseExact[0];
  const pyExact = PINYIN_SIMPLIFIED[py];
  if (pyExact && pyExact.length > 0 && isSingleWordPrediction(pyExact[0])) return pyExact[0];
  return null;
}

export function applyChineseLiveSequenceKey(
  beforeText: string,
  charKey: string,
  prevState: KoreanLiveSeqState | null,
  lang: 'zh-cn' | 'zh-tw' = 'zh-cn'
): {
  updatedBefore: string;
  nextState: KoreanLiveSeqState | null;
} {
  if (prevState?.synthesized && beforeText.endsWith(prevState.rendered)) {
    const nextRawSeq = prevState.rawJamoSeq + charKey;
    const best = pickBestChineseAutoWord(nextRawSeq, lang);
    if (best) {
      return {
        updatedBefore: beforeText.slice(0, beforeText.length - prevState.rendered.length) + best,
        nextState: {
          rawJamoSeq: nextRawSeq,
          rendered: best,
          synthesized: true,
        },
      };
    }
  }

  const trailingMatch =
    lang === 'zh-tw'
      ? beforeText.match(/[ㄅ-ㄩ]+$/)
      : beforeText.match(/[\u4e00-\u9fff]+$/);
  if (trailingMatch) {
    const rawSeq = trailingMatch[0] + charKey;
    const best = pickBestChineseAutoWord(rawSeq, lang);
    if (best) {
      return {
        updatedBefore: beforeText.slice(0, beforeText.length - trailingMatch[0].length) + best,
        nextState: {
          rawJamoSeq: rawSeq,
          rendered: best,
          synthesized: true,
        },
      };
    }
  }

  return {
    updatedBefore: beforeText + charKey,
    nextState: null,
  };
}

export function stepBackChineseLiveSequence(
  beforeText: string,
  prevState: KoreanLiveSeqState | null,
  lang: 'zh-cn' | 'zh-tw' = 'zh-cn'
): {
  updatedBefore: string;
  nextState: KoreanLiveSeqState | null;
} | null {
  if (!prevState?.synthesized || !beforeText.endsWith(prevState.rendered)) {
    return null;
  }
  const prevRaw = prevState.rawJamoSeq.slice(0, -1);
  const base = beforeText.slice(0, beforeText.length - prevState.rendered.length);
  if (prevRaw.length <= 1) {
    return {
      updatedBefore: base + prevRaw,
      nextState: null,
    };
  }
  const prevBest = pickBestChineseAutoWord(prevRaw, lang);
  if (prevBest) {
    return {
      updatedBefore: base + prevBest,
      nextState: {
        rawJamoSeq: prevRaw,
        rendered: prevBest,
        synthesized: true,
      },
    };
  }
  return {
    updatedBefore: base + prevRaw,
    nextState: null,
  };
}
