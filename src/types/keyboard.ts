import { LanguageId } from '../data/languages';

export type SketchId = 'prisma' | 'borde' | 'opalo' | 'aurora';

export type KeyShapeId =
  | 'bevel'
  | 'wireframe'
  | 'pillow'
  | 'faceted'
  | 'capsule'
  | 'monolith'
  | 'droplet'
  | 'neon-ring'
  | 'cut-crystal'
  | 'suspended'
  | 'silk'
  | 'mirror'
  | 'l-line'
  | 'neon-line'
  | 'neon-glass'
  | 'prism-hex';

export type KeyboardFormId = 'standard' | 'floating-deck' | 'split' | 'arc' | 'compact-pill';

export type KeyboardSizeId = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export type IridescentPaletteId =
  | 'prisma-clasico'
  | 'aurora-polar'
  | 'opalo-solar'
  | 'cobalto-violeta'
  | 'esmeralda-electrica'
  | 'rubi-cuarzo'
  | 'zafiro-polar'
  | 'ambar-solar'
  | 'lavanda-cristal'
  | 'ciber-jade'
  | 'oro-blanco'
  | 'fucsia-sakura'
  | 'oceano-bio'
  | 'arcoiris-total'
  | 'neon-cristal-cian'
  | 'tornasol-hielo';

export type DynamicEffectId =
  | 'kaleidoscope'
  | 'ripple'
  | 'rain'
  | 'trail'
  | 'aurora'
  | 'spark'
  | 'pulse'
  | 'scanner'
  | 'fireflies'
  | 'orbit'
  | 'lightning'
  | 'cold-fire';

export type HapticProfileId = 'soft' | 'mechanical' | 'double' | 'crystal';

export type WallpaperId =
  | 'whatsapp'
  | 'navegador'
  | 'redes'
  | 'nocturno'
  | 'atardecer'
  | 'editorial'
  | 'malla';

export type OneHandedMode = 'off' | 'left' | 'right';

export interface KeyboardConfig {
  sketchId: SketchId;
  keyShape: KeyShapeId;
  keyboardForm: KeyboardFormId;
  keyboardSize: KeyboardSizeId;
  keyHeightPx: number; // 32 to 56 (px)
  keyboardWidthPct: number; // 76 to 100 (%)
  paletteId: IridescentPaletteId;
  customAccentHex: string;
  useCustomColor: boolean;
  effectId: DynamicEffectId;
  activeEffects: DynamicEffectId[];
  hapticId: HapticProfileId;
  wallpaperId: WallpaperId;
  languageId: LanguageId;
  // Granular optics, transparency, light & physics sliders
  keyOpacity: number; // 0 to 65 (%)
  glassBlur: number; // 0 to 28 (px)
  borderThickness: number; // 0.5 to 3 (px)
  specularHighlight: number; // 0 to 100 (%)
  keyGap: number; // 2 to 8 (px)
  cornerRadius: number; // 2 to 20 (px)
  lightBrightness: number; // 15 to 100 (%)
  colorIntensity: number; // 15 to 100 (%)
  glowRadius: number; // 0 to 32 (px)
  iridescentSpeed: number; // 1 to 12
  sparkCount: number; // 0 to 10
  pressDepth: number; // 84 to 98 (%)
  reboundMs: number; // 60 to 240 (ms)
  hapticIntensity: number; // 0 to 100 (%)
  // Independent layer switches (toggleable & combinable freely)
  fxAmbientLight: boolean;
  fxIridescentMotion: boolean;
  fxGlowHalos: boolean;
  fxSpecularGloss: boolean;
  fxTapPop: boolean;
  fxKeySparks: boolean;
  fxTapBloom: boolean;
  floatingMode: boolean;
  blendWithBackground: boolean;
  ultraFastGpu: boolean;
  levitateIdle: boolean;
  vibrationEnabled: boolean;
  soundEnabled: boolean;
  showNumberRow: boolean;
  showTopStrip: boolean;
  showKeyPopup: boolean;
  showSuggestions: boolean;
  oneHandedMode: OneHandedMode;
}

export interface KeyShapeOption {
  id: KeyShapeId;
  name: string;
  defaultRadius: number;
  note: string;
}

