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
  Hash,
  LayoutGrid,
  Maximize2,
  Mic,
  RotateCcw,
  Shuffle,
  Smile,
  Smartphone,
  Space,
  Sparkles,
  Trash2,
  Vibrate,
  Volume2,
  VolumeX,
  Zap,
} from 'lucide-react';
import { KeyboardFxCanvas, FxPulseEvent } from './KeyboardFxCanvas';
import {
  DYNAMIC_EFFECTS,
  HAPTIC_PROFILES,
  IRIDESCENT_PALETTES,
  KEY_SHAPES,
  KEYBOARD_FORMS,
  KEYBOARD_SIZES,
  KeyboardConfig,
  OneHandedMode,
  PHONE_WALLPAPERS,
  SKETCH_PRESETS,
  SketchPreset,
} from '../types/keyboard';
import {
  EMOJI_GROUPS,
  getSpanishSuggestions,
  SPANISH_ACCENTS,
} from '../data/spanishDictionary';
import {
  composeKoreanInput,
  getLanguageRows,
  getMultilingualSuggestions,
  RawKeyDef,
  SUPPORTED_LANGUAGES,
} from '../data/languages';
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
  const [isShift, setIsShift] = useState(false);
  const [isSymbolMode, setIsSymbolMode] = useState(false);
  const [drawer, setDrawer] = useState<KeyboardDrawer>('keys');
  const [toolbarExpanded, setToolbarExpanded] = useState(false);
  const [isListeningVoice, setIsListeningVoice] = useState(false);
  const [clipboardItems, setClipboardItems] = useState<string[]>([
    'Teclas flotantes tornasol ✨',
    '100% offline sin permisos de red',
    'こんにちは · 안녕하세요 · 你好 · สวัสดี',
  ]);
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

  const suggestions = useMemo(() => {
    const esSug = getSpanishSuggestions(typedText);
    return getMultilingualSuggestions(config.languageId, typedText, esSug);
  }, [config.languageId, typedText]);

  // GPU Canvas handles continuous 60/120fps light shaders without React re-renders.
  // We only clear the transient tap highlight after reboundMs.

  const clearLongPress = () => {
    if (longPressTimerRef.current !== null) {
      window.clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
  };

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

  const commitKeyAction = useCallback(
    (key: KeyDef, rowIndex: number, overrideChar?: string) => {
      recordTypingPulse(key.id, key.gridX, key.gridY, rowIndex);

      if (key.kind === 'shift') {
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
        setDrawer((d) => (d === 'languages' ? 'keys' : 'languages'));
        return;
      }
      if (key.kind === 'backspace') {
        setTypedText((prev) => prev.slice(0, -1));
        return;
      }
      if (key.kind === 'enter') {
        setTypedText((prev) => prev + '\n');
        return;
      }
      if (key.kind === 'space') {
        setTypedText((prev) => prev + ' ');
        return;
      }

      const raw = overrideChar ?? key.value;
      const isLatin = config.languageId === 'es' || config.languageId === 'en' || config.languageId === 'zh-cn';
      const charToAdd = isLatin ? (isShift ? raw.toUpperCase() : raw.toLowerCase()) : raw;

      if (config.languageId === 'ko' && !isSymbolMode && !overrideChar) {
        setTypedText((prev) => composeKoreanInput(prev, charToAdd));
      } else {
        setTypedText((prev) => prev + charToAdd);
      }
      if (isShift) setIsShift(false);
    },
    [config.languageId, isShift, isSymbolMode, recordTypingPulse]
  );

  const handleKeyPointerDown = (
    e: React.PointerEvent<HTMLButtonElement>,
    key: KeyDef,
    rowIndex: number
  ) => {
    e.preventDefault();
    clearLongPress();
    setAccentPopup(null);

    if (key.kind === 'space') {
      spaceDragStartXRef.current = e.clientX;
    }

    if (key.kind === 'char' && config.showKeyPopup) {
      const isLatin = config.languageId === 'es' || config.languageId === 'en' || config.languageId === 'zh-cn';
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
      config.languageId === 'es' ? SPANISH_ACCENTS[accentKey] : undefined;
    if (key.kind === 'char' && accentOptions && accentOptions.length > 0) {
      longPressTimerRef.current = window.setTimeout(() => {
        setPressedPreviewKey(null);
        setAccentPopup({
          keyId: key.id,
          options: isShift
            ? accentOptions
            : accentOptions.map((c) => c.toLowerCase()),
        });
        triggerTactileFeedback(config.hapticId, Math.min(100, config.hapticIntensity + 10), {
          vibrationEnabled: config.vibrationEnabled,
          soundEnabled: config.soundEnabled,
          rowIndex,
        });
      }, 340);
    }

    if (!accentOptions) {
      commitKeyAction(key, rowIndex);
    }
  };

  const handleKeyPointerUp = (
    e: React.PointerEvent<HTMLButtonElement>,
    key: KeyDef,
    rowIndex: number
  ) => {
    clearLongPress();
    setPressedPreviewKey(null);

    if (key.kind === 'space' && spaceDragStartXRef.current !== null) {
      const deltaX = e.clientX - spaceDragStartXRef.current;
      spaceDragStartXRef.current = null;
      if (Math.abs(deltaX) > 28) {
        recordTypingPulse(key.id, key.gridX, key.gridY, rowIndex);
        return;
      }
    }

    const accentKey = key.value.toUpperCase();
    const hasAccents =
      config.languageId === 'es' &&
      key.kind === 'char' &&
      Boolean(SPANISH_ACCENTS[accentKey]);
    if (hasAccents && accentPopup?.keyId !== key.id) {
      commitKeyAction(key, rowIndex);
    }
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
    setTypedText((prev) => {
      if (config.languageId === 'ko') {
        return prev.replace(/[ㄱ-ㅎㅏ-ㅣ가-힣]+$/, '') + word + ' ';
      }
      if (config.languageId === 'th') {
        return prev.replace(/[ก-๙]+$/, '') + word;
      }
      if (
        config.languageId === 'zh-cn' ||
        config.languageId === 'zh-tw' ||
        config.languageId === 'ja'
      ) {
        return prev.replace(/[a-zA-Zㄅ-ㄩぁ-ん]+$/, '') + word;
      }
      if (prev.length === 0 || prev.endsWith(' ') || prev.endsWith('\n')) {
        return prev + word + ' ';
      }
      const lastSpace = Math.max(prev.lastIndexOf(' '), prev.lastIndexOf('\n'));
      const prefix = lastSpace >= 0 ? prev.slice(0, lastSpace + 1) : '';
      return prefix + word + ' ';
    });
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
    window.setTimeout(() => {
      setIsListeningVoice((listening) => {
        if (!listening) return false;
        const phraseByLang: Record<string, string> = {
          es: 'Teclado flotante seguro sin recopilación de datos.',
          en: 'Floating iridescent keyboard with zero data collection.',
          'zh-cn': '透明流光悬浮键盘，零数据收集。',
          'zh-tw': '台灣繁體透明浮動鍵盤，隱私零收集。',
          ja: '透明フローティングキーボード、データ収集ゼロ。',
          ko: '투명 플로팅 키보드, 데이터 수집 없음.',
          th: 'คีย์บอร์ดโปร่งใสลอยตัว ปลอดภัยไม่เก็บข้อมูล',
        };
        setTypedText(phraseByLang[config.languageId] ?? phraseByLang.es);
        return false;
      });
    }, 1400);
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
              Combina 16 diseños de tecla (incluyendo Línea en L y neón cristal), 5 formas y 5
              tamaños de teclado, 16 paletas tornasol, color libre, 12 efectos FX, física de
              rebote y 7 idiomas (Español, Inglés, Chino Simplificado, Chino Tradicional de Taiwán,
              Japonés, Coreano y Tailandés).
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
                  background: activeWallpaper.backgroundStyle,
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
                        onClick={() => setTypedText('')}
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

                  {/* Live Input Bubble */}
                  <div
                    className={`rounded-2xl p-3 text-xs leading-relaxed border ${
                      config.wallpaperId === 'whatsapp'
                        ? 'bg-[#202C33]/85 border-emerald-500/25 text-zinc-100'
                        : activeWallpaper.isLight
                        ? 'bg-white/60 border-zinc-300/70 text-zinc-800'
                        : 'bg-white/6 border-white/10 text-zinc-100'
                    }`}
                  >
                    <p className="min-h-[52px] whitespace-pre-wrap break-words text-sm leading-relaxed">
                      {typedText || (
                        <span className="opacity-50">
                          Escribe aquí para probar predicción y transparencia en cualquier app...
                        </span>
                      )}
                      <span
                        className="inline-block w-[2px] h-4 ml-0.5 align-middle animate-pulse"
                        style={{ backgroundColor: activeColors[0] }}
                      />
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
                  className={`relative z-20 transition-all duration-200 ${
                    config.keyboardForm === 'floating-deck'
                      ? 'mx-auto mb-2.5 rounded-3xl border shadow-[0_20px_48px_-12px_rgba(0,0,0,0.85)] overflow-hidden'
                      : config.keyboardForm === 'compact-pill'
                      ? 'mx-auto mb-2 rounded-2xl overflow-hidden'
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
                    marginLeft: config.oneHandedMode === 'off' ? 'auto' : undefined,
                    marginRight: config.oneHandedMode === 'off' ? 'auto' : undefined,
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
                  {/* GPU 60/120fps Hardware-Accelerated Light & FX Canvas */}
                  <KeyboardFxCanvas
                    activeEffects={activeEffects}
                    fxAmbientLight={config.fxAmbientLight}
                    fxTapBloom={config.fxTapBloom}
                    colors={activeColors}
                    brightness={config.lightBrightness}
                    colorIntensity={config.colorIntensity}
                    speed={config.iridescentSpeed}
                    blendWithBackground={config.blendWithBackground}
                    ultraFastGpu={config.ultraFastGpu}
                    pulseRef={fxPulseRef}
                    trailRef={fxTrailRef}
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
                      className={`px-2 pt-1.5 pb-4 transition-all duration-150 ${
                        config.oneHandedMode === 'off' ? 'w-full' : 'w-[85%]'
                      }`}
                    >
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
                              <div className="grid flex-1 grid-cols-3 gap-1.5 items-center">
                                {suggestions.map((word, idx) => (
                                  <button
                                    key={word}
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
                                      background: activeWallpaper.isLight
                                        ? 'rgba(255,255,255,0.48)'
                                        : 'rgba(255,255,255,0.08)',
                                    }}
                                    className={`h-8 rounded-full border border-white/16 px-2 text-xs font-medium truncate transition-transform active:scale-95 cursor-pointer ${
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
                                  setDrawer('keys');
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
                        </div>
                      ) : drawer === 'emoji' ? (
                        <div className="space-y-2.5 pt-1">
                          <div className="max-h-[196px] overflow-y-auto space-y-2.5 pr-1">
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
                                        setTypedText((prev) => prev + emoji);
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
                          <div className="flex items-center justify-between gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => setDrawer('keys')}
                              className="h-10 rounded-xl border border-white/18 bg-white/14 px-4 text-xs font-semibold text-zinc-100 hover:bg-white/24 cursor-pointer"
                            >
                              ABC
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                recordTypingPulse('EMOJI_DEL', 9, 3, 2);
                                setTypedText((prev) => prev.slice(0, -1));
                              }}
                              aria-label="Borrar"
                              className="flex h-10 w-14 items-center justify-center rounded-xl border border-white/18 bg-white/14 text-zinc-100 hover:bg-white/24 cursor-pointer"
                            >
                              <Delete className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ) : drawer === 'clipboard' ? (
                        <div className="space-y-2 pt-1">
                          <div className="flex items-center justify-between px-1">
                            <span
                              className={`text-xs font-medium ${
                                activeWallpaper.isLight ? 'text-zinc-700' : 'text-zinc-200'
                              }`}
                            >
                              Portapapeles local (solo en dispositivo)
                            </span>
                            <button
                              type="button"
                              onClick={() => setDrawer('keys')}
                              className="text-xs font-semibold text-sky-400 cursor-pointer"
                            >
                              Teclas
                            </button>
                          </div>
                          <div className="max-h-[188px] overflow-y-auto space-y-1.5">
                            {clipboardItems.map((clip, i) => (
                              <button
                                key={`${clip}-${i}`}
                                type="button"
                                onClick={() => {
                                  recordTypingPulse(`CLIP_${i}`, 5, 1.5, 1);
                                  setTypedText((prev) =>
                                    prev.length === 0 || prev.endsWith(' ')
                                      ? prev + clip
                                      : `${prev} ${clip}`
                                  );
                                  setDrawer('keys');
                                }}
                                style={{ backdropFilter: `blur(${config.glassBlur}px)` }}
                                className="w-full rounded-xl border border-white/16 bg-white/10 px-3 py-2.5 text-left text-xs text-zinc-100 hover:bg-white/18 transition-colors cursor-pointer truncate"
                              >
                                {clip}
                              </button>
                            ))}
                          </div>
                        </div>
                      ) : (
                        /* FLOATING TRANSPARENT IRIDESCENT KEY MATRIX */
                        <div
                          className={`select-none ${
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
                                    config.keyShape === 'neon-line';

                                  const keyFillGradient =
                                    config.keyShape === 'wireframe' || isOpenLineShape
                                      ? `rgba(255,255,255,${Math.min(
                                          0.14,
                                          baseAlpha * 0.28 + energy * 0.1
                                        )})`
                                      : config.keyShape === 'neon-glass'
                                      ? `radial-gradient(circle at 50% 50%, ${hexToRgba(
                                          colorA,
                                          Math.min(0.45, tintAlpha * 0.9 + 0.12)
                                        )} 0%, rgba(255,255,255,${Math.min(
                                          0.12,
                                          baseAlpha * 0.2
                                        )}) 72%, ${hexToRgba(colorB, tintAlpha * 0.8)} 100%)`
                                      : config.keyShape === 'mirror'
                                      ? `linear-gradient(155deg, ${hexToRgba(
                                          colorA,
                                          tintAlpha * 1.1
                                        )} 0%, rgba(255,255,255,${
                                          0.18 + config.specularHighlight / 350
                                        }) 48%, ${hexToRgba(colorB, tintAlpha)} 100%)`
                                      : `linear-gradient(140deg, ${hexToRgba(
                                          colorA,
                                          tintAlpha
                                        )} 0%, rgba(255,255,255,${
                                          activeWallpaper.isLight
                                            ? Math.min(0.65, baseAlpha + 0.16)
                                            : Math.min(0.32, baseAlpha * 0.45)
                                        }) 50%, ${hexToRgba(colorB, tintAlpha * 0.9)} 100%)`;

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
                                    config.languageId === 'en' ||
                                    config.languageId === 'zh-cn';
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
                                        type="button"
                                        onPointerDown={(e) =>
                                          handleKeyPointerDown(e, key, rowIndex)
                                        }
                                        onPointerUp={(e) => handleKeyPointerUp(e, key, rowIndex)}
                                        onPointerLeave={() => {
                                          clearLongPress();
                                          if (pressedPreviewKey?.id === key.id) {
                                            setPressedPreviewKey(null);
                                          }
                                        }}
                                        aria-label={key.label}
                                        style={{
                                          height: `${keyHeight}px`,
                                          borderRadius: isEnterKey
                                            ? '9999px'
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

                                        {/* Neon-Line pure top & bottom laser filaments */}
                                        {!isEnterKey && config.keyShape === 'neon-line' && (
                                          <>
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute top-0 inset-x-1.5"
                                              style={{
                                                height: `${Math.max(
                                                  1.6,
                                                  config.borderThickness
                                                )}px`,
                                                backgroundImage: `linear-gradient(90deg, transparent, ${colorA}, ${colorB}, transparent)`,
                                                boxShadow: `0 0 10px ${hexToRgba(colorA, 0.85)}`,
                                                opacity: borderBrightAlpha,
                                              }}
                                            />
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute bottom-0 inset-x-1.5"
                                              style={{
                                                height: `${Math.max(
                                                  1.6,
                                                  config.borderThickness
                                                )}px`,
                                                backgroundImage: `linear-gradient(90deg, transparent, ${colorB}, ${colorA}, transparent)`,
                                                boxShadow: `0 0 10px ${hexToRgba(colorB, 0.85)}`,
                                                opacity: borderBrightAlpha,
                                              }}
                                            />
                                          </>
                                        )}

                                        {/* Double inner ring for neon-ring & neon-glass shapes */}
                                        {!isEnterKey &&
                                          (config.keyShape === 'neon-ring' ||
                                            config.keyShape === 'neon-glass') && (
                                            <span
                                              aria-hidden="true"
                                              className="pointer-events-none absolute inset-[3.5px] border"
                                              style={{
                                                borderRadius: `calc(${computedBorderRadius} - 3px)`,
                                                borderColor:
                                                  config.keyShape === 'neon-glass' ? colorA : colorB,
                                                opacity: config.keyShape === 'neon-glass' ? 0.75 : 0.55,
                                                boxShadow:
                                                  config.keyShape === 'neon-glass'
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

                                        {key.hint && !isSymbolMode && !config.showNumberRow && (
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
                  </div>
                </div>

                <div className="border-t border-white/8 pt-5 space-y-3">
                  <h3 className="font-display text-base font-semibold text-zinc-100">
                    16 Diseños y geometrías de tecla (Línea en L, Neón y Cristal)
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
                    Ergonomía tipo Google (Gboard) y flotación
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
                      Fila de números (1–0)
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
                      16 Paletas neón tornasol y color libre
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
                        12 Efectos FX combinables ({activeEffects.length} activos)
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
