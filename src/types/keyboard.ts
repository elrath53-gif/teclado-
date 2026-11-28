import { KoreanDialectId, LanguageId } from '../data/languages';

export type SketchId =
  | 'prisma'
  | 'borde'
  | 'opalo'
  | 'aurora'
  | 'magia'
  | 'naturaleza'
  | 'cosmos'
  | 'cristal-luz';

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
  | 'prism-hex'
  | 'holo-grid'
  | 'frosted-ice'
  | 'laser-edge'
  | 'plasma-core'
  | 'aurora-veil'
  | 'cyber-chamfer'
  | 'liquid-chrome'
  | 'pixel-neon'
  | 'arcane-rune'
  | 'nature-dew'
  | 'cosmos-nebula'
  | 'pure-lumen';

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
  | 'tornasol-hielo'
  | 'cyber-sakura'
  | 'quantum-teal'
  | 'inferno-glass'
  | 'galaxy-indigo'
  | 'bioluminescent'
  | 'holo-peach'
  | 'vaporwave-99'
  | 'obsidian-gold'
  | 'magia-arcana'
  | 'naturaleza-magica'
  | 'cosmos-nebulosa'
  | 'luz-cristal-pura';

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
  | 'cold-fire'
  | 'starfield'
  | 'heartbeat'
  | 'vortex'
  | 'confetti'
  | 'equalizer'
  | 'warp'
  | 'halo-orbit'
  | 'prism-wave'
  | 'magic-runes'
  | 'enchanted-spores'
  | 'cosmos-nebula'
  | 'caustic-glass';

export type HapticProfileId = 'soft' | 'mechanical' | 'double' | 'crystal';

export type WallpaperId =
  | 'whatsapp'
  | 'navegador'
  | 'redes'
  | 'nocturno'
  | 'bosque-magico'
  | 'cosmos-profundo'
  | 'atardecer'
  | 'editorial'
  | 'malla';

export type OneHandedMode = 'off' | 'left' | 'right';
export type LightBlendMode = 'normal' | 'intense-neon' | 'soft-pastel' | 'disco-rgb';
export type GradientDirection = 'diagonal' | 'horizontal' | 'vertical' | 'radial';