export interface KeyboardFormOption {
  id: KeyboardFormId;
  name: string;
  note: string;
}

export interface KeyboardSizeOption {
  id: KeyboardSizeId;
  name: string;
  shortLabel: string;
  keyHeightPx: number;
  widthPct: number;
  fontPx: number;
}

export interface IridescentPalette {
  id: IridescentPaletteId;
  name: string;
  subtitle: string;
  colors: [string, string, string, string];
  glowColor: string;
  secondaryGlow: string;
}

export interface SketchPreset {
  id: SketchId;
  indexLabel: string;
  name: string;
  subtitle: string;
  description: string;
  materialNote: string;
  opticsNote: string;
  hapticNote: string;
  imageUrl?: string;
  imageAlt: string;
  keyShape: KeyShapeId;
  specs: {
    transparency: string;
    refraction: string;
    frequency: string;
    latency: string;
  };
  defaultConfig: Partial<KeyboardConfig>;
}

export interface DynamicEffectOption {
  id: DynamicEffectId;
  name: string;
  description: string;
}

export interface HapticProfileOption {
  id: HapticProfileId;
  name: string;
  description: string;
  freqHz: number;
  durationMs: number;
  travelScale: number;
  waveform: number[];
}

export interface PhoneWallpaper {
  id: WallpaperId;
  name: string;
  isLight: boolean;
  backgroundStyle: string;
}

export const KEYBOARD_FORMS: KeyboardFormOption[] = [
  { id: 'standard', name: 'Clásico Completo', note: 'Ancho total estilo Google' },
  { id: 'floating-deck', name: 'Ventana Flotante', note: 'Módulo libre despegado con halo' },
  { id: 'split', name: 'Dividido Pulgares', note: 'Dos alas con canal central abierto' },
  { id: 'arc', name: 'Arco Ergonómico', note: 'Curvatura suave para los pulgares' },
  { id: 'compact-pill', name: 'Compacto Ágil', note: 'Formato estrecho centrado' },
];

export const KEYBOARD_SIZES: KeyboardSizeOption[] = [
  { id: 'xs', name: 'Mini', shortLabel: 'XS', keyHeightPx: 34, widthPct: 86, fontPx: 12 },
  { id: 'sm', name: 'Compacto', shortLabel: 'S', keyHeightPx: 38, widthPct: 92, fontPx: 13 },
  { id: 'md', name: 'Estándar', shortLabel: 'M', keyHeightPx: 43, widthPct: 100, fontPx: 15 },
  { id: 'lg', name: 'Cómodo', shortLabel: 'L', keyHeightPx: 48, widthPct: 100, fontPx: 16 },
  { id: 'xl', name: 'Extra Grande', shortLabel: 'XL', keyHeightPx: 54, widthPct: 100, fontPx: 17 },
];

export const KEY_SHAPES: KeyShapeOption[] = [
  { id: 'bevel', name: 'Prisma Biselado', defaultRadius: 11, note: 'Bisel superior suave' },
  { id: 'wireframe', name: 'Borde Micro-LED', defaultRadius: 7, note: 'Centro casi invisible' },
  { id: 'pillow', name: 'Ópalo Almohada', defaultRadius: 14, note: 'Esquinas acolchadas' },
  { id: 'faceted', name: 'Cristal Facetado', defaultRadius: 8, note: 'Reflejo diagonal' },
  { id: 'capsule', name: 'Cápsula Flotante', defaultRadius: 18, note: 'Contorno redondeado' },
  { id: 'monolith', name: 'Monolito Recto', defaultRadius: 4, note: 'Corte arquitectónico' },
  { id: 'droplet', name: 'Gota Líquida', defaultRadius: 16, note: 'Forma orgánica suave' },
  { id: 'neon-ring', name: 'Doble Anillo Neón', defaultRadius: 12, note: 'Doble marco brillante' },
  { id: 'cut-crystal', name: 'Corte Diamante', defaultRadius: 5, note: 'Arista especular nítida' },
  { id: 'suspended', name: 'Placa Suspendida', defaultRadius: 10, note: 'Sombra profunda flotante' },
  { id: 'silk', name: 'Seda Translúcida', defaultRadius: 13, note: 'Velo satinado ultrafino' },
  { id: 'mirror', name: 'Espejo Dicróico', defaultRadius: 9, note: 'Reflejo metálico vivo' },
  { id: 'l-line', name: 'Línea en L Luminosa', defaultRadius: 6, note: 'Esquinas en L abiertas' },
  { id: 'neon-line', name: 'Línea Neón Pura', defaultRadius: 4, note: 'Filamento láser horizontal' },
  { id: 'neon-glass', name: 'Neón Cristal Transparente', defaultRadius: 12, note: 'Plasma neón ultraclaro' },
  { id: 'prism-hex', name: 'Prisma Octagonal 3D', defaultRadius: 6, note: 'Bisel octogonal tallado' },
];

