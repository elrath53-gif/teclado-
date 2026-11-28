import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  ArrowUp,
  Bookmark,
  Check,
  ClipboardList,
  Copy,
  CornerDownLeft,
  Delete,
  Globe,
  GripHorizontal,
  Hash,
  Image as ImageIcon,
  LayoutGrid,
  Maximize2,
  Mic,
  PenTool,
  Pin,
  Plus,
  RotateCcw,
  Shuffle,
  Smile,
  Smartphone,
  Space,
  Sparkles,
  Trash2,
  Upload,
  Vibrate,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { KeyboardFxCanvas, FxPulseEvent, GlideTrailPoint } from './KeyboardFxCanvas';
import {
  DYNAMIC_EFFECTS,
  GradientDirection,
  HAPTIC_PROFILES,
  IRIDESCENT_PALETTES,
  KEY_SHAPES,
  KEYBOARD_FORMS,
  KEYBOARD_SIZES,
  KeyboardConfig,
  LightBlendMode,
  OneHandedMode,
  PHONE_WALLPAPERS,
  SKETCH_PRESETS,
  SketchPreset,
} from '../types/keyboard';
import {
  EMOJI_GROUPS,
  KAOMOJI_DRAWINGS,
  SPANISH_ACCENTS,
  SPANISH_VOCAB,
} from '../data/spanishDictionary';
import {
  composeKoreanInput,
  getLanguageRows,
  KOREAN_DIALECTS,
  matchGlideWord,
  RawKeyDef,
  SUPPORTED_LANGUAGES,
  transformJapaneseDakuten,
} from '../data/languages';
import {
  applyChineseLiveSequenceKey,
  applyKoreanLiveSequenceKey,
  applySequenceSuggestion,
  getSequencePredictions,
  KoreanLiveSeqState,
  stepBackChineseLiveSequence,
  stepBackKoreanLiveSequence,
} from '../utils/predictionEngine';
import { triggerTactileFeedback } from '../utils/haptics';

interface PhoneKeyboardLabProps {
  config: KeyboardConfig;
  onChangeConfig: React.Dispatch<React.SetStateAction<KeyboardConfig>>;
  onApplyPreset: (preset: SketchPreset) => void;
}

interface KeyDef extends RawKeyDef {
  gridX: number;
  gridY: number;
}

interface SparkParticle {
  id: number;
  dx: number;
  dy: number;
  color: string;
  size: number;
}

interface SavedPresetItem {
  id: string;
  name: string;
  config: KeyboardConfig;
}

const LOCAL_STORAGE_KEY = 'vitrokey_local_presets_v1';