export interface KeyboardConfig {
  sketchId: SketchId;
  keyShape: KeyShapeId;
  keyboardForm: KeyboardFormId;
  keyboardSize: KeyboardSizeId;
  keyHeightPx: number; // 32 to 56 (px)
  keyboardWidthPct: number; // 76 to 100 (%)
  keyboardBottomOffsetPx: number; // 0 to 72 (px) - vertical screen position
  keyboardAlign: 'left' | 'center' | 'right'; // horizontal position
  paletteId: IridescentPaletteId;
  customAccentHex: string;
  useCustomColor: boolean;
  lightBlendMode: LightBlendMode;
  gradientDirection: GradientDirection;
  effectId: DynamicEffectId;
  activeEffects: DynamicEffectId[];
  hapticId: HapticProfileId;
  wallpaperId: WallpaperId;
  languageId: LanguageId;
  koDialect: KoreanDialectId;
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
  // Gboard ergonomics, hidden clean mode & gestures
  showNumberRow: boolean;
  showNumberHints: boolean;
  showTopStrip: boolean;
  showKeyPopup: boolean;
  showSuggestions: boolean;
  autoCapitalize: boolean;
  doubleSpacePeriod: boolean;
  glideTyping: boolean;
  swipeDeleteWords: boolean;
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
  { id: 'holo-grid', name: 'Rejilla Holográfica', defaultRadius: 9, note: 'Micro-retícula futurista' },
  { id: 'frosted-ice', name: 'Hielo Polar 3D', defaultRadius: 14, note: 'Escarcha gruesa cristalina' },
  { id: 'laser-edge', name: 'Borde Láser Dual', defaultRadius: 8, note: 'Filo dual superior e inferior' },
  { id: 'plasma-core', name: 'Núcleo Plasma Vivo', defaultRadius: 15, note: 'Centro radiante concentrado' },
  { id: 'aurora-veil', name: 'Velo Aurora', defaultRadius: 12, note: 'Bruma nacarada multicolor' },
  { id: 'cyber-chamfer', name: 'Chaflán Cyber', defaultRadius: 6, note: 'Esquinas diagonales recortadas' },
  { id: 'liquid-chrome', name: 'Cromo Líquido', defaultRadius: 11, note: 'Brillo especular metálico' },
  { id: 'pixel-neon', name: 'Píxel Neón', defaultRadius: 3, note: 'Doble marco digital retro' },
  { id: 'arcane-rune', name: 'Magia Arcana', defaultRadius: 12, note: 'Runas místicas y aura astral' },
  { id: 'nature-dew', name: 'Rocío Mágico', defaultRadius: 17, note: 'Gota botánica bioluminiscente' },
  { id: 'cosmos-nebula', name: 'Cristal Nebulosa', defaultRadius: 10, note: 'Polvo estelar y halo galáctico' },
  { id: 'pure-lumen', name: 'Luz Transparente', defaultRadius: 13, note: 'Vidrio puro con refracción de luz' },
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
  {
    id: 'cyber-sakura',
    name: 'Sakura Cyber',
    subtitle: 'Rosa neón, cristal blanco, cian y violeta',
    colors: ['#FF5CA8', '#FFF1F7', '#22D3EE', '#A855F7'],
    glowColor: 'rgba(255, 92, 168, 0.88)',
    secondaryGlow: 'rgba(34, 211, 238, 0.76)',
  },
  {
    id: 'quantum-teal',
    name: 'Turquesa Cuántico',
    subtitle: 'Menta neón, azul glaciar, amatista y perla',
    colors: ['#14B8A6', '#5EEAD4', '#818CF8', '#E0F2FE'],
    glowColor: 'rgba(20, 184, 166, 0.88)',
    secondaryGlow: 'rgba(129, 140, 248, 0.75)',
  },
  {
    id: 'inferno-glass',
    name: 'Vidrio Ígneo',
    subtitle: 'Carmesí, ámbar fuego, oro blanco y fucsia',
    colors: ['#EF4444', '#F97316', '#FEF08A', '#EC4899'],
    glowColor: 'rgba(249, 115, 22, 0.88)',
    secondaryGlow: 'rgba(239, 68, 68, 0.78)',
  },
  {
    id: 'galaxy-indigo',
    name: 'Índigo Galaxia',
    subtitle: 'Azul abisal, índigo, fucsia y estrella cian',
    colors: ['#4F46E5', '#8B5CF6', '#EC4899', '#38BDF8'],
    glowColor: 'rgba(139, 92, 246, 0.88)',
    secondaryGlow: 'rgba(56, 189, 248, 0.76)',
  },
  {
    id: 'bioluminescent',
    name: 'Bioluminiscente',
    subtitle: 'Verde fosfo, cian profundo y azul neón',
    colors: ['#22C55E', '#00F5D4', '#0EA5E9', '#A3E635'],
    glowColor: 'rgba(0, 245, 212, 0.88)',
    secondaryGlow: 'rgba(163, 230, 53, 0.78)',
  },
  {
    id: 'holo-peach',
    name: 'Durazno Tornasol',
    subtitle: 'Coral cálido, perla rosa, oro y lavanda',
    colors: ['#FB7185', '#FDBA74', '#FDE68A', '#C084FC'],
    glowColor: 'rgba(253, 186, 116, 0.85)',
    secondaryGlow: 'rgba(251, 113, 133, 0.75)',
  },
  {
    id: 'vaporwave-99',
    name: 'Vaporwave 99',
    subtitle: 'Magenta neón, cian láser, amarillo y púrpura',
    colors: ['#FF00A8', '#00F0FF', '#FFEE00', '#7C3AED'],
    glowColor: 'rgba(255, 0, 168, 0.9)',
    secondaryGlow: 'rgba(0, 240, 255, 0.8)',
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidiana Oro',
    subtitle: 'Oro puro, ámbar, champán y azul diamante',
    colors: ['#FACC15', '#F59E0B', '#FEF9C3', '#38BDF8'],
    glowColor: 'rgba(250, 204, 21, 0.88)',
    secondaryGlow: 'rgba(56, 189, 248, 0.72)',
  },
  {
    id: 'magia-arcana',
    name: 'Magia Arcana',
    subtitle: 'Amatista hechizo, oro astral, turquesa y rosa hada',
    colors: ['#C084FC', '#FACC15', '#2DD4BF', '#F472B6'],
    glowColor: 'rgba(192, 132, 252, 0.9)',
    secondaryGlow: 'rgba(250, 204, 21, 0.78)',
  },
  {
    id: 'naturaleza-magica',
    name: 'Naturaleza Mágica',
    subtitle: 'Esmeralda bosque, brote neón, rocío cian y luciérnaga',
    colors: ['#34D399', '#A3E635', '#22D3EE', '#FDE047'],
    glowColor: 'rgba(52, 211, 153, 0.88)',
    secondaryGlow: 'rgba(253, 224, 71, 0.75)',
  },
  {
    id: 'cosmos-nebulosa',
    name: 'Cosmos Nebulosa',
    subtitle: 'Índigo profundo, supernova magenta, cian astral y estrella',
    colors: ['#6366F1', '#E879F9', '#38BDF8', '#F8FAFC'],
    glowColor: 'rgba(232, 121, 249, 0.9)',
    secondaryGlow: 'rgba(56, 189, 248, 0.8)',
  },
  {
    id: 'luz-cristal-pura',
    name: 'Luz Cristal Pura',
    subtitle: 'Luz blanca transparente, prisma hielo, menta y nácar',
    colors: ['#FFFFFF', '#E0F2FE', '#CCFBF1', '#FAE8FF'],
    glowColor: 'rgba(255, 255, 255, 0.88)',
    secondaryGlow: 'rgba(224, 242, 254, 0.78)',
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
  {
    id: 'starfield',
    name: 'Lluvia estelar',
    description: 'Micro-estrellas fugaces viajando en diagonal detrás del cristal.',
  },
  {
    id: 'heartbeat',
    name: 'Onda cardíaca',
    description: 'Pulso de electrocardiograma neón cruzando horizontalmente al teclear.',
  },
  {
    id: 'vortex',
    name: 'Vórtice espiral',
    description: 'Brazos de luz girando suavemente desde el centro del teclado.',
  },
  {
    id: 'confetti',
    name: 'Diamantes prisma',
    description: 'Micro-rombos iridiscentes flotando y cayendo tras el cristal.',
  },
  {
    id: 'equalizer',
    name: 'Ecualizador neón',
    description: 'Barras espectrales dinámicas bailando bajo las teclas.',
  },
  {
    id: 'warp',
    name: 'Salto hiperespacial',
    description: 'Haces de velocidad radial proyectados hacia afuera del centro.',
  },
  {
    id: 'halo-orbit',
    name: 'Órbita doble',
    description: 'Dos satélites tornasol recorriendo el perímetro en sentido opuesto.',
  },
  {
    id: 'prism-wave',
    name: 'Onda sinusoidal',
    description: 'Cresta fluida de espectro arcoíris ondulando por todo el panel.',
  },
  {
    id: 'magic-runes',
    name: 'Textura Magia Arcana',
    description: 'Aros de runas geométricas y chispas áureas girando bajo las teclas.',
  },
  {
    id: 'enchanted-spores',
    name: 'Textura Naturaleza Mágica',
    description: 'Esporas bioluminiscentes y destellos de bosque encantado flotando.',
  },
  {
    id: 'cosmos-nebula',
    name: 'Textura Cosmos Nebulosa',
    description: 'Velos de nebulosa espacial, constelaciones y estrellas fugaces en vivo.',
  },
  {
    id: 'caustic-glass',
    name: 'Textura Luz Transparente',
    description: 'Cáusticas de luz líquida y reflejos transparentes sobre vidrio puro.',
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
    id: 'bosque-magico',
    name: 'Bosque Mágico',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 25% 22%, rgba(52, 211, 153, 0.28), transparent 46%), radial-gradient(circle at 80% 70%, rgba(250, 204, 21, 0.22), transparent 48%), linear-gradient(165deg, #041712 0%, #0A2920 50%, #071318 100%)',
  },
  {
    id: 'cosmos-profundo',
    name: 'Cosmos Nebulosa',
    isLight: false,
    backgroundStyle:
      'radial-gradient(circle at 72% 24%, rgba(232, 121, 249, 0.30), transparent 48%), radial-gradient(circle at 24% 72%, rgba(56, 189, 248, 0.28), transparent 52%), linear-gradient(160deg, #050514 0%, #170B2E 52%, #090D1F 100%)',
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
      'linear-gradient(rgba(255,255,255,0.07) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.07) 1px, transparent 1px), radial-gradient(circle at 50% 60%, rgba(0, 229, 255, 0.2), transparent 60%), linear-gradient(#0B0F17, #0B0F17)',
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
  {
    id: 'magia',
    indexLabel: 'Tema 05',
    name: 'Magia Arcana',
    subtitle: 'Runas místicas translúcidas con chispas doradas',
    description:
      'Estilo encantado con halos amatista y círculos rúnicos que giran suavemente al escribir, liberando destellos dorados tras cada tecla.',
    materialNote: 'Cuarzo místico claro (11% opacidad) con doble destello astral.',
    opticsNote: 'Textura Magia Arcana combinada con chispas estelares.',
    hapticNote: 'Resorte Cristal · 190 Hz preciso y ligero.',
    imageAlt: 'Plano vectorial de teclado estilo Magia Arcana con runas luminosas',
    keyShape: 'arcane-rune',
    specs: {
      transparency: '89%',
      refraction: '1.61 nD',
      frequency: '190 Hz',
      latency: '11 ms',
    },
    defaultConfig: {
      keyShape: 'arcane-rune',
      paletteId: 'magia-arcana',
      effectId: 'magic-runes',
      activeEffects: ['magic-runes', 'spark', 'ripple'],
      hapticId: 'crystal',
      wallpaperId: 'cosmos-profundo',
      keyOpacity: 11,
      glassBlur: 9,
      borderThickness: 1.5,
      specularHighlight: 54,
      keyGap: 6,
      cornerRadius: 12,
      lightBrightness: 96,
      colorIntensity: 92,
      glowRadius: 22,
      iridescentSpeed: 6,
      sparkCount: 8,
      pressDepth: 91,
      reboundMs: 115,
      hapticIntensity: 80,
    },
  },
  {
    id: 'cristal-luz',
    indexLabel: 'Tema 06',
    name: 'Cristal Luz Pura',
    subtitle: 'Transparente con luces y refracción cáustica',
    description:
      'Transparencia cristalina extrema (4% de velo) atravesada por cáusticas de luz blanca y haces prismáticos que dejan ver íntegro cualquier fondo.',
    materialNote: 'Vidrio puro sin tinte oscuro (4% opacidad) y brillo especular alto.',
    opticsNote: 'Textura Luz Transparente con cáusticas acuáticas y destellos blancos.',
    hapticNote: 'Nítido Mecánico · 145 Hz claro sobre cristal.',
    imageAlt: 'Plano vectorial de teclado transparente con luces cáusticas puras',
    keyShape: 'pure-lumen',
    specs: {
      transparency: '96%',
      refraction: '1.46 nD',
      frequency: '145 Hz',
      latency: '8 ms',
    },
    defaultConfig: {
      keyShape: 'pure-lumen',
      paletteId: 'luz-cristal-pura',
      effectId: 'caustic-glass',
      activeEffects: ['caustic-glass', 'ripple'],
      hapticId: 'mechanical',
      keyOpacity: 4,
      glassBlur: 5,
      borderThickness: 1.3,
      specularHighlight: 78,
      keyGap: 6,
      cornerRadius: 13,
      lightBrightness: 100,
      colorIntensity: 78,
      glowRadius: 20,
      iridescentSpeed: 5,
      sparkCount: 6,
      pressDepth: 92,
      reboundMs: 105,
      hapticIntensity: 76,
    },
  },
  {
    id: 'naturaleza',
    indexLabel: 'Tema 07',
    name: 'Naturaleza Mágica',
    subtitle: 'Rocío botánico transparente y esporas de luz',
    description:
      'Gotas cristalinas de bosque encantado con reflejos esmeralda, rocío turquesa y esporas bioluminiscentes flotando detrás del teclado.',
    materialNote: 'Gota orgánica (12% opacidad) con contorno suave de rocío vivo.',
    opticsNote: 'Textura Naturaleza Mágica con luciérnagas y esporas brillantes.',
    hapticNote: 'Suave Burbuja · 65 Hz fluido y orgánico.',
    imageAlt: 'Plano vectorial de teclado estilo Naturaleza Mágica bioluminiscente',
    keyShape: 'nature-dew',
    specs: {
      transparency: '88%',
      refraction: '1.50 nD',
      frequency: '65 Hz',
      latency: '14 ms',
    },
    defaultConfig: {
      keyShape: 'nature-dew',
      paletteId: 'naturaleza-magica',
      effectId: 'enchanted-spores',
      activeEffects: ['enchanted-spores', 'fireflies', 'ripple'],
      hapticId: 'soft',
      wallpaperId: 'bosque-magico',
      keyOpacity: 12,
      glassBlur: 11,
      borderThickness: 1.4,
      specularHighlight: 58,
      keyGap: 6,
      cornerRadius: 17,
      lightBrightness: 94,
      colorIntensity: 90,
      glowRadius: 20,
      iridescentSpeed: 5,
      sparkCount: 7,
      pressDepth: 93,
      reboundMs: 145,
      hapticIntensity: 72,
    },
  },
  {
    id: 'cosmos',
    indexLabel: 'Tema 08',
    name: 'Cosmos Nebulosa',
    subtitle: 'Galaxia profunda, estrellas fugaces y polvo estelar',
    description:
      'Teclas espaciales transparentes con brillo de nebulosa violeta-cian, constelaciones vivas y estelas estelares al deslizar el dedo.',
    materialNote: 'Cristal espacial (13% velo) con destello supernova en bordes.',
    opticsNote: 'Textura Cosmos Nebulosa con lluvia estelar y rastro prismático.',
    hapticNote: 'Pulso Doble · 110 Hz cósmico de precisión.',
    imageAlt: 'Plano vectorial de teclado estilo Cosmos Nebulosa galáctico',
    keyShape: 'cosmos-nebula',
    specs: {
      transparency: '87%',
      refraction: '1.66 nD',
      frequency: '110 Hz',
      latency: '18 ms',
    },
    defaultConfig: {
      keyShape: 'cosmos-nebula',
      paletteId: 'cosmos-nebulosa',
      effectId: 'cosmos-nebula',
      activeEffects: ['cosmos-nebula', 'starfield', 'trail'],
      hapticId: 'double',
      wallpaperId: 'cosmos-profundo',
      keyOpacity: 13,
      glassBlur: 10,
      borderThickness: 1.5,
      specularHighlight: 62,
      keyGap: 6,
      cornerRadius: 10,
      lightBrightness: 98,
      colorIntensity: 95,
      glowRadius: 24,
      iridescentSpeed: 7,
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
  keyboardBottomOffsetPx: 0,
  keyboardAlign: 'center',
  paletteId: 'prisma-clasico',
  customAccentHex: '#00E5FF',
  useCustomColor: false,
  lightBlendMode: 'normal',
  gradientDirection: 'diagonal',
  effectId: 'kaleidoscope',
  activeEffects: ['kaleidoscope', 'ripple'],
  hapticId: 'crystal',
  wallpaperId: 'whatsapp',
  languageId: 'es',
  koDialect: 'all',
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
  showNumberHints: true,
  showTopStrip: true,
  showKeyPopup: true,
  showSuggestions: true,
  autoCapitalize: true,
  doubleSpacePeriod: true,
  glideTyping: true,
  swipeDeleteWords: true,
  oneHandedMode: 'off',
};