export const IRIDESCENT_PALETTES: IridescentPalette[] = [
  {
    id: 'prisma-clasico',
    name: 'Prisma Vibrante',
    subtitle: 'Cian, fucsia neón, oro y violeta',
    colors: ['#00E5FF', '#FF3CAC', '#FFD60A', '#9D4EDD'],
    glowColor: 'rgba(0, 229, 255, 0.85)',
    secondaryGlow: 'rgba(255, 60, 172, 0.72)',
  },
  {
    id: 'aurora-polar',
    name: 'Aurora Eléctrica',
    subtitle: 'Turquesa láser, azul, púrpura y rosa',
    colors: ['#00F5D4', '#00BBF9', '#9B5DE5', '#F15BB5'],
    glowColor: 'rgba(0, 245, 212, 0.85)',
    secondaryGlow: 'rgba(155, 93, 229, 0.72)',
  },
  {
    id: 'opalo-solar',
    name: 'Ópalo Neón',
    subtitle: 'Ámbar intenso, magenta, limón y lila',
    colors: ['#FF9E00', '#FF007F', '#FFE66D', '#C77DFF'],
    glowColor: 'rgba(255, 0, 127, 0.82)',
    secondaryGlow: 'rgba(255, 158, 0, 0.72)',
  },
  {
    id: 'cobalto-violeta',
    name: 'Tornasol Cósmico',
    subtitle: 'Índigo vivo, magenta, cian y púrpura',
    colors: ['#4361EE', '#F72585', '#4CC9F0', '#B5179E'],
    glowColor: 'rgba(247, 37, 133, 0.85)',
    secondaryGlow: 'rgba(76, 201, 240, 0.75)',
  },
  {
    id: 'esmeralda-electrica',
    name: 'Esmeralda Láser',
    subtitle: 'Verde neón, hielo, lima y turquesa',
    colors: ['#00FF87', '#60EFFF', '#B8FB3C', '#00D9F5'],
    glowColor: 'rgba(0, 255, 135, 0.85)',
    secondaryGlow: 'rgba(96, 239, 255, 0.72)',
  },
  {
    id: 'rubi-cuarzo',
    name: 'Rubí Cuarzo',
    subtitle: 'Carmesí vivo, coral, durazno y rosa',
    colors: ['#FF2A6D', '#FF6B6B', '#FFB4A2', '#FF4D8D'],
    glowColor: 'rgba(255, 42, 109, 0.85)',
    secondaryGlow: 'rgba(255, 107, 107, 0.72)',
  },
  {
    id: 'zafiro-polar',
    name: 'Zafiro Polar',
    subtitle: 'Azul hielo, cobalto, cian y plata',
    colors: ['#38BDF8', '#2563EB', '#A5F3FC', '#818CF8'],
    glowColor: 'rgba(56, 189, 248, 0.85)',
    secondaryGlow: 'rgba(37, 99, 235, 0.72)',
  },
  {
    id: 'ambar-solar',
    name: 'Ámbar Solar',
    subtitle: 'Oro líquido, mandarina, miel y blanco',
    colors: ['#FBBF24', '#F97316', '#FEF08A', '#FB7185'],
    glowColor: 'rgba(251, 191, 36, 0.85)',
    secondaryGlow: 'rgba(249, 115, 22, 0.72)',
  },
  {
    id: 'lavanda-cristal',
    name: 'Lavanda Cristal',
    subtitle: 'Violeta pastel, orquídea, cielo y perla',
    colors: ['#C084FC', '#F472B6', '#93C5FD', '#E9D5FF'],
    glowColor: 'rgba(192, 132, 252, 0.85)',
    secondaryGlow: 'rgba(244, 114, 182, 0.72)',
  },
  {
    id: 'ciber-jade',
    name: 'Ciber Jade',
    subtitle: 'Menta brillante, teal, cian y lima',
    colors: ['#2DD4BF', '#10B981', '#22D3EE', '#A3E635'],
    glowColor: 'rgba(45, 212, 191, 0.85)',
    secondaryGlow: 'rgba(34, 211, 238, 0.72)',
  },
  {
    id: 'oro-blanco',
    name: 'Nieve Dicróica',
    subtitle: 'Blanco puro, nácar, hielo y rosa tenue',
    colors: ['#FFFFFF', '#BAE6FD', '#FBCFE8', '#FEF3C7'],
    glowColor: 'rgba(255, 255, 255, 0.75)',
    secondaryGlow: 'rgba(186, 230, 253, 0.65)',
  },
  {
    id: 'fucsia-sakura',
    name: 'Sakura Luminoso',
    subtitle: 'Rosa cerezo, magenta, blanco y coral',
    colors: ['#FB7185', '#EC4899', '#FDE68A', '#F9A8D4'],
    glowColor: 'rgba(236, 72, 153, 0.85)',
    secondaryGlow: 'rgba(251, 113, 133, 0.72)',
  },
  {
    id: 'oceano-bio',
    name: 'Océano Bioluminiscente',
    subtitle: 'Azul profundo, aguamarina y neón',
    colors: ['#06B6D4', '#3B82F6', '#00F5D4', '#6366F1'],
    glowColor: 'rgba(6, 182, 212, 0.85)',
    secondaryGlow: 'rgba(0, 245, 212, 0.72)',
  },
  {
    id: 'arcoiris-total',
    name: 'Arcoíris Total',
    subtitle: 'Espectro completo de alto contraste',
    colors: ['#FF0055', '#FFCC00', '#00FF99', '#00AAFF'],
    glowColor: 'rgba(0, 255, 153, 0.85)',
    secondaryGlow: 'rgba(255, 0, 85, 0.75)',
  },
  {
    id: 'neon-cristal-cian',
    name: 'Neón Cristal Cian',
    subtitle: 'Láser cian puro, eléctrico, blanco y magenta',
    colors: ['#00FFFF', '#38BDF8', '#FFFFFF', '#FF2E93'],
    glowColor: 'rgba(0, 255, 255, 0.92)',
    secondaryGlow: 'rgba(255, 46, 147, 0.78)',
  },
  {
    id: 'tornasol-hielo',
    name: 'Tornasol Hielo',
    subtitle: 'Cristal translúcido iridiscente suave',
    colors: ['#E0F2FE', '#67E8F9', '#F0ABFC', '#A7F3D0'],
    glowColor: 'rgba(103, 232, 249, 0.85)',
    secondaryGlow: 'rgba(240, 171, 252, 0.75)',
  },
];