function buildRowsWithCoords(rows: RawKeyDef[][]): KeyDef[][] {
  return rows.map((row, rowIndex) => {
    const totalUnits = row.reduce((sum, k) => sum + (k.colSpan ?? 1), 0);
    let cursor = 0;
    return row.map((k) => {
      const span = k.colSpan ?? 1;
      const centerX = ((cursor + span / 2) / totalUnits) * 10;
      cursor += span;
      return {
        ...k,
        gridX: centerX,
        gridY: rowIndex * 1.4,
      };
    });
  });
}

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(0, 229, 255, ${alpha.toFixed(3)})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(3)})`;
}

type KeyboardDrawer = 'keys' | 'emoji' | 'clipboard' | 'languages';
type StudioTab = 'design' | 'lights' | 'transparency' | 'motion' | 'languages';

export const PhoneKeyboardLab: React.FC<PhoneKeyboardLabProps> = ({
  config,
  onChangeConfig,
  onApplyPreset,
}) => {
  const [studioTab, setStudioTab] = useState<StudioTab>('design');
  const [typedText, setTypedText] = useState(
    'Teclado transparente seguro, flotante y multilingüe.'
  );
  const [cursorPos, setCursorPos] = useState<number | null>(null);
  const [isShift, setIsShift] = useState(false);
  const [isSymbolMode, setIsSymbolMode] = useState(false);
  const [drawer, setDrawer] = useState<KeyboardDrawer>('keys');
  const [emojiTab, setEmojiTab] = useState<'emojis' | 'drawings' | 'canvas' | 'photos'>('emojis');
  const [attachedMediaUrl, setAttachedMediaUrl] = useState<string | null>(null);
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [clipboardItems, setClipboardItems] = useState<string[]>([
    'Teclas flotantes tornasol ✨',
    '100% offline sin permisos de red',
    'こんにちは · 안녕하세요 · 你好 · สวัสดี',
  ]);
  const [pinnedClips, setPinnedClips] = useState<string[]>([
    '100% offline sin permisos de red',
  ]);
  const [cleanQuickMenuOpen, setCleanQuickMenuOpen] = useState(false);
  const [glidePreviewWord, setGlidePreviewWord] = useState<string | null>(null);
  const [savedPresets, setSavedPresets] = useState<SavedPresetItem[]>(() => {
    try {
      const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as SavedPresetItem[]) : [];
    } catch {
      return [];
    }
  });
  const [copied, setCopied] = useState(false);
  const [keystrokeCount, setKeystrokeCount] = useState(0);
  const [wpm, setWpm] = useState(48);
  const typingTimestampsRef = useRef<number[]>([]);

  const [pressedPreviewKey, setPressedPreviewKey] = useState<{
    id: string;
    label: string;
  } | null>(null);
  const [accentPopup, setAccentPopup] = useState<{
    keyId: string;
    options: string[];
  } | null>(null);
  const longPressTimerRef = useRef<number | null>(null);
  const spaceDragStartXRef = useRef<number | null>(null);
  const spaceDragMovedRef = useRef(false);
  const lastSpaceTapRef = useRef<number>(0);
  const backspaceDelayRef = useRef<number | null>(null);
  const backspaceIntervalRef = useRef<number | null>(null);
  const backspaceSwipeRef = useRef<{
    active: boolean;
    startX: number;
    lastStepX: number;
    wordMode: boolean;
  } | null>(null);
  const drawCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const isDrawingRef = useRef(false);
  const lastDrawPointRef = useRef<{ x: number; y: number } | null>(null);

  const keyboardDeckRef = useRef<HTMLDivElement | null>(null);
  const keyElementsRef = useRef<Map<string, { el: HTMLElement; key: KeyDef; rowIndex: number }>>(
    new Map()
  );
  const glidePointsRef = useRef<GlideTrailPoint[]>([]);
  const glideSessionRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    moved: boolean;
    chars: string[];
    lastKeyId: string;
  } | null>(null);
  const quickModifierRef = useRef<'shift' | 'mode' | null>(null);
  const floatingDragRef = useRef<{
    startY: number;
    startOffset: number;
  } | null>(null);

  const [activeKeyId, setActiveKeyId] = useState<string | null>(null);
  const [sparksByKey, setSparksByKey] = useState<Record<string, SparkParticle[]>>({});
  const [lastRipple, setLastRipple] = useState<{
    keyId: string;
    x: number;
    y: number;
    time: number;
  } | null>(null);
  const [trailMap, setTrailMap] = useState<Record<string, number>>({});
  const [pulseSeq, setPulseSeq] = useState(0);
  const fxPulseRef = useRef<FxPulseEvent | null>(null);
  const fxTrailRef = useRef<FxPulseEvent[]>([]);

  const basePalette = useMemo(
    () => IRIDESCENT_PALETTES.find((p) => p.id === config.paletteId) ?? IRIDESCENT_PALETTES[0],
    [config.paletteId]
  );

  const activeColors = useMemo<[string, string, string, string]>(() => {
    if (!config.useCustomColor) return basePalette.colors;
    return [
      config.customAccentHex,
      basePalette.colors[1],
      basePalette.colors[2],
      basePalette.colors[3],
    ];
  }, [basePalette.colors, config.customAccentHex, config.useCustomColor]);

  const activeGlowColor = useMemo(
    () => hexToRgba(activeColors[0], 0.85),
    [activeColors]
  );

  const activeEffects = useMemo(
    () => config.activeEffects ?? [config.effectId],
    [config.activeEffects, config.effectId]
  );

  const activeHaptic = useMemo(
    () => HAPTIC_PROFILES.find((h) => h.id === config.hapticId) ?? HAPTIC_PROFILES[0],
    [config.hapticId]
  );

  const activeWallpaper = useMemo(
    () => PHONE_WALLPAPERS.find((w) => w.id === config.wallpaperId) ?? PHONE_WALLPAPERS[0],
    [config.wallpaperId]
  );

  const activeSketch = useMemo(
    () => SKETCH_PRESETS.find((s) => s.id === config.sketchId) ?? SKETCH_PRESETS[0],
    [config.sketchId]
  );

  const activeLanguage = useMemo(
    () =>
      SUPPORTED_LANGUAGES.find((l) => l.id === config.languageId) ?? SUPPORTED_LANGUAGES[0],
    [config.languageId]
  );

  const keyRows = useMemo(
    () =>
      buildRowsWithCoords(
        getLanguageRows(config.languageId, isSymbolMode, isShift, config.showNumberRow)
      ),
    [config.languageId, isSymbolMode, isShift, config.showNumberRow]
  );

  const typedTextRef = useRef(typedText);
  typedTextRef.current = typedText;
  const [koLiveSeq, setKoLiveSeq] = useState<KoreanLiveSeqState | null>(null);
  const koLiveSeqRef = useRef<KoreanLiveSeqState | null>(null);
  const updateKoLiveSeq = useCallback((next: KoreanLiveSeqState | null) => {
    koLiveSeqRef.current = next;
    setKoLiveSeq(next);
  }, []);

  useEffect(() => {
    setIsShift(false);
    setIsSymbolMode(false);
    updateKoLiveSeq(null);
  }, [config.languageId, updateKoLiveSeq]);

  const suggestions = useMemo(() => {
    if (
      (config.languageId === 'ko' || config.languageId === 'zh-cn') &&
      koLiveSeq?.synthesized &&
      typedText.endsWith(koLiveSeq.rendered)
    ) {
      return getSequencePredictions(config.languageId, koLiveSeq.rawJamoSeq, config.koDialect, 6);
    }
    return getSequencePredictions(config.languageId, typedText, config.koDialect, 6);
  }, [config.koDialect, config.languageId, koLiveSeq, typedText]);

  // GPU Canvas handles continuous 60/120fps light shaders without React re-renders.
  // We only clear the transient tap highlight after reboundMs.

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

  const stopBackspaceRepeat = useCallback(() => {
    if (backspaceDelayRef.current !== null) {
      window.clearTimeout(backspaceDelayRef.current);
      backspaceDelayRef.current = null;
    }
    if (backspaceIntervalRef.current !== null) {
      window.clearInterval(backspaceIntervalRef.current);
      backspaceIntervalRef.current = null;
    }
  }, []);

  useEffect(() => () => stopBackspaceRepeat(), [stopBackspaceRepeat]);

  const spawnKeySparks = useCallback(
    (keyId: string) => {
      if (!config.fxKeySparks || config.sparkCount <= 0) return;
      const count = config.sparkCount;
      const particles: SparkParticle[] = Array.from({ length: count }).map((_, idx) => {
        const angle = (Math.PI * 2 * idx) / count + (Math.random() - 0.5) * 0.4;
        const dist = 16 + Math.random() * 20;
        return {
          id: Math.random(),
          dx: Math.round(Math.cos(angle) * dist),
          dy: Math.round(Math.sin(angle) * dist - 6),
          color: activeColors[idx % activeColors.length],
          size: 3 + (idx % 3),
        };
      });
      setSparksByKey((prev) => ({ ...prev, [keyId]: particles }));
      window.setTimeout(() => {
        setSparksByKey((prev) => {
          if (!prev[keyId]) return prev;
          const next = { ...prev };
          delete next[keyId];
          return next;
        });
      }, 540);
    },
    [activeColors, config.fxKeySparks, config.sparkCount]
  );

  const recordTypingPulse = useCallback(
    (keyId: string, gridX: number, gridY: number, rowIndex: number) => {
      const now = performance.now();
      triggerTactileFeedback(config.hapticId, config.hapticIntensity, {
        vibrationEnabled: config.vibrationEnabled,
        soundEnabled: config.soundEnabled,
        rowIndex,
      });

      setActiveKeyId(keyId);
      setLastRipple({ keyId, x: gridX, y: gridY, time: now });
      setTrailMap((prev) => ({ ...prev, [keyId]: now }));
      setPulseSeq((s) => s + 1);
      spawnKeySparks(keyId);

      // Push pulse directly into GPU canvas refs (zero React re-renders per frame)
      const pulseEvent: FxPulseEvent = {
        nx: Math.max(0.05, Math.min(0.95, gridX / 10)),
        ny: Math.max(0.1, Math.min(0.92, (gridY + 0.7) / 6.2)),
        time: now,
        colorIndex: Math.floor(gridX + gridY) % 4,
      };
      fxPulseRef.current = pulseEvent;
      fxTrailRef.current = [...fxTrailRef.current.slice(-18), pulseEvent];

      window.setTimeout(() => {
        setActiveKeyId((curr) => (curr === keyId ? null : curr));
      }, config.reboundMs);

      setKeystrokeCount((c) => c + 1);
      const recent = [...typingTimestampsRef.current, now].filter((t) => now - t < 10000);
      typingTimestampsRef.current = recent;
      if (recent.length >= 2) {
        const spanSec = Math.max(1, (now - recent[0]) / 1000);
        const computedWpm = Math.min(140, Math.round((recent.length / 5 / spanSec) * 60));
        setWpm(computedWpm);
      }
    },
    [
      config.hapticId,
      config.hapticIntensity,
      config.reboundMs,
      config.soundEnabled,
      config.vibrationEnabled,
      spawnKeySparks,
    ]
  );

  const performDeleteChars = useCallback(
    (count = 1) => {
      const prev = typedTextRef.current;
      const pos = cursorPos === null ? prev.length : Math.min(cursorPos, prev.length);
      if (pos <= 0) {
        updateKoLiveSeq(null);
        return;
      }
      const before = prev.slice(0, pos);
      const after = prev.slice(pos);

      if (
        count === 1 &&
        (config.languageId === 'ko' || config.languageId === 'zh-cn' || config.languageId === 'zh-tw') &&
        koLiveSeqRef.current?.synthesized
      ) {
        const step =
          config.languageId === 'ko'
            ? stepBackKoreanLiveSequence(before, koLiveSeqRef.current, config.koDialect)
            : stepBackChineseLiveSequence(
                before,
                koLiveSeqRef.current,
                config.languageId === 'zh-tw' ? 'zh-tw' : 'zh-cn'
              );
        if (step) {
          updateKoLiveSeq(step.nextState);
          const nextText = step.updatedBefore + after;
          typedTextRef.current = nextText;
          setTypedText(nextText);
          setCursorPos(after.length === 0 ? null : step.updatedBefore.length);
          return;
        }
      }

      updateKoLiveSeq(null);
      const delStart = Math.max(0, pos - count);
      const next = prev.slice(0, delStart) + prev.slice(pos);
      typedTextRef.current = next;
      setTypedText(next);
      setCursorPos(delStart === next.length ? null : delStart);
    },
    [config.koDialect, config.languageId, cursorPos, updateKoLiveSeq]
  );

  const performDeleteWord = useCallback(() => {
    updateKoLiveSeq(null);
    setTypedText((prev) => {
      const pos = cursorPos === null ? prev.length : Math.min(cursorPos, prev.length);
      if (pos <= 0) return prev;
      const before = prev.slice(0, pos);
      const trimmedRight = before.replace(/\s+$/, '');
      const lastSpace = Math.max(trimmedRight.lastIndexOf(' '), trimmedRight.lastIndexOf('\n'));
      const delStart = lastSpace >= 0 ? lastSpace + 1 : 0;
      const next = prev.slice(0, delStart) + prev.slice(pos);
      setCursorPos(delStart === next.length ? null : delStart);
      return next;
    });
  }, [cursorPos, updateKoLiveSeq]);

  const insertAtCursor = useCallback(
    (textToInsert: string, liveSeqLang: 'ko' | 'zh-cn' | 'zh-tw' | null = null) => {
      const prev = typedTextRef.current;
      const pos = cursorPos === null ? prev.length : Math.min(cursorPos, prev.length);
      const before = prev.slice(0, pos);
      const after = prev.slice(pos);

      let updatedBefore: string;
      if (liveSeqLang === 'ko') {
        const res = applyKoreanLiveSequenceKey(
          before,
          textToInsert,
          koLiveSeqRef.current,
          config.koDialect
        );
        updatedBefore = res.updatedBefore;
        updateKoLiveSeq(res.nextState);
      } else if (liveSeqLang === 'zh-cn' || liveSeqLang === 'zh-tw') {
        const res = applyChineseLiveSequenceKey(
          before,
          textToInsert,
          koLiveSeqRef.current,
          liveSeqLang
        );
        updatedBefore = res.updatedBefore;
        updateKoLiveSeq(res.nextState);
      } else {
        updateKoLiveSeq(null);
        updatedBefore = before + textToInsert;
      }

      const next = updatedBefore + after;
      typedTextRef.current = next;
      setTypedText(next);
      setCursorPos(after.length === 0 ? null : updatedBefore.length);
    },
    [config.koDialect, cursorPos, updateKoLiveSeq]
  );

  const commitKeyAction = useCallback(
    (key: KeyDef, rowIndex: number, overrideChar?: string) => {
      recordTypingPulse(key.id, key.gridX, key.gridY, rowIndex);

      if (key.kind === 'shift') {
        if (config.languageId === 'ja' && !isSymbolMode) {
          setTypedText((prev) => transformJapaneseDakuten(prev));
          return;
        }
        setIsShift((s) => !s);
        return;
      }
      if (key.kind === 'mode') {
        setIsSymbolMode((m) => !m);
        return;
      }
      if (key.kind === 'emoji') {
        setDrawer((d) => (d === 'emoji' ? 'keys' : 'emoji'));
        return;
      }
      if (key.kind === 'globe') {
        const idx = SUPPORTED_LANGUAGES.findIndex((l) => l.id === config.languageId);
        const nextLang = SUPPORTED_LANGUAGES[(idx + 1) % SUPPORTED_LANGUAGES.length];
        onChangeConfig((c) => ({ ...c, languageId: nextLang.id }));
        setIsSymbolMode(false);
        updateKoLiveSeq(null);
        return;
      }
      if (key.kind === 'backspace') {
        performDeleteChars(1);
        return;
      }
      if (key.kind === 'enter') {
        insertAtCursor('\n');
        if (config.autoCapitalize) setIsShift(true);
        return;
      }
      if (key.kind === 'space') {
        const now = Date.now();
        const isDoubleTap = config.doubleSpacePeriod && now - lastSpaceTapRef.current < 340;
        lastSpaceTapRef.current = now;
        if (isDoubleTap && typedText.endsWith(' ') && !typedText.endsWith('. ') && !typedText.endsWith('\n')) {
          setTypedText((prev) => prev.slice(0, -1) + '. ');
          setCursorPos(null);
          if (config.autoCapitalize) setIsShift(true);
        } else {
          insertAtCursor(' ');
        }
        return;
      }

      const raw = overrideChar ?? key.value;
      const isLatin = config.languageId === 'es' || config.languageId === 'en';
      const shouldAutoCap =
        config.autoCapitalize &&
        !isSymbolMode &&
        isLatin &&
        (typedText.length === 0 || /[.!?]\s$|\n$/.test(typedText));
      const useUpper = isShift || shouldAutoCap;
      const charToAdd = isLatin ? (useUpper ? raw.toUpperCase() : raw.toLowerCase()) : raw;

      if (config.languageId === 'ko' && !isSymbolMode && !overrideChar) {
        insertAtCursor(charToAdd, 'ko');
      } else if (config.languageId === 'zh-cn' && !isSymbolMode && !isShift && !overrideChar) {
        insertAtCursor(charToAdd, 'zh-cn');
      } else if (config.languageId === 'zh-tw' && !isSymbolMode && !isShift && !overrideChar) {
        insertAtCursor(charToAdd, 'zh-tw');
      } else {
        insertAtCursor(charToAdd, null);
      }
      if (isShift && config.languageId !== 'zh-cn' && config.languageId !== 'zh-tw') {
        setIsShift(false);
      }
    },
    [
      config.autoCapitalize,
      config.doubleSpacePeriod,
      config.languageId,
      insertAtCursor,
      isShift,
      isSymbolMode,
      onChangeConfig,
      performDeleteChars,
      recordTypingPulse,
      typedText,
    ]
  );

  const startBackspaceRepeat = useCallback(
    (key: KeyDef, rowIndex: number) => {
      stopBackspaceRepeat();
      recordTypingPulse(key.id, key.gridX, key.gridY, rowIndex);
      performDeleteChars(1);
      let step = 0;
      backspaceDelayRef.current = window.setTimeout(() => {
        backspaceIntervalRef.current = window.setInterval(() => {
          step += 1;
          performDeleteChars(step > 16 ? 2 : 1);
          if (step % 3 === 0) {
            triggerTactileFeedback(config.hapticId, Math.max(25, config.hapticIntensity * 0.6), {
              vibrationEnabled: config.vibrationEnabled,
              soundEnabled: config.soundEnabled,
              rowIndex,
            });
          }
        }, 52);
      }, 340);
    },
    [
      config.hapticId,
      config.hapticIntensity,
      config.soundEnabled,
      config.vibrationEnabled,
      performDeleteChars,
      recordTypingPulse,
      stopBackspaceRepeat,
    ]
  );

  const handleKeyPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    key: KeyDef,
    rowIndex: number
  ) => {
    e.preventDefault();
    clearLongPress();
    setAccentPopup(null);

    if (key.kind === 'backspace') {
      backspaceSwipeRef.current = {
        active: true,
        startX: e.clientX,
        lastStepX: e.clientX,
        wordMode: false,
      };
      startBackspaceRepeat(key, rowIndex);
      return;
    }

    if (key.kind === 'space') {
      spaceDragStartXRef.current = e.clientX;
      spaceDragMovedRef.current = false;
    }

    if (key.kind === 'shift') {
      quickModifierRef.current = 'shift';
      commitKeyAction(key, rowIndex);
      return;
    }

    if (key.kind === 'mode') {
      quickModifierRef.current = 'mode';
      commitKeyAction(key, rowIndex);
      return;
    }

    if (key.kind === 'globe') {
      longPressTimerRef.current = window.setTimeout(() => {
        setDrawer((d) => (d === 'languages' ? 'keys' : 'languages'));
        longPressTimerRef.current = null;
      }, 360);
      return;
    }

    // Start potential Glide Typing session on character keys
    if (key.kind === 'char' && !isSymbolMode && key.id !== 'DOT' && config.glideTyping) {
      const deckRect = keyboardDeckRef.current?.getBoundingClientRect();
      if (deckRect) {
        glidePointsRef.current = [
          { x: e.clientX - deckRect.left, y: e.clientY - deckRect.top, time: performance.now() },
        ];
      }
      glideSessionRef.current = {
        active: true,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        chars: [key.value],
        lastKeyId: key.id,
      };
    }

    if (key.kind === 'char' && config.showKeyPopup) {
      const isLatin = config.languageId === 'es' || config.languageId === 'en';
      const displayChar =
        !isSymbolMode && isLatin
          ? isShift
            ? key.label.toUpperCase()
            : key.label.toLowerCase()
          : key.label;
      setPressedPreviewKey({ id: key.id, label: displayChar });
    }

    const accentKey = key.value.toUpperCase();
    const accentOptions =
      key.id === 'DOT'
        ? [',', '¿', '?', '¡', '!', ':', ';']
        : config.languageId === 'es'
        ? SPANISH_ACCENTS[accentKey]
        : undefined;
    const quickHintDigit =
      key.kind === 'char' && !isSymbolMode && !config.showNumberRow && key.id !== 'DOT'
        ? config.languageId === 'zh-cn' && !isShift && key.hint
          ? key.hint.toLowerCase()
          : key.hint
        : undefined;

    if (key.kind === 'char' && (accentOptions?.length || quickHintDigit)) {
      longPressTimerRef.current = window.setTimeout(() => {
        setPressedPreviewKey(null);
        glideSessionRef.current = null;
        if (accentOptions && accentOptions.length > 0) {
          setAccentPopup({
            keyId: key.id,
            options: isShift
              ? accentOptions
              : accentOptions.map((c) => c.toLowerCase()),
          });
        } else if (quickHintDigit) {
          commitKeyAction(key, rowIndex, quickHintDigit);
        }
        triggerTactileFeedback(config.hapticId, Math.min(100, config.hapticIntensity + 10), {
          vibrationEnabled: config.vibrationEnabled,
          soundEnabled: config.soundEnabled,
          rowIndex,
        });
        longPressTimerRef.current = null;
      }, 340);
      return;
    }

    if (key.kind !== 'space' && !(key.kind === 'char' && config.glideTyping && !isSymbolMode)) {
      commitKeyAction(key, rowIndex);
    }
  };

  const handleKeyPointerMove = (
    e: React.PointerEvent<HTMLButtonElement>,
    key: KeyDef
  ) => {
    if (key.kind === 'backspace' && backspaceSwipeRef.current?.active && config.swipeDeleteWords) {
      const swipe = backspaceSwipeRef.current;
      const totalDx = e.clientX - swipe.startX;
      if (totalDx <= -24) {
        if (!swipe.wordMode) {
          swipe.wordMode = true;
          stopBackspaceRepeat();
          performDeleteWord();
          swipe.lastStepX = e.clientX;
        } else if (e.clientX - swipe.lastStepX <= -26) {
          performDeleteWord();
          swipe.lastStepX = e.clientX;
          triggerTactileFeedback(config.hapticId, config.hapticIntensity, {
            vibrationEnabled: config.vibrationEnabled,
            soundEnabled: config.soundEnabled,
            rowIndex: 2,
          });
        }
      }
      return;
    }

    if (key.kind === 'space' && spaceDragStartXRef.current !== null) {
      const deltaX = e.clientX - spaceDragStartXRef.current;
      if (Math.abs(deltaX) >= 14) {
        spaceDragMovedRef.current = true;
        const step = deltaX > 0 ? 1 : -1;
        spaceDragStartXRef.current = e.clientX;
        setCursorPos((prev) => {
          const curr = prev === null ? typedText.length : prev;
          const next = Math.max(0, Math.min(typedText.length, curr + step));
          return next === typedText.length ? null : next;
        });
      }
    }
  };

  const handleKeyPointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    key: KeyDef,
    rowIndex: number
  ) => {
    stopBackspaceRepeat();
    const wasWordSwipe = backspaceSwipeRef.current?.wordMode ?? false;
    backspaceSwipeRef.current = null;
    const hadPendingTimer = longPressTimerRef.current !== null;
    clearLongPress();
    setPressedPreviewKey(null);

    if (key.kind === 'backspace') {
      if (wasWordSwipe) return;
      return;
    }

    if (key.kind === 'shift' || key.kind === 'mode') {
      if (quickModifierRef.current === key.kind) {
        // Keep toggled if released directly on the modifier key itself
        quickModifierRef.current = null;
      }
      return;
    }

    // If user dragged from Shift or ?123 onto a character key, insert & snap back
    if (quickModifierRef.current) {
      const mod = quickModifierRef.current;
      quickModifierRef.current = null;
      if (key.kind === 'char') {
        commitKeyAction(key, rowIndex);
        if (mod === 'shift') setIsShift(false);
        if (mod === 'mode') setIsSymbolMode(false);
      }
      return;
    }

    if (glideSessionRef.current?.active && glideSessionRef.current.moved) {
      return; // Finalized by container pointerUp
    }
    glideSessionRef.current = null;
    glidePointsRef.current = [];
    setGlidePreviewWord(null);

    if (key.kind === 'globe') {
      if (hadPendingTimer) {
        commitKeyAction(key, rowIndex);
      }
      return;
    }

    if (key.kind === 'space') {
      spaceDragStartXRef.current = null;
      if (spaceDragMovedRef.current) {
        spaceDragMovedRef.current = false;
        recordTypingPulse(key.id, key.gridX, key.gridY, rowIndex);
        return;
      }
      commitKeyAction(key, rowIndex);
      return;
    }

    const accentKey = key.value.toUpperCase();
    const hasLongPressAction =
      key.id === 'DOT' ||
      (config.languageId === 'es' && key.kind === 'char' && Boolean(SPANISH_ACCENTS[accentKey])) ||
      (key.kind === 'char' && !isSymbolMode && !config.showNumberRow && Boolean(key.hint));

    if (hasLongPressAction) {
      if (hadPendingTimer && accentPopup?.keyId !== key.id) {
        commitKeyAction(key, rowIndex);
      }
      return;
    }

    if (key.kind === 'char' && config.glideTyping && !isSymbolMode) {
      const hitEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('button[data-key-id]');
      const targetId = hitEl?.getAttribute('data-key-id');
      const targetEntry = targetId ? keyElementsRef.current.get(targetId) : undefined;
      if (targetEntry) {
        commitKeyAction(targetEntry.key, targetEntry.rowIndex);
      } else {
        commitKeyAction(key, rowIndex);
      }
    }
  };

  const handleMatrixPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const g = glideSessionRef.current;
    if (!g || !g.active || !config.glideTyping) return;
    const dist = Math.hypot(e.clientX - g.startX, e.clientY - g.startY);
    if (!g.moved && dist < 14) return;

    if (!g.moved) {
      g.moved = true;
      clearLongPress();
      setPressedPreviewKey(null);
      setAccentPopup(null);
    }

    const deckRect = keyboardDeckRef.current?.getBoundingClientRect();
    if (deckRect) {
      glidePointsRef.current.push({
        x: e.clientX - deckRect.left,
        y: e.clientY - deckRect.top,
        time: performance.now(),
      });
      if (glidePointsRef.current.length > 48) {
        glidePointsRef.current = glidePointsRef.current.slice(-48);
      }
    }

    const hitEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('button[data-key-id]');
    const hitId = hitEl?.getAttribute('data-key-id');
    if (hitId && hitId !== g.lastKeyId) {
      const entry = keyElementsRef.current.get(hitId);
      if (entry && entry.key.kind === 'char' && entry.key.id !== 'DOT') {
        g.lastKeyId = hitId;
        g.chars.push(entry.key.value);
        setActiveKeyId(hitId);
        const matched = matchGlideWord(config.languageId, g.chars, SPANISH_VOCAB);
        setGlidePreviewWord(matched);
      }
    }
  };

  const handleMatrixPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (quickModifierRef.current) {
      const hitEl = document.elementFromPoint(e.clientX, e.clientY)?.closest('button[data-key-id]');
      const hitId = hitEl?.getAttribute('data-key-id');
      const entry = hitId ? keyElementsRef.current.get(hitId) : undefined;
      if (entry && entry.key.kind === 'char') {
        const mod = quickModifierRef.current;
        quickModifierRef.current = null;
        commitKeyAction(entry.key, entry.rowIndex);
        if (mod === 'shift') setIsShift(false);
        if (mod === 'mode') setIsSymbolMode(false);
        return;
      }
      quickModifierRef.current = null;
    }

    const g = glideSessionRef.current;
    glideSessionRef.current = null;
    if (!g || !g.active || !g.moved) {
      glidePointsRef.current = [];
      setGlidePreviewWord(null);
      return;
    }

    const predicted =
      glidePreviewWord || matchGlideWord(config.languageId, g.chars, SPANISH_VOCAB);
    if (predicted && g.chars.length >= 2) {
      const isLatin = config.languageId === 'es' || config.languageId === 'en';
      const shouldCap =
        config.autoCapitalize &&
        isLatin &&
        (typedText.length === 0 || /[.!?]\s$|\n$/.test(typedText));
      const formatted =
        isShift || shouldCap
          ? predicted.charAt(0).toUpperCase() + predicted.slice(1)
          : predicted;
      const suffix = config.languageId === 'ko' || config.languageId === 'ja' || config.languageId === 'zh-cn' || config.languageId === 'zh-tw' ? '' : ' ';
      insertAtCursor(formatted + suffix);
      if (isShift) setIsShift(false);
      recordTypingPulse(g.lastKeyId, 5, 2, 1);
    }
    window.setTimeout(() => {
      glidePointsRef.current = [];
    }, 260);
    setGlidePreviewWord(null);
    setActiveKeyId(null);
  };

  const handlePickAccent = (accentChar: string, key: KeyDef, rowIndex: number) => {
    setAccentPopup(null);
    commitKeyAction(key, rowIndex, accentChar);
  };

  useEffect(() => {
    const flatKeys = keyRows.flat();
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')
      )
        return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      let matched: KeyDef | undefined;
      let matchedRow = 1;

      if (e.key === 'Backspace') {
        matched = flatKeys.find((k) => k.kind === 'backspace');
        matchedRow = 2;
      } else if (e.key === 'Enter') {
        matched = flatKeys.find((k) => k.kind === 'enter');
        matchedRow = 3;
      } else if (e.key === ' ') {
        matched = flatKeys.find((k) => k.kind === 'space');
        matchedRow = 3;
      } else if (e.key.length === 1) {
        const upper = e.key.toUpperCase();
        keyRows.forEach((row, rIdx) => {
          const found = row.find(
            (k) => k.kind === 'char' && k.value.toUpperCase() === upper
          );
          if (found) {
            matched = found;
            matchedRow = rIdx;
          }
        });
      }

      if (matched) {
        if (e.key === ' ') e.preventDefault();
        commitKeyAction(matched, matchedRow, e.key);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [commitKeyAction, keyRows]);

  const handleApplySuggestion = (word: string) => {
    triggerTactileFeedback(config.hapticId, config.hapticIntensity, {
      vibrationEnabled: config.vibrationEnabled,
      soundEnabled: config.soundEnabled,
      rowIndex: 0,
    });
    updateKoLiveSeq(null);
    setTypedText((prev) => applySequenceSuggestion(config.languageId, prev, word));
    setCursorPos(null);
  };

  const handleVoiceToggle = () => {
    if (isListeningVoice) {
      setIsListeningVoice(false);
      return;
    }
    setIsListeningVoice(true);
    triggerTactileFeedback(config.hapticId, config.hapticIntensity, {
      vibrationEnabled: config.vibrationEnabled,
      soundEnabled: config.soundEnabled,
      rowIndex: 0,
    });

    const speechLangMap: Record<string, string> = {
      es: 'es-ES',
      en: 'en-US',
      'zh-cn': 'zh-CN',
      'zh-tw': 'zh-TW',
      ja: 'ja-JP',
      ko: 'ko-KR',
      th: 'th-TH',
    };

    const SpeechCtor =
      typeof window !== 'undefined'
        ? ((window as unknown as Record<string, unknown>).SpeechRecognition ||
            (window as unknown as Record<string, unknown>).webkitSpeechRecognition)
        : null;

    if (typeof SpeechCtor === 'function') {
      try {
        const rec = new (SpeechCtor as new () => {
          lang: string;
          interimResults: boolean;
          maxAlternatives: number;
          onresult: ((ev: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
          onerror: (() => void) | null;
          onend: (() => void) | null;
          start: () => void;
        })();
        rec.lang = speechLangMap[config.languageId] ?? 'es-ES';
        rec.interimResults = false;
        rec.maxAlternatives = 1;
        let resolved = false;
        rec.onresult = (ev) => {
          resolved = true;
          const spoken = ev.results?.[0]?.[0]?.transcript?.trim();
          if (spoken) {
            insertAtCursor(`${spoken} `);
          }
          setIsListeningVoice(false);
        };
        rec.onerror = () => {
          setIsListeningVoice(false);
        };
        rec.onend = () => {
          if (!resolved) setIsListeningVoice(false);
        };
        rec.start();
        return;
      } catch {
        // Fallback below if sandbox iframe blocks mic
      }
    }

    window.setTimeout(() => {
      setIsListeningVoice((listening) => {
        if (!listening) return false;
        const phraseByLang: Record<string, string> = {
          es: 'Teclado flotante seguro sin recopilación de datos. ',
          en: 'Floating iridescent keyboard with zero data collection. ',
          'zh-cn': '透明流光悬浮键盘，零数据收集。',
          'zh-tw': '台灣繁體透明浮動鍵盤，隱私零收集。',
          ja: '透明フローティングキーボード、データ収集ゼロ。',
          ko: '투명 플로팅 키보드, 데이터 수집 없음. ',
          th: 'คีย์บอร์ดโปร่งใสลอยตัว ปลอดภัยไม่เก็บข้อมูล ',
        };
        insertAtCursor(phraseByLang[config.languageId] ?? phraseByLang.es);
        return false;
      });
    }, 1200);
  };

  const handleCopyText = () => {
    if (!typedText.trim()) return;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(typedText).catch(() => {});
    }
    setClipboardItems((prev) => {
      const next = [typedText.trim(), ...prev.filter((i) => i !== typedText.trim())];
      return next.slice(0, 5);
    });
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const handleTestHapticPulse = () => {
    const spaceKey = keyRows[keyRows.length - 1]?.find((k) => k.kind === 'space');
    if (spaceKey) {
      recordTypingPulse(spaceKey.id, spaceKey.gridX, spaceKey.gridY, keyRows.length - 1);
    }
  };

  const handleRandomizeDesign = () => {
    const rand = <T,>(arr: T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const shape = rand(KEY_SHAPES);
    const pal = rand(IRIDESCENT_PALETTES);
    const eff = rand(DYNAMIC_EFFECTS);
    const hap = rand(HAPTIC_PROFILES);
    const form = rand(KEYBOARD_FORMS);
    onChangeConfig((prev) => ({
      ...prev,
      keyShape: shape.id,
      keyboardForm: form.id,
      cornerRadius: shape.defaultRadius,
      paletteId: pal.id,
      useCustomColor: false,
      effectId: eff.id,
      activeEffects: eff.id === 'ripple' ? ['ripple'] : [eff.id, 'ripple'],
      hapticId: hap.id,
      keyOpacity: 4 + Math.floor(Math.random() * 24),
      glassBlur: 4 + Math.floor(Math.random() * 18),
      lightBrightness: 78 + Math.floor(Math.random() * 22),
      colorIntensity: 75 + Math.floor(Math.random() * 25),
      glowRadius: 12 + Math.floor(Math.random() * 18),
      iridescentSpeed: 4 + Math.floor(Math.random() * 7),
    }));
  };

  const handleSaveLocalPreset = () => {
    const newItem: SavedPresetItem = {
      id: `${Date.now()}`,
      name: `${KEY_SHAPES.find((s) => s.id === config.keyShape)?.name ?? 'Diseño'} · ${
        basePalette.name
      }`,
      config: { ...config },
    };
    const updated = [newItem, ...savedPresets].slice(0, 8);
    setSavedPresets(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore quota errors
    }
  };

  const handleDeleteSavedPreset = (id: string) => {
    const updated = savedPresets.filter((p) => p.id !== id);
    setSavedPresets(updated);
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // Ignore
    }
  };

  // Lightweight per-key gradient & tap boost (continuous shaders run at 60/120fps on GPU canvas)
  const getKeyVisual = (key: KeyDef) => {
    const brightnessFactor = config.lightBrightness / 100;
    const phaseShift = Math.floor(key.gridX * 0.45 + key.gridY * 0.55) % activeColors.length;
    const colorA = activeColors[Math.abs(phaseShift) % activeColors.length];
    const colorB = activeColors[(Math.abs(phaseShift) + 1) % activeColors.length];

    const isLast = lastRipple?.keyId === key.id;
    const hasTrail = Boolean(trailMap[key.id]);
    const energy = Math.min(
      1,
      (isLast ? 0.95 : hasTrail && activeEffects.includes('trail') ? 0.42 : 0.28) *
        brightnessFactor
    );

    return { energy, colorA, colorB };
  };

  const iridescentGradient = `linear-gradient(125deg, ${activeColors.join(', ')}, ${
    activeColors[0]
  })`;

  const computedBorderRadius =
    config.keyShape === 'droplet'
      ? `${config.cornerRadius}px ${Math.max(4, config.cornerRadius - 6)}px ${
          config.cornerRadius
        }px ${config.cornerRadius}px`
      : `${config.cornerRadius}px`;

  return (
    <section id="prototipo" className="border-b border-white/8 py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-medium text-zinc-400">
              02. Laboratorio completo · Más de 500 combinaciones visuales
            </p>
            <h2
              className="font-display text-3xl sm:text-4xl font-semibold tracking-tight text-zinc-50"
              style={{ textWrap: 'balance' }}
            >
              Personaliza forma, luz, transparencia, FX, háptica e idiomas
            </h2>
            <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
              Combina 24 diseños de tecla (incluyendo Velo Aurora, Chaflán Cyber, Cromo Líquido y Píxel Neón), 5 formas, 5
              tamaños y posición en pantalla, 24 paletas tornasol, 4 modos de iluminación, 20 efectos FX, gestos Gboard
              (Glide Typing, deslizar ⌫ para borrar palabras) y 7 idiomas offline con predicción letra a letra.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleRandomizeDesign}
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-zinc-900 px-3.5 py-2.5 text-xs font-medium text-zinc-100 hover:bg-zinc-800 cursor-pointer"
            >
              <Shuffle className="w-3.5 h-3.5 text-sky-400" />
              Mezcla aleatoria
            </button>
            <button
              type="button"
              onClick={handleSaveLocalPreset}
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-50 px-3.5 py-2.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer"
            >
              <Bookmark className="w-3.5 h-3.5" />
              Guardar en dispositivo
            </button>
          </div>
        </div>

        <div className="mt-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          {/* LEFT COLUMN: Smartphone Interactive Stage + Haptic Oscilloscope */}
          <div className="lg:col-span-5 flex flex-col items-center space-y-6">
            {/* Wallpaper & Quick Blend/GPU Bar above Phone */}
            <div className="space-y-2.5 w-full max-w-[412px]">
              <div className="flex flex-wrap items-center justify-center gap-1.5">
                {PHONE_WALLPAPERS.map((wp) => (
                  <button
                    key={wp.id}
                    type="button"
                    onClick={() => onChangeConfig((c) => ({ ...c, wallpaperId: wp.id }))}
                    className={`rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                      config.wallpaperId === wp.id
                        ? 'bg-zinc-50 text-zinc-950'
                        : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                    }`}
                  >
                    {wp.name}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig((c) => ({
                      ...c,
                      blendWithBackground: !c.blendWithBackground,
                    }))
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    config.blendWithBackground
                      ? 'border-emerald-400/70 bg-emerald-400/15 text-emerald-200'
                      : 'border-white/12 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Fundir con el fondo: {config.blendWithBackground ? 'Activado' : 'Apagado'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onChangeConfig((c) => {
                      const isCleanMode = !c.showTopStrip && !c.showNumberRow;
                      return {
                        ...c,
                        showTopStrip: isCleanMode,
                        showNumberRow: isCleanMode,
                      };
                    })
                  }
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    !config.showTopStrip && !config.showNumberRow
                      ? 'border-amber-400/70 bg-amber-400/15 text-amber-200'
                      : 'border-white/12 bg-zinc-900 text-zinc-400 hover:text-zinc-200'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  {!config.showTopStrip && !config.showNumberRow
                    ? 'Solo teclado: Activo'
                    : 'Solo teclado (sin barras)'}
                </button>
              </div>
            </div>

            {/* Realistic Phone Chassis */}
            <div className="relative w-full max-w-[412px] rounded-[2.6rem] border-[3px] border-zinc-700/70 bg-zinc-950 p-2.5 shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)]">
              <div
                className="relative flex flex-col justify-between overflow-hidden rounded-[2.05rem] min-h-[655px]"
                style={{
                  backgroundColor: activeWallpaper.isLight ? '#E7EBF0' : '#0B0F17',
                  backgroundImage: activeWallpaper.backgroundStyle,
                  backgroundSize:
                    config.wallpaperId === 'malla'
                      ? '26px 26px, 26px 26px, 100% 100%, 100% 100%'
                      : 'cover',
                }}
              >
                {/* Ambient iridescent glow behind floating keys */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -bottom-12 left-1/2 -translate-x-1/2 h-56 w-[94%] rounded-full blur-3xl transition-all duration-500"
                  style={{
                    background: `radial-gradient(circle, ${activeColors[0]} 0%, ${activeColors[1]} 45%, transparent 75%)`,
                    opacity: (config.lightBrightness / 100) * (config.colorIntensity / 100) * 0.5,
                  }}
                />

                {/* Status Bar */}
                <div className="relative z-10 flex items-center justify-between px-6 pt-3.5 pb-2">
                  <span
                    className={`font-mono text-[11px] font-medium tabular-nums ${
                      activeWallpaper.isLight ? 'text-zinc-800' : 'text-zinc-200'
                    }`}
                  >
                    12:26
                  </span>
                  <div className="h-5 w-24 rounded-full bg-black/90 border border-white/10" />
                  <span
                    className={`font-mono text-[11px] font-medium ${
                      activeWallpaper.isLight ? 'text-zinc-800' : 'text-zinc-200'
                    }`}
                  >
                    {activeLanguage.shortLabel} · Offline
                  </span>
                </div>

                {/* App Canvas Behind Floating Keyboard (including realistic WhatsApp bubbles extending beneath!) */}
                <div className="relative z-10 flex-1 flex flex-col justify-between px-4 py-2 space-y-2">
                  <div className="flex items-center justify-between border-b border-white/10 pb-2">
                    <div>
                      <p
                        className={`font-display text-sm font-semibold ${
                          activeWallpaper.isLight ? 'text-zinc-900' : 'text-zinc-50'
                        }`}
                      >
                        {config.wallpaperId === 'whatsapp'
                          ? 'WhatsApp · Chat en vivo'
                          : config.wallpaperId === 'navegador'
                          ? 'Navegador Web · Buscador'
                          : config.wallpaperId === 'redes'
                          ? 'Redes y Juegos · En vivo'
                          : `${activeLanguage.nativeLabel} · ${activeSketch.name}`}
                      </p>
                      <p
                        className={`text-[11px] font-mono tabular-nums ${
                          activeWallpaper.isLight ? 'text-zinc-600' : 'text-zinc-400'
                        }`}
                      >
                        {keystrokeCount} teclas · {wpm} PPM ·{' '}
                        {config.ultraFastGpu ? 'GPU 120Hz' : 'Estándar'}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleCopyText}
                        aria-label="Copiar texto"
                        className={`flex h-9 w-9 items-center justify-center rounded-lg border transition-colors cursor-pointer ${
                          activeWallpaper.isLight
                            ? 'border-zinc-300 bg-white/70 text-zinc-800 hover:bg-white'
                            : 'border-white/12 bg-black/30 text-zinc-200 hover:bg-black/50'
                        }`}
                      >
                        {copied ? (
                          <Check className="w-3.5 h-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="w-3.5 h-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          updateKoLiveSeq(null);
                          typedTextRef.current = '';
                          setTypedText('');
                          setCursorPos(null);
                        }}
                        aria-label="Limpiar texto"
                        className={`rounded-lg border px-2.5 h-9 text-[11px] font-medium transition-colors cursor-pointer ${
                          activeWallpaper.isLight
                            ? 'border-zinc-300 bg-white/70 text-zinc-800 hover:bg-white'
                            : 'border-white/12 bg-black/30 text-zinc-200 hover:bg-black/50'
                        }`}
                      >
                        Limpiar
                      </button>
                    </div>
                  </div>

                  {/* App-specific preview context */}
                  {config.wallpaperId === 'whatsapp' && (
                    <div className="space-y-1.5 text-xs">
                      <div className="max-w-[82%] rounded-2xl rounded-tl-sm bg-[#202C33] px-3 py-2 text-zinc-100 shadow-sm">
                        ¿Cómo se ve el teclado encima de WhatsApp?
                      </div>
                      <div className="ml-auto max-w-[82%] rounded-2xl rounded-tr-sm bg-[#005C4B] px-3 py-2 text-zinc-50 shadow-sm">
                        Se funde con el fondo del chat y brilla en tornasol ✨
                      </div>
                    </div>
                  )}

                  {config.wallpaperId === 'navegador' && (
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center justify-between rounded-full border border-sky-400/30 bg-[#1B202C] px-3.5 py-1.5 text-[11px] text-zinc-200">
                        <span className="truncate font-mono text-sky-300">
                          https://buscar.web/teclado-nativo
                        </span>
                        <span className="text-zinc-400 shrink-0 ml-2">SSL</span>
                      </div>
                      <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-[11px] text-zinc-300">
                        Compatible con Chrome, Firefox, formularios, tareas escolares y búsquedas rápidas.
                      </div>
                    </div>
                  )}

                  {config.wallpaperId === 'redes' && (
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center justify-between rounded-xl border border-fuchsia-400/25 bg-fuchsia-950/35 px-3 py-2 text-[11px] text-fuchsia-100">
                        <span>Chat de juego / Comentario en vivo</span>
                        <span className="font-mono text-fuchsia-300">0 lag</span>
                      </div>
                    </div>
                  )}

                  {/* Live Input Bubble (shows real movable cursor + attached photo/drawing) */}
                  <div
                    className={`rounded-2xl p-3 text-xs leading-relaxed border space-y-2 ${
                      config.wallpaperId === 'whatsapp'
                        ? 'bg-[#202C33]/85 border-emerald-500/25 text-zinc-100'
                        : activeWallpaper.isLight
                        ? 'bg-white/60 border-zinc-300/70 text-zinc-800'
                        : 'bg-white/6 border-white/10 text-zinc-100'
                    }`}
                  >
                    {attachedMediaUrl && (
                      <div className="relative inline-block overflow-hidden rounded-xl border border-white/20">
                        <img
                          src={attachedMediaUrl}
                          alt="Adjunto desde el teclado"
                          className="max-h-24 w-auto object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => setAttachedMediaUrl(null)}
                          aria-label="Quitar imagen adjunta"
                          className="absolute top-1 right-1 rounded-md bg-black/70 px-1.5 py-0.5 text-[10px] text-white cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    )}
                    <p className="min-h-[48px] whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {typedText ? (
                        <>
                          {typedText.slice(0, cursorPos ?? typedText.length)}
                          <span
                            className="inline-block w-[2px] h-4 mx-[1px] align-middle animate-pulse"
                            style={{ backgroundColor: activeColors[0] }}
                          />
                          {typedText.slice(cursorPos ?? typedText.length)}
                        </>
                      ) : (
                        <>
                          <span
                            className="inline-block w-[2px] h-4 mr-1 align-middle animate-pulse"
                            style={{ backgroundColor: activeColors[0] }}
                          />
                          <span className="opacity-50">
                            Escribe una letra (ej. &quot;a&quot;) para ver sugerencias en tiempo real...
                          </span>
                        </>
                      )}
                    </p>
                  </div>

                  {/* Quick language switcher indicator inside phone */}
                  <div className="flex items-center justify-between gap-1.5 overflow-x-auto py-0.5">
                    {SUPPORTED_LANGUAGES.map((lang) => (
                      <button
                        key={lang.id}
                        type="button"
                        onClick={() => {
                          onChangeConfig((c) => ({ ...c, languageId: lang.id }));
                          setDrawer('keys');
                          setIsSymbolMode(false);
                        }}
                        className={`rounded-lg px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer shrink-0 ${
                          config.languageId === lang.id
                            ? 'bg-zinc-50 text-zinc-950'
                            : activeWallpaper.isLight
                            ? 'bg-black/8 text-zinc-700 hover:bg-black/15'
                            : 'bg-white/8 text-zinc-300 hover:bg-white/15'
                        }`}
                      >
                        {lang.shortLabel}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Extra WhatsApp chat bubbles extending behind the floating keyboard to showcase true fusion */}
                {config.wallpaperId === 'whatsapp' && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-4 bottom-16 z-0 space-y-2 opacity-65"
                  >
                    <div className="max-w-[72%] rounded-2xl rounded-tl-sm bg-[#202C33] px-3 py-2 text-[11px] text-zinc-300">
                      Mira cómo atraviesan las burbujas detrás del cristal...
                    </div>
                    <div className="ml-auto max-w-[70%] rounded-2xl rounded-tr-sm bg-[#005C4B] px-3 py-2 text-[11px] text-emerald-100">
                      Súper fluido, sin lag y sin recopilar datos 🔒
                    </div>
                  </div>
                )}

                {/* FLOATING / BLENDED / GPU-ACCELERATED KEYBOARD AREA */}
                <div
                  ref={keyboardDeckRef}
                  className={`relative z-20 transition-all duration-200 ${
                    config.keyboardForm === 'floating-deck'
                      ? 'mb-2.5 rounded-3xl border shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] overflow-hidden'
                      : config.keyboardForm === 'compact-pill'
                      ? 'mb-2 rounded-2xl overflow-hidden'
                      : config.floatingMode
                      ? 'bg-transparent border-transparent'
                      : 'border-t'
                  }`}
                  style={{
                    width:
                      config.oneHandedMode !== 'off'
                        ? '100%'
                        : config.keyboardForm === 'floating-deck'
                        ? `${Math.min(94, config.keyboardWidthPct)}%`
                        : config.keyboardForm === 'compact-pill'
                        ? `${Math.min(86, config.keyboardWidthPct)}%`
                        : `${config.keyboardWidthPct}%`,
                    marginBottom: `${config.keyboardBottomOffsetPx}px`,
                    marginLeft:
                      config.oneHandedMode !== 'off'
                        ? undefined
                        : config.keyboardAlign === 'left'
                        ? '0px'
                        : 'auto',
                    marginRight:
                      config.oneHandedMode !== 'off'
                        ? undefined
                        : config.keyboardAlign === 'right'
                        ? '0px'
                        : 'auto',
                    contain: config.ultraFastGpu ? 'layout paint' : undefined,
                    mixBlendMode:
                      config.blendWithBackground && !activeWallpaper.isLight
                        ? 'screen'
                        : 'normal',
                    maskImage: config.blendWithBackground
                      ? 'linear-gradient(to bottom, rgba(0,0,0,0.85) 0%, #000 14%, #000 100%)'
                      : undefined,
                    ...(config.keyboardForm === 'floating-deck'
                      ? {
                          borderColor: hexToRgba(activeColors[0], 0.38),
                          background: config.floatingMode
                            ? 'rgba(10,12,18,0.16)'
                            : `rgba(8,10,16,${Math.min(0.45, config.keyOpacity / 140)})`,
                          backdropFilter: `blur(${Math.round(config.glassBlur * 0.55)}px)`,
                          boxShadow: `0 16px 38px -10px rgba(0,0,0,0.82), 0 0 22px ${hexToRgba(
                            activeColors[0],
                            0.24
                          )}`,
                        }
                      : config.floatingMode
                      ? {}
                      : {
                          borderColor: `rgba(255,255,255,${
                            activeWallpaper.isLight ? 0.45 : 0.14
                          })`,
                          background: activeWallpaper.isLight
                            ? `rgba(255,255,255,${Math.min(0.42, config.keyOpacity / 120)})`
                            : `rgba(8,10,16,${Math.min(0.48, config.keyOpacity / 140)})`,
                          backdropFilter: `blur(${Math.round(config.glassBlur * 0.65)}px)`,
                        }),
                  }}
                >
                  {config.keyboardForm === 'floating-deck' && (
                    <div
                      title="Arrastra arriba o abajo para mover el teclado flotante"
                      onPointerDown={(e) => {
                        e.currentTarget.setPointerCapture(e.pointerId);
                        floatingDragRef.current = {
                          startY: e.clientY,
                          startOffset: config.keyboardBottomOffsetPx,
                        };
                      }}
                      onPointerMove={(e) => {
                        if (!floatingDragRef.current) return;
                        const dy = floatingDragRef.current.startY - e.clientY;
                        const nextOffset = Math.max(
                          0,
                          Math.min(72, Math.round(floatingDragRef.current.startOffset + dy))
                        );
                        onChangeConfig((c) => ({ ...c, keyboardBottomOffsetPx: nextOffset }));
                      }}
                      onPointerUp={() => {
                        floatingDragRef.current = null;
                      }}
                      className="flex h-4 w-full items-center justify-center cursor-ns-resize touch-none opacity-65 hover:opacity-100"
                    >
                      <GripHorizontal className="w-4 h-3.5 text-zinc-300" />
                    </div>
                  )}

                  {/* GPU 60/120fps Hardware-Accelerated Light & FX Canvas */}
                  <KeyboardFxCanvas
                    activeEffects={activeEffects}
                    fxAmbientLight={config.fxAmbientLight}
                    fxTapBloom={config.fxTapBloom}
                    lightBlendMode={config.lightBlendMode}
                    colors={activeColors}
                    brightness={config.lightBrightness}
                    colorIntensity={config.colorIntensity}
                    speed={config.iridescentSpeed}
                    blendWithBackground={config.blendWithBackground}
                    ultraFastGpu={config.ultraFastGpu}
                    pulseRef={fxPulseRef}
                    trailRef={fxTrailRef}
                    glidePointsRef={glidePointsRef}
                  />
                  {!config.floatingMode && config.keyboardForm !== 'floating-deck' && (
                    <div
                      className={`pointer-events-none absolute inset-x-0 top-0 h-[1.5px] opacity-90 ${
                        config.fxIridescentMotion ? 'animate-tornasol' : ''
                      }`}
                      style={
                        {
                          backgroundImage: iridescentGradient,
                          '--tornasol-duration': `${Math.max(2, 12 - config.iridescentSpeed)}s`,
                        } as React.CSSProperties
                      }
                    />
                  )}

                  <div
                    className={`flex ${
                      config.oneHandedMode === 'right'
                        ? 'justify-end'
                        : config.oneHandedMode === 'left'
                        ? 'justify-start'
                        : 'justify-center'
                    }`}
                  >
                    {config.oneHandedMode === 'right' && (
                      <div className="flex flex-col items-center justify-center gap-2 px-1.5 w-[15%]">
                        <button
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, oneHandedMode: 'off' }))
                          }
                          aria-label="Expandir teclado completo"
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-zinc-100 hover:bg-white/22 backdrop-blur-md border border-white/15 cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, oneHandedMode: 'left' }))
                          }
                          aria-label="Mover teclado a la izquierda"
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-zinc-100 hover:bg-white/22 backdrop-blur-md border border-white/15 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}

                    <div
                      className={`relative px-2 pt-1.5 pb-4 transition-all duration-150 ${
                        config.oneHandedMode === 'off' ? 'w-full' : 'w-[85%]'
                      }`}
                    >
                      {/* Discreet hidden trigger when Solo Keyboard mode hides the top strip */}
                      {!config.showTopStrip && drawer === 'keys' && (
                        <div className="mb-1 flex items-center justify-end gap-1.5">
                          {glidePreviewWord && (
                            <span
                              className="mr-auto rounded-full border border-white/20 bg-black/55 px-2.5 py-0.5 text-xs font-semibold text-zinc-100"
                              style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                            >
                              {glidePreviewWord}
                            </span>
                          )}
                          {cleanQuickMenuOpen && (
                            <div
                              className="flex items-center gap-1 rounded-full border border-white/15 bg-black/65 px-2 py-0.5"
                              style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                            >
                              <button
                                type="button"
                                onClick={() => {
                                  setDrawer('emoji');
                                  setCleanQuickMenuOpen(false);
                                }}
                                aria-label="Emojis y Pintar"
                                className="p-1 text-zinc-200 hover:text-sky-300 cursor-pointer"
                              >
                                <Smile className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDrawer('clipboard');
                                  setCleanQuickMenuOpen(false);
                                }}
                                aria-label="Portapapeles"
                                className="p-1 text-zinc-200 hover:text-sky-300 cursor-pointer"
                              >
                                <ClipboardList className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  handleVoiceToggle();
                                  setCleanQuickMenuOpen(false);
                                }}
                                aria-label="Dictado por voz"
                                className="p-1 text-zinc-200 hover:text-sky-300 cursor-pointer"
                              >
                                <Mic className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onChangeConfig((c) => ({ ...c, showNumberRow: !c.showNumberRow }))
                                }
                                aria-label="Números"
                                className="p-1 text-zinc-200 hover:text-sky-300 cursor-pointer"
                              >
                                <Hash className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onChangeConfig((c) => ({ ...c, showTopStrip: true }));
                                  setCleanQuickMenuOpen(false);
                                }}
                                className="px-1.5 py-0.5 text-[10px] font-semibold text-sky-300 cursor-pointer"
                              >
                                Barra
                              </button>
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => setCleanQuickMenuOpen((v) => !v)}
                            aria-label="Herramientas ocultas"
                            className="flex h-5 w-6 items-center justify-center rounded-full border border-white/15 bg-white/8 text-[10px] text-zinc-300 opacity-65 hover:opacity-100 cursor-pointer"
                          >
                            <LayoutGrid className="w-3 h-3" />
                          </button>
                        </div>
                      )}

                      {/* GBOARD FLOATING TOP STRIP (hideable in settings for pure solo-keyboard mode) */}
                      {(config.showTopStrip || drawer !== 'keys') && (
                        <div className="mb-2 flex h-9 items-center gap-1.5 px-0.5">
                          <button
                            type="button"
                            onClick={() => setToolbarExpanded((v) => !v)}
                            aria-label="Herramientas del teclado"
                            style={{
                              boxShadow: config.floatingMode
                                ? `0 6px 14px -4px rgba(0,0,0,0.55), 0 0 12px ${hexToRgba(
                                    activeColors[0],
                                    0.28
                                  )}`
                                : undefined,
                              backdropFilter: `blur(${config.glassBlur}px)`,
                            }}
                            className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors cursor-pointer ${
                              toolbarExpanded
                                ? 'bg-sky-400 text-zinc-950 border-sky-300'
                                : activeWallpaper.isLight
                                ? 'bg-white/55 text-zinc-800 border-white/60 hover:bg-white/80'
                                : 'bg-white/10 text-zinc-100 border-white/20 hover:bg-white/20'
                            }`}
                          >
                            <LayoutGrid className="w-3.5 h-3.5" />
                          </button>

                          {isListeningVoice ? (
                            <div
                              className="flex flex-1 items-center justify-between rounded-full bg-white/12 px-3.5 h-8 border border-sky-400/60"
                              style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                            >
                              <span
                                className={`text-xs font-medium ${
                                  activeWallpaper.isLight ? 'text-zinc-900' : 'text-zinc-100'
                                }`}
                              >
                                Dictado offline ({activeLanguage.shortLabel})...
                              </span>
                              <button
                                type="button"
                                onClick={() => setIsListeningVoice(false)}
                                className="text-[11px] font-semibold text-sky-400 cursor-pointer"
                              >
                                Detener
                              </button>
                            </div>
                          ) : toolbarExpanded || !config.showSuggestions ? (
                            <div
                              className="flex flex-1 items-center justify-around gap-1 rounded-full border border-white/15 px-2 h-8"
                              style={{
                                background: activeWallpaper.isLight
                                  ? 'rgba(255,255,255,0.45)'
                                  : 'rgba(255,255,255,0.07)',
                                backdropFilter: `blur(${config.glassBlur}px)`,
                              }}
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  setDrawer((d) => (d === 'emoji' ? 'keys' : 'emoji'))
                                }
                                aria-label="Panel de emojis"
                                className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                                  drawer === 'emoji'
                                    ? 'bg-sky-400/25 text-sky-300'
                                    : activeWallpaper.isLight
                                    ? 'text-zinc-800 hover:bg-black/10'
                                    : 'text-zinc-100 hover:bg-white/15'
                                }`}
                              >
                                <Smile className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDrawer((d) => (d === 'clipboard' ? 'keys' : 'clipboard'))
                                }
                                aria-label="Portapapeles"
                                className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                                  drawer === 'clipboard'
                                    ? 'bg-sky-400/25 text-sky-300'
                                    : activeWallpaper.isLight
                                    ? 'text-zinc-800 hover:bg-black/10'
                                    : 'text-zinc-100 hover:bg-white/15'
                                }`}
                              >
                                <ClipboardList className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  setDrawer((d) => (d === 'languages' ? 'keys' : 'languages'))
                                }
                                aria-label="Seleccionar idioma"
                                className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                                  drawer === 'languages'
                                    ? 'bg-sky-400/25 text-sky-300'
                                    : activeWallpaper.isLight
                                    ? 'text-zinc-800 hover:bg-black/10'
                                    : 'text-zinc-100 hover:bg-white/15'
                                }`}
                              >
                                <Globe className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  onChangeConfig((c) => ({
                                    ...c,
                                    oneHandedMode: c.oneHandedMode === 'off' ? 'right' : 'off',
                                  }))
                                }
                                aria-label="Modo una mano"
                                className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                                  config.oneHandedMode !== 'off'
                                    ? 'bg-sky-400/25 text-sky-300'
                                    : activeWallpaper.isLight
                                    ? 'text-zinc-800 hover:bg-black/10'
                                    : 'text-zinc-100 hover:bg-white/15'
                                }`}
                              >
                                <Smartphone className="w-4 h-4" />
                              </button>

                              <button
                                type="button"
                                onClick={() =>
                                  onChangeConfig((c) => ({
                                    ...c,
                                    showNumberRow: !c.showNumberRow,
                                  }))
                                }
                                aria-label="Alternar fila numérica"
                                className={`flex h-7 w-8 items-center justify-center rounded-full transition-colors cursor-pointer ${
                                  config.showNumberRow
                                    ? 'bg-sky-400/25 text-sky-300'
                                    : activeWallpaper.isLight
                                    ? 'text-zinc-800 hover:bg-black/10'
                                    : 'text-zinc-100 hover:bg-white/15'
                                }`}
                              >
                                <Hash className="w-4 h-4" />
                              </button>
                            </div>
                          ) : (
                            <>
                              <div className="flex flex-1 items-center gap-1.5 overflow-x-auto no-scrollbar">
                                {(glidePreviewWord
                                  ? [glidePreviewWord, ...suggestions.filter((w) => w !== glidePreviewWord)].slice(0, 6)
                                  : suggestions
                                ).map((word, idx) => (
                                  <button
                                    key={`${word}-${idx}`}
                                    type="button"
                                    onClick={() => handleApplySuggestion(word)}
                                    style={{
                                      backdropFilter: `blur(${config.glassBlur}px)`,
                                      boxShadow: config.floatingMode
                                        ? `0 6px 14px -5px rgba(0,0,0,0.55), 0 0 10px ${hexToRgba(
                                            activeColors[idx % activeColors.length],
                                            0.22
                                          )}`
                                        : undefined,
                                      background:
                                        glidePreviewWord && idx === 0
                                          ? hexToRgba(activeColors[0], 0.25)
                                          : activeWallpaper.isLight
                                          ? 'rgba(255,255,255,0.48)'
                                          : 'rgba(255,255,255,0.08)',
                                    }}
                                    className={`h-8 shrink-0 rounded-full border border-white/16 px-2.5 text-xs font-medium whitespace-nowrap transition-transform active:scale-95 cursor-pointer ${
                                      activeWallpaper.isLight
                                        ? 'text-zinc-800 hover:bg-white/75'
                                        : 'text-zinc-100 hover:bg-white/16'
                                    }`}
                                  >
                                    {word}
                                  </button>
                                ))}
                              </div>

                              <button
                                type="button"
                                onClick={handleVoiceToggle}
                                aria-label="Dictado por voz"
                                style={{
                                  backdropFilter: `blur(${config.glassBlur}px)`,
                                  boxShadow: config.floatingMode
                                    ? `0 6px 14px -4px rgba(0,0,0,0.55), 0 0 12px ${hexToRgba(
                                        activeColors[1],
                                        0.28
                                      )}`
                                    : undefined,
                                }}
                                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/18 transition-colors cursor-pointer ${
                                  activeWallpaper.isLight
                                    ? 'bg-white/55 text-zinc-700 hover:bg-white/80'
                                    : 'bg-white/10 text-zinc-100 hover:bg-white/20'
                                }`}
                              >
                                <Mic className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      )}

                      {/* DRAWER CONTENT: LANGUAGES / EMOJI / CLIPBOARD / KEYS */}
                      {drawer === 'languages' ? (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between px-1">
                            <span
                              className={`text-xs font-medium ${
                                activeWallpaper.isLight ? 'text-zinc-700' : 'text-zinc-200'
                              }`}
                            >
                              Idioma del teclado (7 disponibles)
                            </span>
                            <button
                              type="button"
                              onClick={() => setDrawer('keys')}
                              className="text-xs font-semibold text-sky-400 cursor-pointer"
                            >
                              Cerrar
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-1.5 max-h-[190px] overflow-y-auto">
                            {SUPPORTED_LANGUAGES.map((lang) => (
                              <button
                                key={lang.id}
                                type="button"
                                onClick={() => {
                                  onChangeConfig((c) => ({ ...c, languageId: lang.id }));
                                  if (lang.id !== 'ko') setDrawer('keys');
                                  setIsSymbolMode(false);
                                }}
                                style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                                className={`rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                                  config.languageId === lang.id
                                    ? 'border-sky-400 bg-sky-400/20 text-zinc-50'
                                    : 'border-white/15 bg-white/8 text-zinc-200 hover:bg-white/15'
                                }`}
                              >
                                <span className="block text-xs font-semibold">
                                  {lang.nativeLabel}
                                </span>
                                <span className="block text-[10px] opacity-75">
                                  {lang.name}
                                </span>
                              </button>
                            ))}
                          </div>
                          {config.languageId === 'ko' && (
                            <div className="pt-1 border-t border-white/10 space-y-1.5">
                              <span
                                className={`block text-[11px] font-medium px-1 ${
                                  activeWallpaper.isLight ? 'text-zinc-700' : 'text-zinc-300'
                                }`}
                              >
                                Dialecto coreano offline (Seúl · Busan · Jeju)
                              </span>
                              <div className="grid grid-cols-2 gap-1.5">
                                {KOREAN_DIALECTS.map((dial) => (
                                  <button
                                    key={dial.id}
                                    type="button"
                                    onClick={() => {
                                      onChangeConfig((c) => ({ ...c, koDialect: dial.id }));
                                      setDrawer('keys');
                                    }}
                                    className={`rounded-lg border px-2.5 py-1.5 text-left transition-colors cursor-pointer ${
                                      config.koDialect === dial.id
                                        ? 'border-sky-400 bg-sky-400/25 text-zinc-50'
                                        : 'border-white/15 bg-white/8 text-zinc-200 hover:bg-white/15'
                                    }`}
                                  >
                                    <span className="block text-[11px] font-semibold">
                                      {dial.nativeLabel}
                                    </span>
                                    <span className="block text-[10px] opacity-75">
                                      {dial.name}
                                    </span>
                                  </button>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ) : drawer === 'emoji' ? (
                        <div className="space-y-2 pt-1">
                          {/* Sub-tabs inside Emoji / Media drawer (replaces keyboard keys!) */}
                          <div className="grid grid-cols-4 gap-1 rounded-xl border border-white/12 bg-black/25 p-1">
                            {(
                              [
                                { id: 'emojis', label: 'Emojis' },
                                { id: 'drawings', label: 'Dibujos' },
                                { id: 'canvas', label: 'Pintar' },
                                { id: 'photos', label: 'Fotos' },
                              ] as const
                            ).map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => setEmojiTab(sub.id)}
                                className={`rounded-lg py-1.5 text-[11px] font-semibold transition-colors cursor-pointer ${
                                  emojiTab === sub.id
                                    ? 'bg-zinc-50 text-zinc-950'
                                    : 'text-zinc-300 hover:bg-white/10'
                                }`}
                              >
                                {sub.label}
                              </button>
                            ))}
                          </div>

                          {emojiTab === 'emojis' && (
                            <div className="max-h-[168px] overflow-y-auto space-y-2.5 pr-1">
                              {EMOJI_GROUPS.map((grp) => (
                                <div key={grp.label}>
                                  <p
                                    className={`text-[10px] font-medium mb-1 px-1 ${
                                      activeWallpaper.isLight ? 'text-zinc-600' : 'text-zinc-300'
                                    }`}
                                  >
                                    {grp.label}
                                  </p>
                                  <div className="grid grid-cols-6 gap-1.5">
                                    {grp.items.map((emoji) => (
                                      <button
                                        key={emoji}
                                        type="button"
                                        onClick={() => {
                                          recordTypingPulse(`EMOJI_${emoji}`, 5, 1.5, 1);
                                          insertAtCursor(emoji);
                                        }}
                                        style={{
                                          backdropFilter: `blur(${config.glassBlur}px)`,
                                          boxShadow: '0 6px 14px -4px rgba(0,0,0,0.45)',
                                        }}
                                        className="flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 hover:bg-white/20 text-lg transition-transform active:scale-90 cursor-pointer"
                                      >
                                        {emoji}
                                      </button>
                                    ))}
                                  </div>
                                </div>
                              ))}
                            </div>
                          )}

                          {emojiTab === 'drawings' && (
                            <div className="grid max-h-[168px] grid-cols-2 gap-1.5 overflow-y-auto pr-1">
                              {KAOMOJI_DRAWINGS.map((art) => (
                                <button
                                  key={art}
                                  type="button"
                                  onClick={() => {
                                    recordTypingPulse(`ART_${art}`, 5, 1.5, 1);
                                    insertAtCursor(`${art} `);
                                  }}
                                  style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                                  className="flex h-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 px-2 text-xs text-zinc-100 hover:bg-white/20 cursor-pointer"
                                >
                                  {art}
                                </button>
                              ))}
                            </div>
                          )}

                          {emojiTab === 'canvas' && (
                            <div className="space-y-1.5">
                              <canvas
                                ref={drawCanvasRef}
                                width={290}
                                height={126}
                                onPointerDown={(e) => {
                                  const cvs = drawCanvasRef.current;
                                  if (!cvs) return;
                                  const rect = cvs.getBoundingClientRect();
                                  const x = ((e.clientX - rect.left) / rect.width) * cvs.width;
                                  const y = ((e.clientY - rect.top) / rect.height) * cvs.height;
                                  isDrawingRef.current = true;
                                  lastDrawPointRef.current = { x, y };
                                }}
                                onPointerMove={(e) => {
                                  if (!isDrawingRef.current) return;
                                  const cvs = drawCanvasRef.current;
                                  const ctx = cvs?.getContext('2d');
                                  const prevPt = lastDrawPointRef.current;
                                  if (!cvs || !ctx || !prevPt) return;
                                  const rect = cvs.getBoundingClientRect();
                                  const x = ((e.clientX - rect.left) / rect.width) * cvs.width;
                                  const y = ((e.clientY - rect.top) / rect.height) * cvs.height;
                                  ctx.strokeStyle = activeColors[0];
                                  ctx.shadowColor = activeColors[1];
                                  ctx.shadowBlur = 8;
                                  ctx.lineWidth = 3.2;
                                  ctx.lineCap = 'round';
                                  ctx.beginPath();
                                  ctx.moveTo(prevPt.x, prevPt.y);
                                  ctx.lineTo(x, y);
                                  ctx.stroke();
                                  lastDrawPointRef.current = { x, y };
                                }}
                                onPointerUp={() => {
                                  isDrawingRef.current = false;
                                  lastDrawPointRef.current = null;
                                }}
                                onPointerLeave={() => {
                                  isDrawingRef.current = false;
                                  lastDrawPointRef.current = null;
                                }}
                                className="w-full h-[126px] rounded-xl border border-white/20 bg-black/45 touch-none cursor-crosshair"
                              />
                              <div className="flex items-center justify-between gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const cvs = drawCanvasRef.current;
                                    cvs?.getContext('2d')?.clearRect(0, 0, cvs.width, cvs.height);
                                  }}
                                  className="rounded-lg border border-white/15 bg-white/10 px-2.5 py-1 text-[11px] text-zinc-200 hover:bg-white/20 cursor-pointer"
                                >
                                  Limpiar
                                </button>
                                <div className="flex gap-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const cvs = drawCanvasRef.current;
                                      if (!cvs) return;
                                      setAttachedMediaUrl(cvs.toDataURL('image/png'));
                                      setDrawer('keys');
                                    }}
                                    className="inline-flex items-center gap-1 rounded-lg bg-sky-400 px-2.5 py-1 text-[11px] font-semibold text-zinc-950 cursor-pointer"
                                  >
                                    <PenTool className="w-3 h-3" />
                                    Enviar dibujo
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const cvs = drawCanvasRef.current;
                                      if (!cvs) return;
                                      const a = document.createElement('a');
                                      a.href = cvs.toDataURL('image/png');
                                      a.download = 'vitrokey-dibujo-neon.png';
                                      a.click();
                                    }}
                                    className="rounded-lg border border-white/20 bg-white/15 px-2.5 py-1 text-[11px] font-medium text-zinc-100 cursor-pointer"
                                  >
                                    Exportar PNG
                                  </button>
                                </div>
                              </div>
                            </div>
                          )}

                          {emojiTab === 'photos' && (
                            <div className="flex h-[168px] flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-white/25 bg-black/30 p-4 text-center">
                              <ImageIcon className="w-6 h-6 text-sky-300" />
                              <p className="text-xs text-zinc-200">
                                Elige una foto de tu celular o galería para adjuntarla al chat.
                              </p>
                              <label className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-50 px-3.5 py-2 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer">
                                <Upload className="w-3.5 h-3.5" />
                                Subir / elegir foto
                                <input
                                  type="file"
                                  accept="image/*"
                                  className="sr-only"
                                  onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    const reader = new FileReader();
                                    reader.onload = () => {
                                      if (typeof reader.result === 'string') {
                                        setAttachedMediaUrl(reader.result);
                                        setDrawer('keys');
                                      }
                                    };
                                    reader.readAsDataURL(file);
                                  }}
                                />
                              </label>
                            </div>
                          )}

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setDrawer('keys')}
                              className="h-9 rounded-xl border border-white/18 bg-white/14 px-4 text-xs font-semibold text-zinc-100 hover:bg-white/24 cursor-pointer"
                            >
                              ABC
                            </button>
                            <button
                              type="button"
                              onPointerDown={(e) => {
                                e.preventDefault();
                                startBackspaceRepeat(
                                  { id: 'EMOJI_DEL', label: 'Borrar', value: 'BACKSPACE', kind: 'backspace', gridX: 9, gridY: 3 },
                                  2
                                );
                              }}
                              onPointerUp={stopBackspaceRepeat}
                              onPointerLeave={stopBackspaceRepeat}
                              onPointerCancel={stopBackspaceRepeat}
                              aria-label="Borrar"
                              className="flex h-9 w-14 items-center justify-center rounded-xl border border-white/18 bg-white/14 text-zinc-100 hover:bg-white/24 cursor-pointer"
                            >
                              <Delete className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : drawer === 'clipboard' ? (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between gap-2 px-1">
                            <span
                              className={`text-xs font-medium truncate ${
                                activeWallpaper.isLight ? 'text-zinc-700' : 'text-zinc-200'
                              }`}
                            >
                              Portapapeles local (fija textos frecuentes)
                            </span>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  const clean = typedText.trim();
                                  if (!clean) return;
                                  setClipboardItems((prev) => [
                                    clean,
                                    ...prev.filter((i) => i !== clean),
                                  ]);
                                }}
                                className="inline-flex items-center gap-1 rounded-md bg-white/12 px-2 py-0.5 text-[11px] font-medium text-zinc-100 hover:bg-white/20 cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
                                Guardar
                              </button>
                              <button
                                type="button"
                                onClick={() => setDrawer('keys')}
                                className="text-xs font-semibold text-sky-400 cursor-pointer"
                              >
                                Teclas
                              </button>
                            </div>
                          </div>
                          <div className="max-h-[188px] overflow-y-auto space-y-1.5">
                            {[
                              ...pinnedClips,
                              ...clipboardItems.filter((c) => !pinnedClips.includes(c)),
                            ].map((clip, i) => {
                              const isPinned = pinnedClips.includes(clip);
                              return (
                                <div
                                  key={`${clip}-${i}`}
                                  style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                                  className={`flex items-center gap-1.5 rounded-xl border px-2.5 py-2 transition-colors ${
                                    isPinned
                                      ? 'border-sky-400/45 bg-sky-400/12'
                                      : 'border-white/16 bg-white/10'
                                  }`}
                                >
                                  <button
                                    type="button"
                                    onClick={() => {
                                      recordTypingPulse(`CLIP_${i}`, 5, 1.5, 1);
                                      insertAtCursor(
                                        typedText.length === 0 || typedText.endsWith(' ')
                                          ? clip
                                          : ` ${clip}`
                                      );
                                      setDrawer('keys');
                                    }}
                                    className="flex-1 text-left text-xs text-zinc-100 truncate cursor-pointer"
                                  >
                                    {clip}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      setPinnedClips((prev) =>
                                        prev.includes(clip)
                                          ? prev.filter((p) => p !== clip)
                                          : [clip, ...prev]
                                      )
                                    }
                                    aria-label={isPinned ? 'Desfijar' : 'Fijar'}
                                    className={`p-1 rounded-md cursor-pointer ${
                                      isPinned
                                        ? 'text-sky-300'
                                        : 'text-zinc-400 hover:text-zinc-100'
                                    }`}
                                  >
                                    <Pin className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setPinnedClips((prev) => prev.filter((p) => p !== clip));
                                      setClipboardItems((prev) => prev.filter((p) => p !== clip));
                                    }}
                                    aria-label="Eliminar recorte"
                                    className="p-1 rounded-md text-zinc-400 hover:text-rose-400 cursor-pointer"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      ) : (
                        /* FLOATING TRANSPARENT IRIDESCENT KEY MATRIX */
                        <div
                          onPointerMove={handleMatrixPointerMove}
                          onPointerUp={handleMatrixPointerUp}
                          onPointerCancel={handleMatrixPointerUp}
                          className={`select-none touch-none ${
                            config.levitateIdle && config.floatingMode ? 'animate-key-levitate' : ''
                          }`}
                          style={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: `${config.keyGap}px`,
                          }}
                        >
                          {keyRows.map((row, rowIndex) => {
                            const isCompactNumberRow =
                              !isSymbolMode && config.showNumberRow && rowIndex === 0;
                            const isSplitMode = config.keyboardForm === 'split';
                            const expandedRow: Array<KeyDef | { id: string; isSplitGap: true }> =
                              [];

                            if (isSplitMode) {
                              const spaceIndex = row.findIndex((k) => k.kind === 'space');
                              if (spaceIndex !== -1) {
                                row.forEach((k, idx) => {
                                  if (idx === spaceIndex) {
                                    const halfSpan = (k.colSpan ?? 3.8) / 2;
                                    expandedRow.push({
                                      ...k,
                                      id: `${k.id}-L`,
                                      colSpan: halfSpan,
                                      gridX: k.gridX - 1.5,
                                    });
                                    expandedRow.push({ id: `gap-${rowIndex}`, isSplitGap: true });
                                    expandedRow.push({
                                      ...k,
                                      id: `${k.id}-R`,
                                      colSpan: halfSpan,
                                      gridX: k.gridX + 1.5,
                                    });
                                  } else {
                                    expandedRow.push(k);
                                  }
                                });
                              } else {
                                const mid = Math.ceil(row.length / 2);
                                row.forEach((k, idx) => {
                                  if (idx === mid) {
                                    expandedRow.push({ id: `gap-${rowIndex}`, isSplitGap: true });
                                  }
                                  expandedRow.push(k);
                                });
                              }
                            } else {
                              row.forEach((k) => expandedRow.push(k));
                            }

                            const keyHeight = isCompactNumberRow
                              ? Math.max(28, Math.round(config.keyHeightPx * 0.78))
                              : config.keyHeightPx;
                            const keyFontSize = isCompactNumberRow
                              ? Math.max(11, Math.round(config.keyHeightPx * 0.28))
                              : Math.max(12, Math.round(config.keyHeightPx * 0.34));

                            return (
                              <div
                                key={rowIndex}
                                className="flex items-center"
                                style={{ gap: `${Math.max(2, config.keyGap - 1)}px` }}
                              >
                                {expandedRow.map((item) => {
                                  if ('isSplitGap' in item) {
                                    return (
                                      <div
                                        key={item.id}
                                        aria-hidden="true"
                                        className="w-4 sm:w-5 shrink-0"
                                      />
                                    );
                                  }

                                  const key = item;
                                  const isPressed = activeKeyId === key.id;
                                  const { energy, colorA, colorB } = getKeyVisual(key);
                                  const isSpecial = key.kind !== 'char';
                                  const isEnterKey = key.kind === 'enter';

                                  const baseAlpha = config.keyOpacity / 100;
                                  const colorFactor = config.colorIntensity / 100;
                                  const brightFactor = config.lightBrightness / 100;

                                  const tintAlpha = Math.min(
                                    0.65,
                                    (baseAlpha * 0.65 + energy * 0.36 + (isPressed ? 0.28 : 0)) *
                                      colorFactor
                                  );

                                  const isOpenLineShape =
                                    config.keyShape === 'l-line' ||
                                    config.keyShape === 'neon-line' ||
                                    config.keyShape === 'laser-edge';

                                  const gradAngle =
                                    config.gradientDirection === 'horizontal'
                                      ? '90deg'
                                      : config.gradientDirection === 'vertical'
                                      ? '180deg'
                                      : '140deg';
                                  const blendBoost =
                                    config.lightBlendMode === 'intense-neon'
                                      ? 1.25
                                      : config.lightBlendMode === 'soft-pastel'
                                      ? 0.72
                                      : 1;

                                  const keyFillGradient =
                                    config.keyShape === 'wireframe' || isOpenLineShape
                                      ? `rgba(255,255,255,${Math.min(
                                          0.14,
                                          baseAlpha * 0.28 + energy * 0.1
                                        )})`
                                      : config.keyShape === 'plasma-core' ||
                                        config.keyShape === 'neon-glass' ||
                                        config.gradientDirection === 'radial'
                                      ? `radial-gradient(circle at 50% 50%, ${hexToRgba(
                                          colorA,
                                          Math.min(
                                            config.keyShape === 'plasma-core' ? 0.62 : 0.45,
                                            (tintAlpha * 0.95 + 0.14) * blendBoost
                                          )
                                        )} 0%, rgba(255,255,255,${Math.min(
                                          0.14,
                                          baseAlpha * 0.22
                                        )}) 70%, ${hexToRgba(colorB, tintAlpha * 0.85)} 100%)`
                                      : config.keyShape === 'aurora-veil'
                                      ? `linear-gradient(${gradAngle}, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 0.85
                                        )} 0%, ${hexToRgba(
                                          activeColors[2],
                                          tintAlpha * 0.72
                                        )} 50%, ${hexToRgba(colorB, tintAlpha * 0.85)} 100%)`
                                      : config.keyShape === 'liquid-chrome'
                                      ? `linear-gradient(160deg, rgba(255,255,255,${Math.min(
                                          0.55,
                                          baseAlpha + 0.28
                                        )}) 0%, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 0.78
                                        )} 46%, rgba(255,255,255,0.22) 52%, ${hexToRgba(
                                          colorB,
                                          tintAlpha * 0.92
                                        )} 100%)`
                                      : config.keyShape === 'holo-grid'
                                      ? `repeating-linear-gradient(90deg, ${hexToRgba(
                                          colorA,
                                          0.16
                                        )} 0px, ${hexToRgba(
                                          colorA,
                                          0.16
                                        )} 1px, transparent 1px, transparent 7px), linear-gradient(${gradAngle}, ${hexToRgba(
                                          colorA,
                                          tintAlpha
                                        )}, ${hexToRgba(colorB, tintAlpha * 0.8)})`
                                      : config.keyShape === 'frosted-ice'
                                      ? `linear-gradient(${gradAngle}, rgba(255,255,255,${Math.min(
                                          0.42,
                                          baseAlpha + 0.22
                                        )}) 0%, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 0.65
                                        )} 55%, ${hexToRgba(colorB, tintAlpha * 0.75)} 100%)`
                                      : config.keyShape === 'pure-lumen'
                                      ? `linear-gradient(${gradAngle}, rgba(255,255,255,${Math.min(
                                          0.26,
                                          baseAlpha * 0.6 + 0.08 + energy * 0.14
                                        )}) 0%, rgba(255,255,255,0.03) 48%, ${hexToRgba(
                                          colorA,
                                          Math.min(0.28, tintAlpha * 0.52)
                                        )} 100%)`
                                      : config.keyShape === 'arcane-rune'
                                      ? `radial-gradient(circle at 50% 45%, ${hexToRgba(
                                          activeColors[1],
                                          Math.min(0.45, tintAlpha * 0.72 + energy * 0.22)
                                        )} 0%, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 0.45
                                        )} 56%, rgba(12,6,28,0.18) 100%)`
                                      : config.keyShape === 'nature-dew'
                                      ? `radial-gradient(circle at 32% 28%, rgba(255,255,255,${Math.min(
                                          0.38,
                                          baseAlpha + 0.2
                                        )}) 0%, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 0.68
                                        )} 52%, ${hexToRgba(colorB, tintAlpha * 0.55)} 100%)`
                                      : config.keyShape === 'cosmos-nebula'
                                      ? `linear-gradient(135deg, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 0.75
                                        )} 0%, rgba(12,10,36,0.22) 48%, ${hexToRgba(
                                          colorB,
                                          tintAlpha * 0.85
                                        )} 100%)`
                                      : config.keyShape === 'mirror'
                                      ? `linear-gradient(${gradAngle}, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 1.1
                                        )} 0%, rgba(255,255,255,${
                                          0.18 + config.specularHighlight / 350
                                        }) 48%, ${hexToRgba(colorB, tintAlpha)} 100%)`
                                      : `linear-gradient(${gradAngle}, ${hexToRgba(
                                          colorA,
                                          Math.min(0.75, tintAlpha * blendBoost)
                                        )} 0%, rgba(255,255,255,${
                                          activeWallpaper.isLight
                                            ? Math.min(0.65, baseAlpha + 0.16)
                                            : Math.min(0.32, baseAlpha * 0.45)
                                        }) 50%, ${hexToRgba(
                                          colorB,
                                          Math.min(0.7, tintAlpha * 0.9 * blendBoost)
                                        )} 100%)`;

                                  const glyphTextColor = activeWallpaper.isLight
                                    ? 'rgba(15, 23, 42, 0.95)'
                                    : 'rgba(255, 255, 255, 0.98)';

                                  const borderBrightAlpha = Math.min(
                                    1,
                                    0.32 +
                                      brightFactor * 0.42 +
                                      energy * 0.48 +
                                      (isPressed ? 0.35 : 0)
                                  );

                                  const isLatin =
                                    config.languageId === 'es' ||
                                    config.languageId === 'en';
                                  const displayLabel =
                                    key.kind === 'char' && !isSymbolMode && isLatin
                                      ? isShift
                                        ? key.label.toUpperCase()
                                        : key.label.toLowerCase()
                                      : key.label;

                                  const showPreviewBubble =
                                    pressedPreviewKey?.id === key.id && config.showKeyPopup;
                                  const showAccentBar = accentPopup?.keyId === key.id;
                                  const keySparks = sparksByKey[key.id];

                                  const floatingGlowRadius = Math.round(
                                    config.glowRadius *
                                      (0.45 + energy * 0.85 + (isPressed ? 0.6 : 0)) *
                                      brightFactor
                                  );
                                  const shadowGlowAlpha = Math.min(
                                    0.92,
                                    (0.18 + energy * 0.56 + (isPressed ? 0.35 : 0)) *
                                      colorFactor *
                                      brightFactor
                                  );

                                  const pressScale = config.pressDepth / 100;

                                  const floatingDropShadow = config.floatingMode
                                    ? `${
                                        config.keyShape === 'suspended'
                                          ? '0 14px 22px -6px'
                                          : '0 9px 18px -5px'
                                      } rgba(0, 0, 0, ${
                                        activeWallpaper.isLight ? 0.22 : 0.74
                                      })${
                                        config.fxGlowHalos
                                          ? `, 0 0 ${floatingGlowRadius}px ${hexToRgba(
                                              colorA,
                                              shadowGlowAlpha
                                            )}`
                                          : ''
                                      }, inset 0 1px 1px rgba(255,255,255,${
                                        config.fxSpecularGloss ? config.specularHighlight / 130 : 0
                                      })`
                                    : `${
                                        config.fxGlowHalos
                                          ? `0 0 ${floatingGlowRadius}px ${hexToRgba(
                                              colorA,
                                              shadowGlowAlpha * 0.85
                                            )}, `
                                          : ''
                                      }inset 0 1px 0 rgba(255,255,255,${
                                        config.fxSpecularGloss ? config.specularHighlight / 180 : 0
                                      })`;

                                  const arcOffsetPx =
                                    config.keyboardForm === 'arc'
                                      ? Math.round(Math.abs(key.gridX - 5) * 1.15)
                                      : 0;
                                  const prismClip =
                                    !isEnterKey && config.keyShape === 'prism-hex'
                                      ? 'polygon(14% 0%, 86% 0%, 100% 20%, 100% 80%, 86% 100%, 14% 100%, 0% 80%, 0% 20%)'
                                      : !isEnterKey && config.keyShape === 'cyber-chamfer'
                                      ? 'polygon(0% 18%, 16% 0%, 100% 0%, 100% 82%, 84% 100%, 0% 100%)'
                                      : undefined;

                                  return (
                                    <div
                                      key={key.id}
                                      className="relative flex"
                                      style={{
                                        flex: key.colSpan ?? 1,
                                        transform: arcOffsetPx
                                          ? `translateY(${arcOffsetPx}px)`
                                          : undefined,
                                      }}
                                    >
                                      {keySparks &&
                                        keySparks.map((sp) => (
                                          <span
                                            key={sp.id}
                                            aria-hidden="true"
                                            className="pointer-events-none absolute left-1/2 top-1/2 z-30 rounded-full animate-floating-spark"
                                            style={
                                              {
                                                width: `${sp.size}px`,
                                                height: `${sp.size}px`,
                                                backgroundColor: sp.color,
                                                boxShadow: `0 0 8px ${sp.color}`,
                                                '--spark-x': `${sp.dx}px`,
                                                '--spark-y': `${sp.dy}px`,
                                              } as React.CSSProperties
                                            }
                                          />
                                        ))}

                                      {showPreviewBubble && (
                                        <div
                                          className="pointer-events-none absolute -top-12 left-1/2 -translate-x-1/2 z-30 flex h-11 w-10 items-center justify-center rounded-xl border border-white/40 text-lg font-semibold"
                                          style={{
                                            background: `linear-gradient(145deg, ${hexToRgba(
                                              colorA,
                                              0.42
                                            )}, rgba(16,20,32,0.88))`,
                                            backdropFilter: 'blur(14px)',
                                            color: '#FAFAFA',
                                            boxShadow: `0 8px 24px ${hexToRgba(colorA, 0.7)}`,
                                          }}
                                        >
                                          {pressedPreviewKey.label}
                                        </div>
                                      )}

                                      {showAccentBar && accentPopup && (
                                        <div
                                          className="absolute -top-12 left-1/2 -translate-x-1/2 z-40 flex items-center gap-1 rounded-xl border border-white/30 p-1 shadow-2xl"
                                          style={{
                                            background: 'rgba(14,16,24,0.92)',
                                            backdropFilter: 'blur(14px)',
                                          }}
                                        >
                                          {accentPopup.options.map((acc) => (
                                            <button
                                              key={acc}
                                              type="button"
                                              onClick={() => handlePickAccent(acc, key, rowIndex)}
                                              className="flex h-9 w-8 items-center justify-center rounded-lg text-sm font-semibold text-zinc-50 hover:bg-sky-400 hover:text-zinc-950 transition-colors cursor-pointer"
                                            >
                                              {acc}
                                            </button>
                                          ))}
                                        </div>
                                      )}

                                      <button
                                        ref={(el) => {
                                          if (el) {
                                            keyElementsRef.current.set(key.id, { el, key, rowIndex });
                                          } else {
                                            keyElementsRef.current.delete(key.id);
                                          }
                                        }}
                                        data-key-id={key.id}
                                        type="button"
                                        onPointerDown={(e) =>
                                          handleKeyPointerDown(e, key, rowIndex)
                                        }
                                        onPointerMove={(e) => handleKeyPointerMove(e, key)}
                                        onPointerUp={(e) => handleKeyPointerUp(e, key, rowIndex)}
                                        onPointerCancel={() => {
                                          stopBackspaceRepeat();
                                          backspaceSwipeRef.current = null;
                                          clearLongPress();
                                          spaceDragStartXRef.current = null;
                                          setPressedPreviewKey(null);
                                        }}
                                        onPointerLeave={() => {
                                          if (!glideSessionRef.current?.moved) {
                                            stopBackspaceRepeat();
                                            clearLongPress();
                                            if (pressedPreviewKey?.id === key.id) {
                                              setPressedPreviewKey(null);
                                            }
                                          }
                                        }}
                                        aria-label={key.label}
                                        style={{
                                          height: `${keyHeight}px`,
                                          borderRadius: isEnterKey
                                            ? '9999px'
                                            : config.keyShape === 'pixel-neon'
                                            ? '3px'
                                            : computedBorderRadius,
                                          clipPath: prismClip,
                                          backdropFilter: `blur(${config.glassBlur}px)`,
                                          WebkitBackdropFilter: `blur(${config.glassBlur}px)`,
                                          background: isEnterKey
                                            ? iridescentGradient
                                            : keyFillGradient,
                                          transform:
                                            isPressed && config.fxTapPop
                                              ? `translateY(3px) scale(${pressScale})`
                                              : 'translateY(0px) scale(1)',
                                          transitionDuration: `${config.reboundMs}ms`,
                                          boxShadow: isEnterKey
                                            ? `0 8px 20px -4px rgba(0,0,0,0.65)${
                                                config.fxGlowHalos
                                                  ? `, 0 0 ${Math.round(
                                                      12 + brightFactor * 14
                                                    )}px ${activeGlowColor}`
                                                  : ''
                                              }`
                                            : floatingDropShadow,
                                          color: isEnterKey ? '#09090B' : glyphTextColor,
                                          textShadow:
                                            !isEnterKey &&
                                            !activeWallpaper.isLight &&
                                            config.fxGlowHalos
                                              ? `0 0 10px ${hexToRgba(
                                                  colorA,
                                                  0.35 + energy * 0.55
                                                )}`
                                              : undefined,
                                        }}
                                        className="relative flex w-full items-center justify-center overflow-hidden font-medium transition-transform ease-out cursor-pointer focus-visible:outline-2 focus-visible:outline-sky-400"
                                      >
                                        {/* Full perimeter iridescent rim (omitted for open-line styles l-line / neon-line) */}
                                        {!isEnterKey && !isOpenLineShape && (
                                          <span
                                            aria-hidden="true"
                                            className={`pointer-events-none absolute inset-0 ${
                                              config.fxIridescentMotion ? 'animate-tornasol' : ''
                                            }`}
                                            style={
                                              {
                                                borderRadius: computedBorderRadius,
                                                clipPath: prismClip,
                                                padding: `${config.borderThickness}px`,
                                                backgroundImage: `linear-gradient(135deg, ${colorA}, ${colorB}, ${activeColors[2]})`,
                                                opacity: borderBrightAlpha,
                                                WebkitMask:
                                                  'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
                                                WebkitMaskComposite: 'xor',
                                                maskComposite: 'exclude',
                                                '--tornasol-duration': `${Math.max(
                                                  2,
                                                  12 - config.iridescentSpeed
                                                )}s`,
                                              } as React.CSSProperties
                                            }
                                          />
                                        )}

                                        {/* L-Line open glowing corner brackets ("Línea en L") */}
                                        {!isEnterKey && config.keyShape === 'l-line' && (
                                          <>
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute top-0 left-0 h-[44%] w-[44%]"
                                              style={{
                                                borderTop: `${Math.max(
                                                  1.6,
                                                  config.borderThickness
                                                )}px solid ${colorA}`,
                                                borderLeft: `${Math.max(
                                                  1.6,
                                                  config.borderThickness
                                                )}px solid ${colorA}`,
                                                borderTopLeftRadius: computedBorderRadius,
                                                boxShadow: `0 0 10px ${hexToRgba(colorA, 0.7)}`,
                                                opacity: borderBrightAlpha,
                                              }}
                                            />
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute bottom-0 right-0 h-[44%] w-[44%]"
                                              style={{
                                                borderBottom: `${Math.max(
                                                  1.6,
                                                  config.borderThickness
                                                )}px solid ${colorB}`,
                                                borderRight: `${Math.max(
                                                  1.6,
                                                  config.borderThickness
                                                )}px solid ${colorB}`,
                                                borderBottomRightRadius: computedBorderRadius,
                                                boxShadow: `0 0 10px ${hexToRgba(colorB, 0.7)}`,
                                                opacity: borderBrightAlpha,
                                              }}
                                            />
                                          </>
                                        )}

                                        {/* Neon-Line & Laser-Edge top & bottom laser filaments */}
                                        {!isEnterKey &&
                                          (config.keyShape === 'neon-line' ||
                                            config.keyShape === 'laser-edge') && (
                                            <>
                                              <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute top-0 inset-x-1"
                                                style={{
                                                  height: `${Math.max(
                                                    config.keyShape === 'laser-edge' ? 2.4 : 1.6,
                                                    config.borderThickness
                                                  )}px`,
                                                  backgroundImage: `linear-gradient(90deg, transparent, ${colorA}, ${colorB}, transparent)`,
                                                  boxShadow: `0 0 12px ${hexToRgba(colorA, 0.9)}`,
                                                  opacity: borderBrightAlpha,
                                                }}
                                              />
                                              <span
                                                aria-hidden="true"
                                                className="pointer-events-none absolute bottom-0 inset-x-1"
                                                style={{
                                                  height: `${Math.max(
                                                    config.keyShape === 'laser-edge' ? 2.4 : 1.6,
                                                    config.borderThickness
                                                  )}px`,
                                                  backgroundImage: `linear-gradient(90deg, transparent, ${colorB}, ${colorA}, transparent)`,
                                                  boxShadow: `0 0 12px ${hexToRgba(colorB, 0.9)}`,
                                                  opacity: borderBrightAlpha,
                                                }}
                                              />
                                            </>
                                          )}

                                        {/* Double inner ring for neon-ring, neon-glass & pixel-neon shapes */}
                                        {!isEnterKey &&
                                          (config.keyShape === 'neon-ring' ||
                                            config.keyShape === 'neon-glass' ||
                                            config.keyShape === 'pixel-neon') && (
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute inset-[3.5px] border"
                                              style={{
                                                borderRadius:
                                                  config.keyShape === 'pixel-neon'
                                                    ? '2px'
                                                    : `calc(${computedBorderRadius} - 3px)`,
                                                borderColor:
                                                  config.keyShape === 'neon-glass' ? colorA : colorB,
                                                opacity: config.keyShape === 'neon-glass' ? 0.75 : 0.62,
                                                boxShadow:
                                                  config.keyShape === 'neon-glass' ||
                                                  config.keyShape === 'pixel-neon'
                                                    ? `inset 0 0 10px ${hexToRgba(colorA, 0.5)}`
                                                    : undefined,
                                              }}
                                            />
                                          )}

                                        {/* Specular Glass Highlight */}
                                        {!isEnterKey &&
                                          config.fxSpecularGloss &&
                                          config.specularHighlight > 5 && (
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute inset-x-1 top-0.5 h-[36%] rounded-t-lg"
                                              style={{
                                                opacity: config.specularHighlight / 150,
                                                background:
                                                  config.keyShape === 'faceted' ||
                                                  config.keyShape === 'cut-crystal' ||
                                                  config.keyShape === 'prism-hex'
                                                    ? 'linear-gradient(135deg, rgba(255,255,255,0.65) 0%, transparent 55%)'
                                                    : 'linear-gradient(180deg, rgba(255,255,255,0.6) 0%, transparent 100%)',
                                              }}
                                            />
                                          )}

                                        {key.hint &&
                                          !isSymbolMode &&
                                          config.showNumberHints &&
                                          (!config.showNumberRow || key.id === 'DOT') && (
                                            <span className="pointer-events-none absolute top-0.5 right-1 text-[8px] opacity-55 font-mono">
                                              {key.hint}
                                            </span>
                                          )}

                                        {isPressed && config.fxTapPop && (
                                          <span
                                            key={`${key.id}-${pulseSeq}`}
                                            aria-hidden="true"
                                            className="pointer-events-none absolute h-8 w-8 rounded-full border-2 animate-haptic-ring"
                                            style={{ borderColor: colorA }}
                                          />
                                        )}

                                        <span className="relative z-10 flex items-center justify-center">
                                          {key.kind === 'shift' ? (
                                            <ArrowUp
                                              className={`w-4 h-4 ${
                                                isShift ? 'text-sky-300' : ''
                                              }`}
                                            />
                                          ) : key.kind === 'backspace' ? (
                                            <Delete className="w-4 h-4" />
                                          ) : key.kind === 'emoji' ? (
                                            <Smile className="w-4 h-4" />
                                          ) : key.kind === 'globe' ? (
                                            <Globe className="w-4 h-4" />
                                          ) : key.kind === 'enter' ? (
                                            <CornerDownLeft className="w-4 h-4 stroke-[2.25]" />
                                          ) : key.kind === 'space' ? (
                                            <span className="inline-flex items-center gap-1.5 text-[11px] tracking-wide opacity-90">
                                              <Space className="w-3.5 h-3.5" />
                                              {isSplitMode ? 'Esp' : key.label}
                                            </span>
                                          ) : (
                                            <span
                                              style={{
                                                fontSize: isSpecial
                                                  ? `${Math.max(10, keyFontSize - 3)}px`
                                                  : `${keyFontSize}px`,
                                              }}
                                              className={isSpecial ? 'font-semibold' : undefined}
                                            >
                                              {displayLabel}
                                            </span>
                                          )}
                                        </span>
                                      </button>
                                    </div>
                                  );
                                })}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {config.oneHandedMode === 'left' && (
                      <div className="flex flex-col items-center justify-center gap-2 px-1.5 w-[15%]">
                        <button
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, oneHandedMode: 'off' }))
                          }
                          aria-label="Expandir teclado completo"
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-zinc-100 hover:bg-white/22 backdrop-blur-md border border-white/15 cursor-pointer"
                        >
                          <Maximize2 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, oneHandedMode: 'right' }))
                          }
                          aria-label="Mover teclado a la derecha"
                          className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/12 text-zinc-100 hover:bg-white/22 backdrop-blur-md border border-white/15 cursor-pointer"
                        >
                          <ArrowLeftRight className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Haptic Oscilloscope Readout */}
            <div className="w-full max-w-[412px] rounded-2xl border border-white/8 bg-[#111115] p-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-medium text-zinc-200">
                  Osciloscopio háptico · {activeHaptic.name}
                </span>
                <span className="font-mono tabular-nums text-zinc-400">
                  {activeHaptic.freqHz} Hz · {activeHaptic.durationMs} ms · {config.hapticIntensity}%
                </span>
              </div>

              <div className="mt-3 h-14 w-full overflow-hidden rounded-lg bg-[#09090B] border border-white/6 px-2 flex items-center">
                <svg viewBox="0 0 320 48" className="w-full h-11">
                  <line
                    x1="0"
                    y1="24"
                    x2="320"
                    y2="24"
                    stroke="rgba(255,255,255,0.08)"
                    strokeWidth="1"
                  />
                  <polyline
                    fill="none"
                    stroke={activeColors[0]}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={activeHaptic.waveform
                      .map((amp, idx) => {
                        const x = 16 + (idx / (activeHaptic.waveform.length - 1)) * 288;
                        const scaled = amp * (config.hapticIntensity / 100);
                        const y = 24 - scaled * 18;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                </svg>
              </div>
            </div>
          </div>

          {/* RIGHT COLUMN: Tabbed Master Customizer (hundreds of options cleanly organized) */}
          <div className="lg:col-span-7 space-y-6">
            {/* Category Tabs */}
            <div
              className="flex flex-wrap items-center gap-1.5 rounded-xl bg-[#111115] p-1.5 border border-white/10"
              role="tablist"
              aria-label="Categorías de personalización"
            >
              {(
                [
                  { id: 'design', label: 'Diseño y Forma' },
                  { id: 'lights', label: 'Color y FX' },
                  { id: 'transparency', label: 'Transparencia' },
                  { id: 'motion', label: 'Movimiento y Háptica' },
                  { id: 'languages', label: 'Idiomas y Guardado' },
                ] as Array<{ id: StudioTab; label: string }>
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={studioTab === tab.id}
                  onClick={() => setStudioTab(tab.id)}
                  className={`rounded-lg px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                    studioTab === tab.id
                      ? 'bg-zinc-50 text-zinc-950 font-semibold'
                      : 'text-zinc-400 hover:text-zinc-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* TAB 1: DESIGN & SHAPE (4 base sketches + 12 key shapes + Google layout toggles) */}
            {studioTab === 'design' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-zinc-100">
                      Bocetos base
                    </h3>
                    <button
                      type="button"
                      onClick={() => onApplyPreset(activeSketch)}
                      className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-100 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Restablecer
                    </button>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {SKETCH_PRESETS.map((preset) => (
                      <button
                        key={preset.id}
                        type="button"
                        onClick={() => onApplyPreset(preset)}
                        className={`rounded-xl px-3 py-2.5 text-xs font-medium text-left transition-all cursor-pointer border ${
                          config.sketchId === preset.id
                            ? 'bg-zinc-50 text-zinc-950 border-zinc-50'
                            : 'bg-[#111115] text-zinc-300 border-white/10 hover:border-white/20'
                        }`}
                      >
                        <span className="block font-semibold truncate">{preset.name}</span>
                        <span
                          className={`block text-[11px] truncate ${
                            config.sketchId === preset.id ? 'text-zinc-600' : 'text-zinc-500'
                          }`}
                        >
                          {preset.specs.transparency} claro
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-zinc-100">
                    5 Formas y 5 Tamaños de teclado
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {KEYBOARD_FORMS.map((form) => {
                      const isActive = config.keyboardForm === form.id;
                      return (
                        <button
                          key={form.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, keyboardForm: form.id }))
                          }
                          className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <span className="block text-xs font-semibold text-zinc-100">
                            {form.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-zinc-400">
                            {form.note}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-zinc-400 mr-1">Tamaño rápido:</span>
                    {KEYBOARD_SIZES.map((sz) => (
                      <button
                        key={sz.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({
                            ...c,
                            keyboardSize: sz.id,
                            keyHeightPx: sz.keyHeightPx,
                            keyboardWidthPct: sz.widthPct,
                          }))
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          config.keyboardSize === sz.id
                            ? 'bg-zinc-50 text-zinc-950 font-semibold'
                            : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                        }`}
                      >
                        {sz.name} ({sz.shortLabel})
                      </button>
                    ))}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <label className="block space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Altura exacta de teclas</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.keyHeightPx} px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={32}
                        max={56}
                        value={config.keyHeightPx}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            keyHeightPx: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>

                    <label className="block space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Ancho del teclado</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.keyboardWidthPct}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={76}
                        max={100}
                        value={config.keyboardWidthPct}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            keyboardWidthPct: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>
                    <label className="block space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Posición vertical (Lugar)</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.keyboardBottomOffsetPx} px
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={72}
                        value={config.keyboardBottomOffsetPx}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            keyboardBottomOffsetPx: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>

                    <div className="space-y-1.5">
                      <span className="block text-xs text-zinc-300">Alineación horizontal (Lugar)</span>
                      <div className="flex items-center gap-1.5">
                        {(
                          [
                            { id: 'left', label: 'Izquierda' },
                            { id: 'center', label: 'Centro' },
                            { id: 'right', label: 'Derecha' },
                          ] as const
                        ).map((al) => (
                          <button
                            key={al.id}
                            type="button"
                            onClick={() =>
                              onChangeConfig((c) => ({ ...c, keyboardAlign: al.id }))
                            }
                            className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                              config.keyboardAlign === al.id
                                ? 'bg-zinc-50 text-zinc-950 font-semibold'
                                : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                            }`}
                          >
                            {al.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-zinc-100">
                    28 Diseños y geometrías de tecla (Magia, Naturaleza, Cosmos y Luz Pura)
                  </h3>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {KEY_SHAPES.map((shape) => {
                      const isActive = config.keyShape === shape.id;
                      return (
                        <button
                          key={shape.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({
                              ...c,
                              keyShape: shape.id,
                              cornerRadius: shape.defaultRadius,
                            }))
                          }
                          className={`rounded-xl border p-2.5 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <span className="block text-xs font-semibold text-zinc-100">
                            {shape.name}
                          </span>
                          <span className="mt-0.5 block text-[11px] text-zinc-400">
                            {shape.note}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-zinc-100">
                    Ergonomía tipo Google (Gboard) y ocultamiento
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({
                          ...c,
                          blendWithBackground: !c.blendWithBackground,
                        }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        config.blendWithBackground
                          ? 'border-emerald-400/70 bg-emerald-400/15 text-emerald-200'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Fundir con el fondo (WhatsApp/Apps)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, floatingMode: !c.floatingMode }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors cursor-pointer ${
                        config.floatingMode
                          ? 'border-sky-400/70 bg-sky-400/15 text-sky-200'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      Teclas flotantes sin panel
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, showTopStrip: !c.showTopStrip }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.showTopStrip
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Barra superior y herramientas
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, showNumberRow: !c.showNumberRow }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.showNumberRow
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      {config.showNumberRow ? 'Fila de números (visible)' : 'Fila de números (oculta)'}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, showSuggestions: !c.showSuggestions }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.showSuggestions
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Sugerencias predictivas
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, showKeyPopup: !c.showKeyPopup }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.showKeyPopup
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Burbuja emergente
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, autoCapitalize: !c.autoCapitalize }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.autoCapitalize
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Auto-mayúscula
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({
                          ...c,
                          doubleSpacePeriod: !c.doubleSpacePeriod,
                        }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.doubleSpacePeriod
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Doble espacio = punto
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({ ...c, glideTyping: !c.glideTyping }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.glideTyping
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Deslizar para escribir (Glide)
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({
                          ...c,
                          swipeDeleteWords: !c.swipeDeleteWords,
                        }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.swipeDeleteWords
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Deslizar ⌫ borra palabras
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onChangeConfig((c) => ({
                          ...c,
                          showNumberHints: !c.showNumberHints,
                        }))
                      }
                      className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        config.showNumberHints
                          ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                          : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                      }`}
                    >
                      Pistas 1-0 al mantener Q-P
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <span className="text-xs text-zinc-400 mr-1">Modo a una mano:</span>
                    {(
                      [
                        { id: 'off', label: 'Completo' },
                        { id: 'left', label: 'Izquierda' },
                        { id: 'right', label: 'Derecha' },
                      ] as Array<{ id: OneHandedMode; label: string }>
                    ).map((mode) => (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({ ...c, oneHandedMode: mode.id }))
                        }
                        className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          config.oneHandedMode === mode.id
                            ? 'bg-zinc-50 text-zinc-950'
                            : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                        }`}
                      >
                        {mode.label}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: COLOR, LIGHTS & 12 FX */}
            {studioTab === 'lights' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-zinc-100">
                      28 Paletas neón tornasol, magia, cosmos y color libre
                    </h3>
                    <label className="inline-flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={config.useCustomColor}
                        onChange={(e) =>
                          onChangeConfig((c) => ({ ...c, useCustomColor: e.target.checked }))
                        }
                        className="accent-sky-400"
                      />
                      Color principal libre
                      <input
                        type="color"
                        value={config.customAccentHex}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            useCustomColor: true,
                            customAccentHex: e.target.value,
                          }))
                        }
                        className="h-6 w-8 rounded border border-white/20 bg-transparent cursor-pointer"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {IRIDESCENT_PALETTES.map((pal) => {
                      const isActive = config.paletteId === pal.id && !config.useCustomColor;
                      return (
                        <button
                          key={pal.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({
                              ...c,
                              paletteId: pal.id,
                              useCustomColor: false,
                            }))
                          }
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <span
                            className="h-5 w-5 rounded-md shrink-0"
                            style={{
                              background: `linear-gradient(135deg, ${pal.colors.join(', ')})`,
                            }}
                          />
                          <span className="text-xs font-medium text-zinc-100 truncate">
                            {pal.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Intensidad de color</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.colorIntensity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={config.colorIntensity}
                      onChange={(e) =>
                        onChangeConfig((c) => ({
                          ...c,
                          colorIntensity: Number(e.target.value),
                        }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Brillo de luz</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.lightBrightness}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={15}
                      max={100}
                      value={config.lightBrightness}
                      onChange={(e) =>
                        onChangeConfig((c) => ({
                          ...c,
                          lightBrightness: Number(e.target.value),
                        }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Radio del halo de luz</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.glowRadius} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={32}
                      value={config.glowRadius}
                      onChange={(e) =>
                        onChangeConfig((c) => ({ ...c, glowRadius: Number(e.target.value) }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Chispas por tecla</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.sparkCount}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={10}
                      value={config.sparkCount}
                      onChange={(e) =>
                        onChangeConfig((c) => ({ ...c, sparkCount: Number(e.target.value) }))
                      }
                      className="studio-slider"
                    />
                  </label>
                </div>

                <div className="border-t border-white/8 pt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-zinc-300">
                      Modo de iluminación
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'normal', label: 'Normal' },
                          { id: 'intense-neon', label: 'Neón Intenso' },
                          { id: 'soft-pastel', label: 'Pastel Suave' },
                          { id: 'disco-rgb', label: 'Disco RGB' },
                        ] as Array<{ id: LightBlendMode; label: string }>
                      ).map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, lightBlendMode: m.id }))
                          }
                          className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            config.lightBlendMode === m.id
                              ? 'bg-zinc-50 text-zinc-950 font-semibold'
                              : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                          }`}
                        >
                          {m.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <span className="block text-xs font-medium text-zinc-300">
                      Dirección del degradado
                    </span>
                    <div className="grid grid-cols-2 gap-1.5">
                      {(
                        [
                          { id: 'diagonal', label: 'Diagonal' },
                          { id: 'horizontal', label: 'Horizontal' },
                          { id: 'vertical', label: 'Vertical' },
                          { id: 'radial', label: 'Radial' },
                        ] as Array<{ id: GradientDirection; label: string }>
                      ).map((d) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, gradientDirection: d.id }))
                          }
                          className={`rounded-lg px-2.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                            config.gradientDirection === d.id
                              ? 'bg-zinc-50 text-zinc-950 font-semibold'
                              : 'bg-zinc-900 text-zinc-300 border border-white/10 hover:bg-zinc-800'
                          }`}
                        >
                          {d.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold text-zinc-100">
                        Interruptores independientes
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Activa, apaga o combina ondas, luces en movimiento, halos y chispas por separado.
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {(
                      [
                        {
                          key: 'fxAmbientLight',
                          label: 'Luces ambientales en movimiento',
                          active: config.fxAmbientLight,
                          toggle: () =>
                            onChangeConfig((c) => ({ ...c, fxAmbientLight: !c.fxAmbientLight })),
                        },
                        {
                          key: 'ripple',
                          label: 'Ondas expansivas al tocar',
                          active: activeEffects.includes('ripple'),
                          toggle: () =>
                            onChangeConfig((c) => {
                              const curr = c.activeEffects ?? [c.effectId];
                              const next = curr.includes('ripple')
                                ? curr.filter((x) => x !== 'ripple')
                                : [...curr, 'ripple' as const];
                              return {
                                ...c,
                                activeEffects: next,
                                effectId: next[0] ?? c.effectId,
                              };
                            }),
                        },
                        {
                          key: 'trail',
                          label: 'Rastro estelar de teclas',
                          active: activeEffects.includes('trail'),
                          toggle: () =>
                            onChangeConfig((c) => {
                              const curr = c.activeEffects ?? [c.effectId];
                              const next = curr.includes('trail')
                                ? curr.filter((x) => x !== 'trail')
                                : [...curr, 'trail' as const];
                              return {
                                ...c,
                                activeEffects: next,
                                effectId: next[0] ?? c.effectId,
                              };
                            }),
                        },
                        {
                          key: 'fxTapBloom',
                          label: 'Destello bajo cada tecla',
                          active: config.fxTapBloom,
                          toggle: () =>
                            onChangeConfig((c) => ({ ...c, fxTapBloom: !c.fxTapBloom })),
                        },
                        {
                          key: 'fxKeySparks',
                          label: 'Chispas y partículas',
                          active: config.fxKeySparks,
                          toggle: () =>
                            onChangeConfig((c) => ({ ...c, fxKeySparks: !c.fxKeySparks })),
                        },
                        {
                          key: 'fxGlowHalos',
                          label: 'Halos neón exteriores',
                          active: config.fxGlowHalos,
                          toggle: () =>
                            onChangeConfig((c) => ({ ...c, fxGlowHalos: !c.fxGlowHalos })),
                        },
                        {
                          key: 'fxIridescentMotion',
                          label: 'Rotación tornasol en bordes',
                          active: config.fxIridescentMotion,
                          toggle: () =>
                            onChangeConfig((c) => ({
                              ...c,
                              fxIridescentMotion: !c.fxIridescentMotion,
                            })),
                        },
                        {
                          key: 'fxSpecularGloss',
                          label: 'Brillo especular de cristal',
                          active: config.fxSpecularGloss,
                          toggle: () =>
                            onChangeConfig((c) => ({
                              ...c,
                              fxSpecularGloss: !c.fxSpecularGloss,
                            })),
                        },
                        {
                          key: 'fxTapPop',
                          label: 'Rebote y aro táctil',
                          active: config.fxTapPop,
                          toggle: () =>
                            onChangeConfig((c) => ({ ...c, fxTapPop: !c.fxTapPop })),
                        },
                      ] as const
                    ).map((sw) => (
                      <button
                        key={sw.key}
                        type="button"
                        role="switch"
                        aria-checked={sw.active}
                        onClick={sw.toggle}
                        className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                          sw.active
                            ? 'border-sky-400/70 bg-zinc-900'
                            : 'border-white/8 bg-[#111115] hover:border-white/20'
                        }`}
                      >
                        <span className="text-xs font-medium text-zinc-100">{sw.label}</span>
                        <span
                          className={`shrink-0 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
                            sw.active
                              ? 'bg-sky-400 text-zinc-950'
                              : 'bg-zinc-800 text-zinc-400'
                          }`}
                        >
                          {sw.active ? 'Activo' : 'Apagado'}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-display text-base font-semibold text-zinc-100">
                        24 Efectos y texturas de luz combinables ({activeEffects.length} activos)
                      </h3>
                      <p className="text-xs text-zinc-400">
                        Toca cualquier efecto para encenderlo o apagarlo encima de los demás.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({
                            ...c,
                            activeEffects: ['ripple'],
                            effectId: 'ripple',
                          }))
                        }
                        className="rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-white/30 cursor-pointer"
                      >
                        Solo ondas
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({
                            ...c,
                            activeEffects: ['kaleidoscope', 'ripple', 'trail'],
                            effectId: 'kaleidoscope',
                            fxAmbientLight: true,
                          }))
                        }
                        className="rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-200 hover:border-white/30 cursor-pointer"
                      >
                        Combinar brillo + ondas
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({
                            ...c,
                            activeEffects: [],
                            fxAmbientLight: false,
                            fxKeySparks: false,
                            fxTapBloom: false,
                          }))
                        }
                        className="rounded-lg border border-white/12 bg-zinc-900 px-2.5 py-1.5 text-[11px] font-medium text-zinc-300 hover:border-rose-400/50 hover:text-rose-300 cursor-pointer"
                      >
                        Apagar todos los FX
                      </button>
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                    {DYNAMIC_EFFECTS.map((eff) => {
                      const isActive = activeEffects.includes(eff.id);
                      return (
                        <button
                          key={eff.id}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() =>
                            onChangeConfig((c) => {
                              const curr = c.activeEffects ?? [c.effectId];
                              const next = curr.includes(eff.id)
                                ? curr.filter((id) => id !== eff.id)
                                : [...curr, eff.id];
                              return {
                                ...c,
                                activeEffects: next,
                                effectId: next[0] ?? eff.id,
                              };
                            })
                          }
                          className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-zinc-100">
                              {eff.name}
                            </span>
                            <span
                              className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                                isActive
                                  ? 'bg-sky-400 text-zinc-950'
                                  : 'bg-zinc-800 text-zinc-400'
                              }`}
                            >
                              {isActive ? 'Activo' : 'Apagado'}
                            </span>
                          </div>
                          <span className="mt-1 block text-[11px] leading-snug text-zinc-400">
                            {eff.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: TRANSPARENCY & OPTICAL MATERIAL */}
            {studioTab === 'transparency' && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h3 className="font-display text-base font-semibold text-zinc-100">
                    Ajustes finos de transparencia, vidrio y geometría
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Controla cuánta imagen del fondo atraviesa las teclas y el grosor de sus
                    aristas luminosas.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Opacidad de tecla</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.keyOpacity}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={65}
                      value={config.keyOpacity}
                      onChange={(e) =>
                        onChangeConfig((c) => ({ ...c, keyOpacity: Number(e.target.value) }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Desenfoque esmerilado (blur)</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.glassBlur} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={28}
                      value={config.glassBlur}
                      onChange={(e) =>
                        onChangeConfig((c) => ({ ...c, glassBlur: Number(e.target.value) }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Grosor de borde luminoso</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.borderThickness.toFixed(1)} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0.5}
                      max={3}
                      step={0.1}
                      value={config.borderThickness}
                      onChange={(e) =>
                        onChangeConfig((c) => ({
                          ...c,
                          borderThickness: Number(e.target.value),
                        }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Reflejo especular de cristal</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.specularHighlight}%
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={config.specularHighlight}
                      onChange={(e) =>
                        onChangeConfig((c) => ({
                          ...c,
                          specularHighlight: Number(e.target.value),
                        }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Redondez de esquinas</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.cornerRadius} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={20}
                      value={config.cornerRadius}
                      onChange={(e) =>
                        onChangeConfig((c) => ({
                          ...c,
                          cornerRadius: Number(e.target.value),
                        }))
                      }
                      className="studio-slider"
                    />
                  </label>

                  <label className="block space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-zinc-300">Separación entre teclas flotantes</span>
                      <span className="font-mono tabular-nums text-zinc-400">
                        {config.keyGap} px
                      </span>
                    </div>
                    <input
                      type="range"
                      min={2}
                      max={9}
                      value={config.keyGap}
                      onChange={(e) =>
                        onChangeConfig((c) => ({ ...c, keyGap: Number(e.target.value) }))
                      }
                      className="studio-slider"
                    />
                  </label>
                </div>
              </div>
            )}

            {/* TAB 4: MOTION & TACTILE HAPTICS */}
            {studioTab === 'motion' && (
              <div className="space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-zinc-100">
                      Movimiento de luz y física de pulsación
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({ ...c, ultraFastGpu: !c.ultraFastGpu }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          config.ultraFastGpu
                            ? 'border-sky-400/70 bg-sky-400/15 text-sky-200'
                            : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        <Zap className="w-3.5 h-3.5" />
                        Motor GPU Ultra-Fluido {config.ultraFastGpu ? 'activo' : 'apagado'}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({ ...c, levitateIdle: !c.levitateIdle }))
                        }
                        className={`rounded-xl border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          config.levitateIdle
                            ? 'border-sky-400/70 bg-sky-400/15 text-sky-200'
                            : 'border-white/10 bg-[#111115] text-zinc-400 hover:text-zinc-200'
                        }`}
                      >
                        Levitación suave continua {config.levitateIdle ? 'activa' : 'apagada'}
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Velocidad FX</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.iridescentSpeed}x
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={12}
                        value={config.iridescentSpeed}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            iridescentSpeed: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>

                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Profundidad al tocar</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.pressDepth}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={84}
                        max={98}
                        value={config.pressDepth}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            pressDepth: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>

                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Rebote</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.reboundMs} ms
                        </span>
                      </div>
                      <input
                        type="range"
                        min={60}
                        max={240}
                        step={10}
                        value={config.reboundMs}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            reboundMs: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <h3 className="font-display text-base font-semibold text-zinc-100">
                      Perfiles de respuesta háptica táctil
                    </h3>
                    <button
                      type="button"
                      onClick={handleTestHapticPulse}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-zinc-900 px-3 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-800 cursor-pointer"
                    >
                      <Vibrate className="w-3.5 h-3.5 text-sky-400" />
                      Probar pulso háptico
                    </button>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    {HAPTIC_PROFILES.map((hap) => {
                      const isActive = config.hapticId === hap.id;
                      return (
                        <button
                          key={hap.id}
                          type="button"
                          onClick={() => onChangeConfig((c) => ({ ...c, hapticId: hap.id }))}
                          className={`rounded-xl border p-3 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold text-zinc-100">
                              {hap.name}
                            </span>
                            <span className="font-mono text-[11px] tabular-nums text-zinc-400">
                              {hap.freqHz} Hz
                            </span>
                          </div>
                          <span className="mt-1 block text-[11px] leading-snug text-zinc-400">
                            {hap.description}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center pt-1">
                    <label className="block space-y-2">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-zinc-300">Fuerza de vibración</span>
                        <span className="font-mono tabular-nums text-zinc-400">
                          {config.hapticIntensity}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={config.hapticIntensity}
                        onChange={(e) =>
                          onChangeConfig((c) => ({
                            ...c,
                            hapticIntensity: Number(e.target.value),
                          }))
                        }
                        className="studio-slider"
                      />
                    </label>

                    <div className="flex items-center gap-2 sm:justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({
                            ...c,
                            vibrationEnabled: !c.vibrationEnabled,
                          }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          config.vibrationEnabled
                            ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                            : 'border-white/10 bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        <Vibrate className="w-3.5 h-3.5" />
                        Vibración {config.vibrationEnabled ? 'activa' : 'apagada'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          onChangeConfig((c) => ({ ...c, soundEnabled: !c.soundEnabled }))
                        }
                        className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                          config.soundEnabled
                            ? 'border-sky-400/60 bg-sky-400/10 text-sky-300'
                            : 'border-white/10 bg-zinc-900 text-zinc-400'
                        }`}
                      >
                        {config.soundEnabled ? (
                          <Volume2 className="w-3.5 h-3.5" />
                        ) : (
                          <VolumeX className="w-3.5 h-3.5" />
                        )}
                        Audio táctil
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 5: MULTILINGUAL PACK & LOCAL SAVED THEMES */}
            {studioTab === 'languages' && (
              <div className="space-y-6">
                <div className="space-y-3">
                  <h3 className="font-display text-base font-semibold text-zinc-100">
                    7 Idiomas activos al instante (sin internet)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {SUPPORTED_LANGUAGES.map((lang) => {
                      const isActive = config.languageId === lang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => {
                            onChangeConfig((c) => ({ ...c, languageId: lang.id }));
                            setDrawer('keys');
                            setIsSymbolMode(false);
                          }}
                          className={`flex items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                            isActive
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <div>
                            <span className="block text-xs font-semibold text-zinc-100">
                              {lang.nativeLabel}
                            </span>
                            <span className="block text-[11px] text-zinc-400">{lang.name}</span>
                          </div>
                          <span className="font-mono text-xs text-zinc-400">
                            {lang.shortLabel}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/8 pt-4 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <h4 className="font-display text-sm font-semibold text-zinc-100">
                      Dialectos de Coreano integrados offline (Seúl · Busan · Jeju)
                    </h4>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {KOREAN_DIALECTS.map((dial) => {
                      const active = config.koDialect === dial.id;
                      return (
                        <button
                          key={dial.id}
                          type="button"
                          onClick={() =>
                            onChangeConfig((c) => ({ ...c, languageId: 'ko', koDialect: dial.id }))
                          }
                          className={`flex items-center justify-between rounded-xl border px-3 py-2 text-left transition-colors cursor-pointer ${
                            active
                              ? 'border-sky-400/70 bg-zinc-900'
                              : 'border-white/8 bg-[#111115] hover:border-white/20'
                          }`}
                        >
                          <div>
                            <span className="block text-xs font-semibold text-zinc-100">
                              {dial.nativeLabel}
                            </span>
                            <span className="block text-[10px] text-zinc-400">{dial.name}</span>
                          </div>
                          <span className="font-mono text-[10px] text-zinc-400">{dial.badge}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display text-base font-semibold text-zinc-100">
                      Tus diseños guardados localmente
                    </h3>
                    <button
                      type="button"
                      onClick={handleSaveLocalPreset}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-50 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-zinc-200 cursor-pointer"
                    >
                      <Bookmark className="w-3.5 h-3.5" />
                      Guardar actual
                    </button>
                  </div>

                  {savedPresets.length === 0 ? (
                    <p className="rounded-xl border border-white/8 bg-[#111115] p-4 text-xs text-zinc-400">
                      Aún no tienes diseños guardados. Ajusta cualquier combinación y pulsa
                      «Guardar actual» para almacenarla solo en este dispositivo.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {savedPresets.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between gap-3 rounded-xl border border-white/8 bg-[#111115] px-4 py-2.5"
                        >
                          <button
                            type="button"
                            onClick={() => onChangeConfig((prev) => ({ ...prev, ...item.config }))}
                            className="text-left min-w-0 flex-1 cursor-pointer"
                          >
                            <span className="block text-xs font-semibold text-zinc-100 truncate">
                              {item.name}
                            </span>
                            <span className="block text-[11px] text-zinc-400 font-mono truncate">
                              Opacidad {item.config.keyOpacity}% · Blur {item.config.glassBlur}px ·{' '}
                              {(item.config.activeEffects ?? [item.config.effectId]).length} FX
                            </span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteSavedPreset(item.id)}
                            aria-label="Eliminar diseño guardado"
                            className="p-2 text-zinc-400 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
