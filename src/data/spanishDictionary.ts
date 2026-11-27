export const SPANISH_ACCENTS: Record<string, string[]> = {
  A: ['Á', 'À', 'Ä', 'Â', 'Ã'],
  E: ['É', 'È', 'Ë', 'Ê'],
  I: ['Í', 'Ì', 'Ï', 'Î'],
  O: ['Ó', 'Ò', 'Ö', 'Ô', 'Õ'],
  U: ['Ú', 'Ü', 'Ù', 'Û'],
  N: ['Ñ'],
  C: ['Ç'],
  '.': [',', '?', '!', '¿', '¡', ':', ';'],
};

const SPANISH_VOCAB = [
  'hola',
  'hoy',
  'hora',
  'hacer',
  'hermoso',
  'háptico',
  'háptica',
  'teclado',
  'tecla',
  'transparente',
  'transparencia',
  'tornasol',
  'táctil',
  'teléfono',
  'texto',
  'tiempo',
  'todo',
  'tengo',
  'luz',
  'luces',
  'luminoso',
  'lindo',
  'luego',
  'lista',
  'brillo',
  'brillante',
  'bueno',
  'buenos',
  'buenas',
  'boceto',
  'bocetos',
  'cristal',
  'colores',
  'color',
  'como',
  'cuando',
  'con',
  'celular',
  'cerca',
  'efecto',
  'efectos',
  'escritura',
  'escribir',
  'estoy',
  'está',
  'estilo',
  'estrella',
  'prisma',
  'prismático',
  'prueba',
  'probando',
  'puede',
  'para',
  'pero',
  'pantalla',
  'pulso',
  'vibración',
  'vidrio',
  'vista',
  'vamos',
  'noche',
  'nuevo',
  'nítido',
  'aurora',
  'activo',
  'ahora',
  'aquí',
  'agua',
  'óptico',
  'ópalo',
  'onda',
  'oscuro',
  'gracias',
  'genial',
  'google',
  'diseño',
  'dinámico',
  'dinámicos',
  'días',
  'donde',
  'mejor',
  'mensaje',
  'mucho',
  'móvil',
  'más',
  'qué',
  'quiero',
  'queda',
  'rápido',
  'reflejo',
  'respuesta',
  'súper',
  'suave',
  'siempre',
  'solo',
  'favor',
  'fácil',
  'fondo',
  'forma',
];

const NEXT_WORD_MAP: Record<string, [string, string, string]> = {
  hola: ['¿cómo', 'buenos', 'qué'],
  buenos: ['días', 'momentos', 'resultados'],
  buenas: ['tardes', 'noches', 'ideas'],
  teclado: ['transparente', 'tornasol', 'móvil'],
  luz: ['tornasol', 'brillante', 'dinámica'],
  luces: ['brillantes', 'tornasol', 'de'],
  colores: ['tornasol', 'brillantes', 'vivos'],
  respuesta: ['háptica', 'táctil', 'rápida'],
  efectos: ['dinámicos', 'visuales', 'luminosos'],
  cristal: ['transparente', 'biselado', 'líquido'],
  probando: ['el', 'este', 'la'],
  el: ['teclado', 'brillo', 'efecto'],
  la: ['luz', 'respuesta', 'pantalla'],
  con: ['luz', 'colores', 'respuesta'],
  de: ['cristal', 'google', 'colores'],
};

const DEFAULT_SUGGESTIONS: [string, string, string] = ['Hola', 'Teclado', 'Tornasol'];

export function getSpanishSuggestions(text: string): [string, string, string] {
  const trimmedEnd = text.endsWith(' ');
  const tokens = text.trim().toLowerCase().split(/\s+/).filter(Boolean);

  if (tokens.length === 0) {
    return DEFAULT_SUGGESTIONS;
  }

  const lastWord = tokens[tokens.length - 1];

  if (trimmedEnd) {
    if (NEXT_WORD_MAP[lastWord]) {
      return NEXT_WORD_MAP[lastWord];
    }
    return ['transparente', 'tornasol', 'háptico'];
  }

  const matches = SPANISH_VOCAB.filter(
    (w) => w.startsWith(lastWord) && w !== lastWord
  ).slice(0, 3);

  if (matches.length === 3) {
    return [matches[0], matches[1], matches[2]];
  }

  const fallbackPool = ['transparente', 'tornasol', 'háptico', 'cristal', 'brillante'];
  const filled = [...matches];
  for (const item of fallbackPool) {
    if (filled.length >= 3) break;
    if (!filled.includes(item) && item !== lastWord) {
      filled.push(item);
    }
  }

  return [
    filled[0] ?? 'teclado',
    filled[1] ?? 'tornasol',
    filled[2] ?? 'háptico',
  ];
}

export interface EmojiGroup {
  label: string;
  items: string[];
}

export const EMOJI_GROUPS: EmojiGroup[] = [
  {
    label: 'Frecuentes',
    items: ['✨', '🌈', '💎', '🔥', '👍', '🙌', '😍', '🤩', '⚡', '💫', '📱', '⌨️'],
  },
  {
    label: 'Luz y Color',
    items: ['🔮', '🌟', '☀️', '🌙', '🌊', '💠', '🫧', '🪩', '🎨', '💡', '🔦', '🎆'],
  },
  {
    label: 'Expresiones',
    items: ['😀', '😄', '😁', '😉', '😎', '🥳', '🤔', '😮', '😌', '🙏', '👏', '❤️'],
  },
];