export const DYNAMIC_EFFECTS: DynamicEffectOption[] = [
  {
    id: 'kaleidoscope',
    name: 'Caleidoscopio tornasol',
    description: 'Flujo multicolor constante en cada tecla flotante con destello al pulsar.',
  },
  {
    id: 'ripple',
    name: 'Onda expansiva',
    description: 'Doble anillo luminoso radial que viaja por todas las teclas cercanas.',
  },
  {
    id: 'rain',
    name: 'Lluvia de fotones',
    description: 'Cascadas verticales de luz cayendo por las columnas continuamente.',
  },
  {
    id: 'trail',
    name: 'Rastro prismático',
    description: 'Estela luminosa multicolor que persiste sobre la ruta reciente.',
  },
  {
    id: 'aurora',
    name: 'Respiración aurora',
    description: 'Olas diagonales de neón tornasol recorriendo suavemente el teclado.',
  },
  {
    id: 'spark',
    name: 'Destello estelar',
    description: 'Fulgor intenso y chispas radiales concentradas en la tecla pulsada.',
  },
  {
    id: 'pulse',
    name: 'Latido neón',
    description: 'Pulso rítmico sincronizado en todas las teclas con realce al tacto.',
  },
  {
    id: 'scanner',
    name: 'Escáner láser',
    description: 'Haz de luz horizontal que barre de izquierda a derecha sin pausa.',
  },
  {
    id: 'fireflies',
    name: 'Luciérnagas de luz',
    description: 'Destellos orgánicos independientes que brillan y se apagan al azar.',
  },
  {
    id: 'orbit',
    name: 'Órbita prismática',
    description: 'Punto focal de color girando en círculo alrededor del teclado.',
  },
  {
    id: 'lightning',
    name: 'Chispa eléctrica',
    description: 'Ilumina al instante toda la fila y columna en cruz de la tecla tocada.',
  },
  {
    id: 'cold-fire',
    name: 'Fuego frío ascendente',
    description: 'Llamaradas suaves de color subiendo desde el espacio hacia arriba.',
  },
];

export const HAPTIC_PROFILES: HapticProfileOption[] = [
  {
    id: 'soft',
    name: 'Suave Burbuja',
    description: 'Impulso amortiguado de baja frecuencia para escritura prolongada sin fatiga.',
    freqHz: 65,
    durationMs: 14,
    travelScale: 0.94,
    waveform: [0, 0.35, 0.85, 1, 0.72, 0.35, 0.12, 0],
  },
  {
    id: 'mechanical',
    name: 'Nítido Mecánico',
    description: 'Transitorio seco y veloz que simula el quiebre táctil de un switch físico.',
    freqHz: 145,
    durationMs: 8,
    travelScale: 0.89,
    waveform: [0, 1, -0.45, 0.25, -0.1, 0, 0, 0],
  },
  {
    id: 'double',
    name: 'Pulso Doble',
    description: 'Micro-confirmación al bajar el dedo y segundo pulso sutil al soltar la tecla.',
    freqHz: 110,
    durationMs: 18,
    travelScale: 0.91,
    waveform: [0, 0.9, 0.2, 0.05, 0.65, 0.2, 0.05, 0],
  },
  {
    id: 'crystal',
    name: 'Resorte Cristal',
    description: 'Resonancia armónica limpia de alta precisión sobre vidrio templado.',
    freqHz: 190,
    durationMs: 11,
    travelScale: 0.92,
    waveform: [0, 0.95, -0.6, 0.42, -0.22, 0.1, -0.04, 0],
  },
];

export const PHONE_WALLPAPERS: PhoneWallpaper[] = [
  {
    id: 'whatsapp',
    name: 'WhatsApp',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 30% 25%, rgba(0, 168, 132, 0.14), transparent 55%), radial-gradient(circle at 80% 75%, rgba(11, 20, 26, 0.85), transparent 60%), linear-gradient(180deg, #0B141A 0%, #0E1B22 100%)',
  },
  {
    id: 'navegador',
    name: 'Navegador Web',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 50% 15%, rgba(56, 189, 248, 0.14), transparent 52%), linear-gradient(180deg, #13161E 0%, #0D1017 100%)',
  },
  {
    id: 'redes',
    name: 'Redes / Juegos',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 25% 20%, rgba(236, 72, 153, 0.24), transparent 48%), radial-gradient(circle at 75% 70%, rgba(99, 102, 241, 0.26), transparent 52%), linear-gradient(160deg, #090714 0%, #16102B 55%, #090910 100%)',
  },
  {
    id: 'nocturno',
    name: 'Oscuro Nocturno',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 20% 20%, rgba(0, 229, 255, 0.24), transparent 50%), radial-gradient(circle at 80% 75%, rgba(255, 60, 172, 0.24), transparent 55%), linear-gradient(160deg, #06080E 0%, #101528 55%, #08090F 100%)',
  },
  {
    id: 'atardecer',
    name: 'Degradado Atardecer',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 75% 25%, rgba(251, 191, 36, 0.38), transparent 48%), radial-gradient(circle at 25% 80%, rgba(157, 78, 221, 0.42), transparent 55%), linear-gradient(145deg, #1E132B 0%, #3F1642 50%, #131B2E 100%)',
  },
  {
    id: 'malla',
    name: 'Malla Óptica',
    isLight: false,
    backgroundStyle:
      'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px), radial-gradient(circle at 50% 60%, rgba(0, 229, 255, 0.2), transparent 60%), #0B0F17',
  },
  {
    id: 'editorial',
    name: 'Papel Claro',
    isLight: true,
    backgroundStyle:
      'radial-gradient(circle at 80% 25%, rgba(56, 189, 248, 0.22), transparent 45%), radial-gradient(circle at 20% 80%, rgba(244, 114, 182, 0.2), transparent 50%), linear-gradient(160deg, #F4F5F7 0%, #E7EBF0 100%)',
  },
];

export const SKETCH_PRESETS: SketchPreset[] = [
  {
    id: 'prisma',
    indexLabel: 'Boceto 01',
    name: 'Prisma Líquido',
    subtitle: 'Cristal transparente flotante con bisel tornasol',
    description:
      'Teclas flotantes de vidrio líquido con bordes biselados que capturan un gradiente dicróico continuo, dejando ver con nitidez el fondo de la pantalla.',
    materialNote: 'Polímero óptico claro (16% velo) con refracción de borde.',
    opticsNote: 'Halo perimetral brillante y onda expansiva al contacto.',
    hapticNote: 'Resorte Cristal · 190 Hz con micro-compresión de 11 ms.',
    imageUrl: '/src/assets/images/hero_transparent_keyboard_1795809935808.jpg',
    imageAlt: 'Boceto fotorrealista de teclado transparente móvil con bisel luminoso tornasol',
    keyShape: 'bevel',
    specs: {
      transparency: '86%',
      refraction: '1.52 nD',
      frequency: '190 Hz',
      latency: '11 ms',
    },
    defaultConfig: {
      keyShape: 'bevel',
      paletteId: 'prisma-clasico',
      effectId: 'kaleidoscope',
      hapticId: 'crystal',
      keyOpacity: 16,
      glassBlur: 10,
      borderThickness: 1.4,
      specularHighlight: 42,
      keyGap: 6,
      cornerRadius: 11,
      lightBrightness: 92,
      colorIntensity: 88,
      glowRadius: 18,
      iridescentSpeed: 6,
      sparkCount: 6,
      pressDepth: 92,
      reboundMs: 120,
      hapticIntensity: 80,
    },
  },
  {
    id: 'borde',
    indexLabel: 'Boceto 02',
    name: 'Borde Luminoso',
    subtitle: 'Contorno micro-LED de transparencia pura',
    description:
      'Elimina casi por completo el relleno de la tecla para dejar el fondo expuesto; cada letra queda delineada por un filamento de luz brillante de alta precisión.',
    materialNote: 'Transparencia pura (5% relleno) sin distorsión de fondo.',
    opticsNote: 'Guía perimetral intensa con rastro prismático tras el dedo.',
    hapticNote: 'Nítido Mecánico · 145 Hz de respuesta seca en 8 ms.',
    imageUrl: '/src/assets/images/sketch_prisma_optic_1795809935161.jpg',
    imageAlt: 'Boceto técnico de capas ópticas con guía micro-LED y película dicróica',
    keyShape: 'wireframe',
    specs: {
      transparency: '96%',
      refraction: '1.48 nD',
      frequency: '145 Hz',
      latency: '8 ms',
    },
    defaultConfig: {
      keyShape: 'wireframe',
      paletteId: 'cobalto-violeta',
      effectId: 'trail',
      hapticId: 'mechanical',
      keyOpacity: 4,
      glassBlur: 2,
      borderThickness: 2.0,
      specularHighlight: 25,
      keyGap: 6,
      cornerRadius: 7,
      lightBrightness: 98,
      colorIntensity: 95,
      glowRadius: 24,
      iridescentSpeed: 7,
      sparkCount: 8,
      pressDepth: 89,
      reboundMs: 90,
      hapticIntensity: 88,
    },
  },
  {
    id: 'opalo',
    indexLabel: 'Boceto 03',
    name: 'Ópalo Escarchado',
    subtitle: 'Vidrio satinado con difusión nacarada',
    description:
      'Superficie esmerilada de tacto sedoso que difumina los colores de la aplicación inferior y enciende un brillo tornasol cálido alrededor de cada pulsación.',
    materialNote: 'Acrílico satinado (26% opacidad) con desenfoque profundo.',
    opticsNote: 'Difusión suave tipo ópalo neón con respiración ambiental.',
    hapticNote: 'Suave Burbuja · 65 Hz amortiguado para escritura veloz.',
    imageUrl: '/src/assets/images/sketch_haptic_wave_1795809936463.jpg',
    imageAlt: 'Boceto lateral ergonómico mostrando ondas táctiles hápticas bajo teclado de cristal',
    keyShape: 'pillow',
    specs: {
      transparency: '72%',
      refraction: '1.58 nD',
      frequency: '65 Hz',
      latency: '14 ms',
    },
    defaultConfig: {
      keyShape: 'pillow',
      paletteId: 'opalo-solar',
      effectId: 'aurora',
      hapticId: 'soft',
      keyOpacity: 26,
      glassBlur: 18,
      borderThickness: 1.2,
      specularHighlight: 55,
      keyGap: 5,
      cornerRadius: 15,
      lightBrightness: 85,
      colorIntensity: 82,
      glowRadius: 16,
      iridescentSpeed: 5,
      sparkCount: 5,
      pressDepth: 94,
      reboundMs: 160,
      hapticIntensity: 70,
    },
  },
  {
    id: 'aurora',
    indexLabel: 'Boceto 04',
    name: 'Matriz Aurora',
    subtitle: 'Facetas prismáticas con destello reactivo',
    description:
      'Geometría facetada inspirada en cristales dicróicos: refracta destellos brillantes de múltiples ángulos y entrega un pulso háptico doble al confirmar la letra.',
    materialNote: 'Cristal facetado (18% velo) con aristas de luz direccional.',
    opticsNote: 'Lluvia de fotones y chispas en espectro Aurora Eléctrica.',
    hapticNote: 'Pulso Doble · 110 Hz con doble confirmación táctil.',
    imageUrl: '/src/assets/images/sketch_tornasol_refraction_1795809936220.jpg',
    imageAlt: 'Estudio material de teclas transparentes facetadas refractando luz tornasol',
    keyShape: 'faceted',
    specs: {
      transparency: '82%',
      refraction: '1.64 nD',
      frequency: '110 Hz',
      latency: '18 ms',
    },
    defaultConfig: {
      keyShape: 'faceted',
      paletteId: 'aurora-polar',
      effectId: 'rain',
      hapticId: 'double',
      keyOpacity: 18,
      glassBlur: 12,
      borderThickness: 1.5,
      specularHighlight: 65,
      keyGap: 6,
      cornerRadius: 9,
      lightBrightness: 95,
      colorIntensity: 92,
      glowRadius: 22,
      iridescentSpeed: 8,
      sparkCount: 9,
      pressDepth: 90,
      reboundMs: 110,
      hapticIntensity: 84,
    },
  },
];

export const DEFAULT_CONFIG: KeyboardConfig = {
  sketchId: 'prisma',
  keyShape: 'bevel',
  keyboardForm: 'standard',
  keyboardSize: 'md',
  keyHeightPx: 43,
  keyboardWidthPct: 100,
  paletteId: 'prisma-clasico',
  customAccentHex: '#00E5FF',
  useCustomColor: false,
  effectId: 'kaleidoscope',
  activeEffects: ['kaleidoscope', 'ripple'],
  hapticId: 'crystal',
  wallpaperId: 'whatsapp',
  languageId: 'es',
  keyOpacity: 16,
  glassBlur: 10,
  borderThickness: 1.4,
  specularHighlight: 42,
  keyGap: 6,
  cornerRadius: 11,
  lightBrightness: 92,
  colorIntensity: 88,
  glowRadius: 18,
  iridescentSpeed: 6,
  sparkCount: 6,
  pressDepth: 92,
  reboundMs: 120,
  hapticIntensity: 80,
  fxAmbientLight: true,
  fxIridescentMotion: true,
  fxGlowHalos: true,
  fxSpecularGloss: true,
  fxTapPop: true,
  fxKeySparks: true,
  fxTapBloom: true,
  floatingMode: true,
  blendWithBackground: true,
  ultraFastGpu: true,
  levitateIdle: false,
  vibrationEnabled: true,
  soundEnabled: true,
  showNumberRow: true,
  showTopStrip: true,
  showKeyPopup: true,
  showSuggestions: true,
  oneHandedMode: 'off',
};
