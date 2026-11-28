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

export function stripAccents(str: string): string {
  return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
}

export const SPANISH_VOCAB = [
  // A
  'a', 'abajo', 'abrir', 'acá', 'acaso', 'acción', 'aceptar', 'acerca', 'activo', 'actual', 'acuerdo',
  'adelante', 'además', 'adiós', 'agua', 'ahora', 'aire', 'al', 'alcanzar', 'alegría', 'algo', 'alguien',
  'algún', 'allá', 'allí', 'alma', 'alto', 'amarillo', 'ambiente', 'ambos', 'amiga', 'amigo', 'amigos',
  'amor', 'amplio', 'andar', 'animal', 'animales', 'antes', 'año', 'años', 'apagar', 'aparecer', 'apenas',
  'aplicación', 'apoyo', 'aprender', 'aquí', 'araña', 'árbol', 'archivo', 'arcoíris', 'arena', 'arriba',
  'arte', 'así', 'asunto', 'atención', 'atrás', 'aún', 'aunque', 'aurora', 'auto', 'aventura', 'ayer',
  'ayuda', 'ayudar', 'azul',
  // B
  'bajar', 'bajo', 'banco', 'baño', 'barco', 'barra', 'base', 'bastante', 'bebé', 'belleza', 'beso',
  'bien', 'blanco', 'boca', 'boceto', 'bocetos', 'bonita', 'bonito', 'borrar', 'bosque', 'brazo', 'breve',
  'brillante', 'brillo', 'buen', 'buena', 'buenas', 'bueno', 'buenos', 'buscar',
  // C
  'caballo', 'cabeza', 'cada', 'caer', 'café', 'caja', 'calidad', 'calle', 'calma', 'calor', 'cama',
  'cambiar', 'cambio', 'caminar', 'camino', 'camisa', 'campo', 'canción', 'cantar', 'cantidad', 'cara',
  'carácter', 'caracteres', 'carga', 'carne', 'caro', 'carro', 'carta', 'casa', 'casi', 'caso', 'causa',
  'celular', 'cena', 'centro', 'cerca', 'cerrar', 'chica', 'chico', 'cielo', 'cien', 'ciento', 'cierto',
  'cinco', 'cine', 'ciudad', 'claro', 'clase', 'clave', 'clima', 'coche', 'cocina', 'código', 'coger',
  'color', 'colores', 'combinación', 'comer', 'comida', 'como', 'cómo', 'compañero', 'compartir',
  'completo', 'comprar', 'comprender', 'común', 'con', 'conocer', 'conseguir', 'consejo', 'contar',
  'contento', 'contestar', 'contigo', 'continuar', 'contra', 'control', 'corazón', 'correr', 'correo',
  'cortar', 'corto', 'cosa', 'cosas', 'costa', 'crear', 'crecer', 'creer', 'cristal', 'cual', 'cuál',
  'cualquier', 'cuando', 'cuándo', 'cuanto', 'cuánto', 'cuarto', 'cuatro', 'cubrir', 'cuenta', 'cuento',
  'cuerpo', 'cuidado', 'culpa', 'cultura', 'cumplir', 'curso',
  // D
  'dar', 'datos', 'de', 'debajo', 'deber', 'decidir', 'decir', 'dedo', 'dejar', 'del', 'delante',
  'demás', 'demasiado', 'dentro', 'deporte', 'derecha', 'derecho', 'desaparecer', 'descansar',
  'descargar', 'escribir', 'desde', 'desear', 'deseo', 'despacio', 'despertar', 'después', 'destino',
  'detrás', 'devolver', 'día', 'días', 'dibujar', 'dibujo', 'diciembre', 'diez', 'diferencia',
  'diferente', 'difícil', 'dinámico', 'dinámicos', 'dinero', 'dios', 'dirección', 'directo', 'diseñar',
  'diseño', 'disfrutar', 'distancia', 'divertido', 'doble', 'doctor', 'documento', 'dolor', 'domingo',
  'donde', 'dónde', 'dormir', 'dos', 'duda', 'dulce', 'durante', 'durar', 'duro',
  // E
  'echar', 'edad', 'efecto', 'efectos', 'ejemplo', 'ejercicio', 'el', 'él', 'elegir', 'elemento',
  'ella', 'ellas', 'ellos', 'empezar', 'empleo', 'empresa', 'en', 'encantar', 'encima', 'encontrar',
  'energía', 'enero', 'enfermo', 'enorme', 'enseñar', 'entender', 'entero', 'entonces', 'entrar',
  'entre', 'entregar', 'enviar', 'época', 'equipo', 'error', 'esa', 'ese', 'eso', 'espacio', 'espalda',
  'español', 'especial', 'espejo', 'esperanza', 'esperar', 'espero', 'espíritu', 'esta', 'está',
  'estado', 'están', 'estar', 'estas', 'este', 'estilo', 'esto', 'estos', 'estoy', 'estrella', 'estudiar',
  'estudio', 'etapa', 'europa', 'evento', 'evitar', 'exacto', 'examen', 'existir', 'éxito', 'experiencia',
  'explicar', 'exportar', 'expresión', 'extraño',
  // F
  'fácil', 'falta', 'faltar', 'familia', 'famoso', 'fantástico', 'favor', 'favorito', 'febrero',
  'fecha', 'felicidad', 'feliz', 'feo', 'fiesta', 'figura', 'fijar', 'fin', 'final', 'firme', 'flor',
  'flotante', 'flotar', 'fondo', 'forma', 'formar', 'foto', 'fotos', 'frase', 'frecuencia', 'frente',
  'frío', 'fruta', 'fuego', 'fuente', 'fuera', 'fuerte', 'fuerza', 'funciona', 'funcionar', 'fútbol',
  'futuro',
  // G
  'galería', 'ganar', 'ganas', 'gato', 'general', 'genial', 'gente', 'gesto', 'gestos', 'gigante',
  'girar', 'globo', 'gobierno', 'golpe', 'google', 'gordo', 'grabar', 'gracias', 'grado', 'gran',
  'grande', 'grandes', 'gris', 'gritar', 'grupo', 'guapo', 'guardar', 'guerra', 'guía', 'gustar', 'gusto',
  // H
  'haber', 'habilidad', 'habitación', 'hablar', 'hacer', 'hacia', 'hallar', 'hambre', 'háptica', 'háptico',
  'hasta', 'hay', 'hecho', 'helado', 'hermana', 'hermano', 'hermosa', 'hermoso', 'hielo', 'hija', 'hijo',
  'historia', 'hogar', 'hoja', 'hola', 'hombre', 'hombro', 'hora', 'horas', 'hoy', 'huella', 'humano',
  'humo',
  // I
  'idea', 'ideas', 'idioma', 'idiomas', 'iglesia', 'igual', 'imagen', 'imágenes', 'imaginar', 'importa',
  'importante', 'importar', 'imposible', 'incluir', 'increíble', 'indicar', 'información', 'inicio',
  'instante', 'intentar', 'interés', 'interesante', 'internet', 'invierno', 'invitar', 'ir', 'isla',
  'izquierda',
  // J
  'jamás', 'jardín', 'jefe', 'joven', 'juego', 'juegos', 'jueves', 'jugador', 'jugar', 'juicio', 'julio',
  'junio', 'junto', 'juntos', 'justo',
  // K
  'karaoke', 'kilo', 'kilómetro', 'kiwis',
  // L
  'la', 'labio', 'lado', 'lago', 'largo', 'lástima', 'lavar', 'lección', 'leche', 'leer', 'lejos',
  'lengua', 'lenguaje', 'lento', 'letra', 'letras', 'levantar', 'ley', 'libertad', 'libre', 'libro',
  'líder', 'ligero', 'limpiar', 'limpio', 'linda', 'lindo', 'línea', 'lista', 'listo', 'llamar', 'llave',
  'llegar', 'llenar', 'lleno', 'llevar', 'llorar', 'llover', 'lluvia', 'lo', 'loco', 'lograr', 'luchar',
  'luego', 'lugar', 'luminoso', 'luna', 'lunes', 'luz', 'luces',
  // M
  'madre', 'maestro', 'magia', 'mágico', 'mal', 'malo', 'mamá', 'mandar', 'manera', 'mano', 'manos',
  'mantener', 'mañana', 'mapa', 'máquina', 'mar', 'maravilla', 'marcar', 'marcha', 'marido', 'martes',
  'marzo', 'más', 'masa', 'matar', 'materia', 'material', 'máximo', 'mayo', 'mayor', 'mayoría', 'me',
  'media', 'medida', 'medio', 'mejor', 'mejorar', 'memoria', 'menor', 'menos', 'mensaje', 'mensajes',
  'mente', 'mentira', 'menudo', 'mercado', 'merecer', 'mes', 'mesa', 'meses', 'meta', 'meter', 'metro',
  'mi', 'miedo', 'miembro', 'mientras', 'miércoles', 'mil', 'millón', 'mínimo', 'minuto', 'minutos',
  'mío', 'mirar', 'mismo', 'mitad', 'modo', 'molestar', 'momento', 'moneda', 'montaña', 'montón',
  'morado', 'morir', 'mostrar', 'motivo', 'mover', 'móvil', 'movimiento', 'mucha', 'muchas', 'mucho',
  'muchos', 'muerte', 'mujer', 'mundo', 'música', 'muy',
  // N
  'nacer', 'nada', 'nadie', 'naranja', 'nariz', 'nativo', 'naturaleza', 'natural', 'navegador', 'necesario',
  'necesidad', 'necesitar', 'negar', 'negocio', 'negro', 'neón', 'nervioso', 'nieve', 'ningún', 'ninguno',
  'niña', 'niño', 'niños', 'nítido', 'nivel', 'no', 'noche', 'noches', 'nombre', 'normal', 'norte',
  'nos', 'nosotros', 'nota', 'notar', 'noticia', 'noviembre', 'nube', 'nuestro', 'nueva', 'nueve',
  'nuevo', 'número', 'números', 'nunca',
  // Ñ
  'ñame', 'ñandú', 'ñoño',
  // O
  'o', 'objeto', 'obligar', 'obra', 'observar', 'obtener', 'ocasión', 'ocho', 'octubre', 'ocultar',
  'ocupar', 'ocurrir', 'oeste', 'oficina', 'ofrecer', 'oído', 'oír', 'ojalá', 'ojo', 'ojos', 'ola',
  'oler', 'olor', 'olvidar', 'olvido', 'onda', 'ondas', 'ópalo', 'opción', 'operación', 'opinión',
  'oportunidad', 'óptico', 'orden', 'ordenar', 'oreja', 'organizar', 'origen', 'oro', 'oscuro', 'otoño',
  'otra', 'otro', 'otros',
  // P
  'paciente', 'padre', 'padres', 'pagar', 'página', 'país', 'pájaro', 'palabra', 'palabras', 'paleta',
  'pan', 'pantalla', 'pantalón', 'papá', 'papel', 'paquete', 'par', 'para', 'parar', 'parecer', 'pared',
  'pareja', 'parque', 'parte', 'participar', 'partido', 'partir', 'pasado', 'pasar', 'pasear', 'paso',
  'paz', 'pecho', 'pedir', 'pegar', 'película', 'peligro', 'pelo', 'pelota', 'pena', 'pensar', 'peor',
  'pequeño', 'perder', 'perdón', 'perfecto', 'periódico', 'permitir', 'pero', 'perro', 'persona',
  'personas', 'pesar', 'peso', 'pez', 'pie', 'piedra', 'piel', 'pierna', 'pieza', 'pintar', 'piso',
  'placer', 'plan', 'planeta', 'plano', 'planta', 'plata', 'plato', 'playa', 'plaza', 'pluma', 'pobre',
  'poco', 'poder', 'poema', 'policía', 'política', 'poner', 'por', 'porque', 'porqué', 'posible',
  'posición', 'práctica', 'precio', 'preciso', 'predicción', 'preferir', 'pregunta', 'preguntar',
  'premio', 'preocupar', 'preparar', 'presentar', 'presente', 'presidente', 'presión', 'prestar',
  'primavera', 'primer', 'primera', 'primero', 'primo', 'principal', 'principio', 'prisa', 'prisma',
  'prismático', 'privacidad', 'probar', 'probando', 'problema', 'proceso', 'producir', 'producto',
  'profesor', 'profundo', 'programa', 'prometer', 'pronto', 'propio', 'proteger', 'próximo', 'proyecto',
  'prueba', 'público', 'pueblo', 'puede', 'puedo', 'puerta', 'puerto', 'pues', 'puesto', 'pulso', 'punto',
  'puro',
  // Q
  'que', 'qué', 'quedar', 'quedarse', 'querer', 'quien', 'quiero', 'quieres', 'quiere', 'quién', 'queso', 'quieto', 'quince', 'quitar',
  'quizá', 'quizás',
  // R
  'radio', 'rama', 'rápido', 'raro', 'rato', 'ratón', 'rayo', 'razón', 'real', 'realidad', 'realizar',
  'recibir', 'reciente', 'recoger', 'recomendar', 'reconocer', 'recordar', 'recorrer', 'recuerdo',
  'red', 'redes', 'reducir', 'referir', 'reflejo', 'regalo', 'región', 'regla', 'regresar', 'reír',
  'relación', 'reloj', 'remedio', 'repetir', 'representar', 'resolver', 'respetar', 'respirar',
  'responder', 'respuesta', 'resto', 'resultado', 'reunión', 'revisar', 'rey', 'rico', 'río', 'riqueza',
  'risa', 'ritmo', 'robar', 'rodear', 'rodilla', 'rojo', 'romper', 'ropa', 'rosa', 'rostro', 'roto',
  'rueda', 'ruido', 'rumbo',
  // S
  'sábado', 'saber', 'sabor', 'sacar', 'sala', 'salida', 'salir', 'saltar', 'salud', 'saludar', 'saludo',
  'salvar', 'sangre', 'sano', 'santo', 'se', 'secar', 'seco', 'secreto', 'sector', 'seguir', 'según',
  'segundo', 'seguridad', 'seguro', 'seis', 'semana', 'semejante', 'señal', 'señalar', 'señor', 'señora',
  'sensación', 'sentar', 'sentido', 'sentir', 'separar', 'septiembre', 'ser', 'serie', 'serio', 'servicio',
  'servir', 'sesión', 'si', 'sí', 'siempre', 'siete', 'siglo', 'significar', 'siguiente', 'silencio',
  'silla', 'símbolo', 'simple', 'sin', 'sino', 'sistema', 'sitio', 'situación', 'sobre', 'social',
  'sociedad', 'sol', 'solamente', 'soldado', 'soledad', 'soler', 'solo', 'sólo', 'solución', 'sombra',
  'sombras', 'somos', 'sonar', 'sonido', 'sonreír', 'sonrisa', 'soñar', 'sopa', 'sorpresa', 'sostener',
  'soy', 'su', 'suave', 'subir', 'suceder', 'suelo', 'sueño', 'suerte', 'suficiente', 'sufrir',
  'sugerencia', 'sugerencias', 'suma', 'súper', 'superar', 'superior', 'suponer', 'supuesto', 'sur',
  'surgir', 'sustancia', 'suyo',
  // T
  'tabla', 'táctil', 'tal', 'talla', 'taller', 'tamaño', 'también', 'tampoco', 'tan', 'tanto', 'tapa',
  'tardar', 'tarde', 'tardes', 'tarea', 'tarjeta', 'taza', 'te', 'té', 'teatro', 'tecla', 'teclado',
  'teclas', 'técnica', 'techo', 'teléfono', 'tema', 'temer', 'temprano', 'tender', 'tener', 'tengo',
  'tenis', 'teoría', 'tercer', 'tercero', 'terminar', 'término', 'ternura', 'terreno', 'terrible',
  'tesoro', 'texto', 'ti', 'tiempo', 'tienda', 'tiene', 'tienen', 'tienes', 'tierra', 'tío', 'tipo',
  'tirar', 'título', 'tocar', 'toda', 'todas', 'todavía', 'todo', 'todos', 'tomar', 'tono', 'tontería',
  'tope', 'toque', 'tornasol', 'torre', 'total', 'trabajar', 'trabajo', 'tradición', 'traer', 'tragar',
  'traje', 'tranquilo', 'transparencia', 'transparente', 'tratar', 'través', 'trazo', 'treinta', 'tren',
  'tres', 'triste', 'triunfo', 'trozo', 'tu', 'tú', 'tubo', 'turno', 'tuyo',
  // U
  'último', 'un', 'una', 'unas', 'único', 'unidad', 'unido', 'unión', 'unir', 'universo', 'uno', 'unos',
  'urgente', 'usar', 'uso', 'usted', 'ustedes', 'útil', 'utilizar', 'uva',
  // V
  'va', 'vacaciones', 'vacío', 'valer', 'valiente', 'valle', 'valor', 'vamos', 'van', 'varios', 'vas',
  'vaso', 'vaya', 'veces', 'vecino', 'vehículo', 'veinte', 'velocidad', 'vencer', 'vender', 'venir',
  'ventana', 'ver', 'verano', 'verdad', 'verde', 'vestido', 'vestir', 'vez', 'viajar', 'viaje',
  'vibración', 'vida', 'video', 'vidrio', 'viejo', 'viento', 'viernes', 'vista', 'visto', 'vivir',
  'vivo', 'volar', 'volver', 'vosotros', 'votar', 'voy', 'voz', 'vuelo', 'vuelta',
  // W
  'watt', 'web', 'wifi',
  // X
  'xenón', 'xilófono',
  // Y
  'y', 'ya', 'yate', 'yema', 'yo', 'yoga',
  // Z
  'zafiro', 'zapato', 'zona', 'zorro', 'zumbido',
];

const SPANISH_ABBREV: Record<string, string[]> = {
  qro: ['quiero', 'quiere', 'quieres'],
  cmo: ['cómo', 'como', 'camino'],
  xq: ['porque', 'porqué', 'para'],
  pq: ['porque', 'pequeño', 'paquete'],
  tqm: ['teclado', 'también', 'tranquilo'],
  tkm: ['teclado', 'también', 'tranquilo'],
  tmb: ['también', 'tampoco', 'tiempo'],
  msj: ['mensaje', 'mensajes', 'mejor'],
  tkl: ['teclado', 'teclas', 'tecla'],
  dnd: ['dónde', 'donde', 'dinero'],
  cnd: ['cuándo', 'cuando', 'canción'],
  bn: ['bueno', 'bien', 'buenas'],
  grc: ['gracias', 'grande', 'genial'],
  hls: ['hola', 'horas', 'hermosa'],
  hl: ['hola', 'hielo', 'hablar'],
  bns: ['buenos', 'buenas', 'bonitos'],
  trns: ['transparente', 'transparencia', 'tornasol'],
  trnsl: ['tornasol', 'transparente', 'tranquilo'],
  prq: ['porque', 'parque', 'porqué'],
  ntp: ['nosotros', 'nunca', 'natural'],
  vdd: ['verdad', 'vida', 'velocidad'],
  qtl: ['quitar', 'quieto', 'querer'],
};

const NEXT_WORD_MAP: Record<string, [string, string, string]> = {
  hola: ['amigos', 'buenos', 'qué'],
  buenos: ['días', 'momentos', 'resultados'],
  buenas: ['tardes', 'noches', 'ideas'],
  muchas: ['gracias', 'cosas', 'veces'],
  árbol: ['verde', 'grande', 'hermoso'],
  araña: ['pequeña', 'negra', 'tejiendo'],
  teclado: ['transparente', 'tornasol', 'móvil'],
  luz: ['tornasol', 'brillante', 'dinámica'],
  luces: ['brillantes', 'tornasol', 'neón'],
  colores: ['tornasol', 'brillantes', 'vivos'],
  respuesta: ['háptica', 'táctil', 'rápida'],
  efectos: ['dinámicos', 'visuales', 'luminosos'],
  cristal: ['transparente', 'biselado', 'líquido'],
  probando: ['este', 'ahora', 'nuevo'],
  el: ['teclado', 'árbol', 'brillo'],
  la: ['luz', 'araña', 'pantalla'],
  un: ['árbol', 'teclado', 'mensaje'],
  una: ['araña', 'foto', 'estrella'],
  con: ['luz', 'colores', 'respuesta'],
  de: ['cristal', 'colores', 'hoy'],
  quiero: ['escribir', 'ver', 'probar'],
  estoy: ['probando', 'escribiendo', 'feliz'],
  cómo: ['estás', 'funciona', 'sigue'],
  qué: ['tal', 'haces', 'bonito'],
  por: ['favor', 'eso', 'supuesto'],
  te: ['quiero', 'mando', 'gusta'],
  me: ['encanta', 'gusta', 'parece'],
};

const DEFAULT_SUGGESTIONS: [string, string, string] = ['Hola', 'Teclado', 'Gracias'];

function isOrderedSubsequence(pattern: string, target: string): boolean {
  if (!pattern || pattern.length > target.length) return false;
  let pi = 0;
  for (let i = 0; i < target.length && pi < pattern.length; i += 1) {
    if (target[i] === pattern[pi]) pi += 1;
  }
  return pi === pattern.length;
}

export function getSpanishSuggestions(text: string): [string, string, string] {
  const trimmedEnd = text.endsWith(' ');
  const tokens = text.trim().split(/\s+/).filter(Boolean);

  if (tokens.length === 0) {
    return DEFAULT_SUGGESTIONS;
  }

  const rawLast = tokens[tokens.length - 1];
  const lastClean = stripAccents(rawLast);

  if (trimmedEnd) {
    const mapped = NEXT_WORD_MAP[rawLast.toLowerCase()] ?? NEXT_WORD_MAP[lastClean];
    if (mapped) {
      return mapped;
    }
    return ['transparente', 'tornasol', 'genial'];
  }

  const preserveCap = rawLast[0] && rawLast[0] === rawLast[0].toUpperCase() && rawLast[0] !== rawLast[0].toLowerCase();

  // 1. Direct abbreviation/shortcut hits (e.g. "qro" -> "quiero", "tqm" -> "te quiero mucho")
  const abbrevHits = SPANISH_ABBREV[lastClean] ?? [];

  // 2. Prefix hits sorted progressively: closer/common lengths first as you add 1, 2, 3, 4 chars
  const starts = SPANISH_VOCAB.filter((w) => {
    const clean = stripAccents(w);
    return clean.startsWith(lastClean);
  }).sort((a, b) => {
    const ca = stripAccents(a);
    const cb = stripAccents(b);
    if (ca === lastClean && cb !== lastClean) return 1;
    if (cb === lastClean && ca !== lastClean) return -1;
    return a.length - b.length;
  });

  // 3. Ordered consonant/subsequence matches when prefix hits are few (e.g. "tkl" -> "teclado", "pp" -> "papá")
  const subseq =
    starts.length < 3 && lastClean.length >= 2
      ? SPANISH_VOCAB.filter((w) => {
          const clean = stripAccents(w);
          return clean[0] === lastClean[0] && !clean.startsWith(lastClean) && isOrderedSubsequence(lastClean, clean);
        }).sort((a, b) => a.length - b.length)
      : [];

  // 4. Contains exact substring or repeated-char subsequence anywhere (e.g. "rr" -> "carro", "oo" -> "color")
  const contains = SPANISH_VOCAB.filter((w) => {
    const clean = stripAccents(w);
    return !clean.startsWith(lastClean) && clean.includes(lastClean);
  });

  const subseqAnywhere =
    starts.length + subseq.length + contains.length < 3 && lastClean.length >= 2
      ? SPANISH_VOCAB.filter((w) => {
          const clean = stripAccents(w);
          return clean[0] !== lastClean[0] && !clean.includes(lastClean) && isOrderedSubsequence(lastClean, clean);
        }).sort((a, b) => a.length - b.length)
      : [];

  // 5. Initial-char fallback so doubled rare letters ("qq", "ww", "uu") always stay anchored to that letter
  const initialCharHits =
    starts.length + subseq.length + contains.length + subseqAnywhere.length < 3 && lastClean.length >= 1
      ? SPANISH_VOCAB.filter((w) => stripAccents(w).startsWith(lastClean[0]))
      : [];

  const merged = Array.from(
    new Set([...abbrevHits, ...starts, ...subseq, ...contains, ...subseqAnywhere, ...initialCharHits])
  );
  const fallbackPool = ['transparente', 'tornasol', 'háptico', 'cristal', 'brillante'];
  for (const item of fallbackPool) {
    if (merged.length >= 3) break;
    if (!merged.includes(item) && stripAccents(item) !== lastClean) {
      merged.push(item);
    }
  }

  const top3: [string, string, string] = [
    merged[0] ?? 'teclado',
    merged[1] ?? 'tornasol',
    merged[2] ?? 'gracias',
  ];

  if (preserveCap) {
    return [
      top3[0].charAt(0).toUpperCase() + top3[0].slice(1),
      top3[1].charAt(0).toUpperCase() + top3[1].slice(1),
      top3[2].charAt(0).toUpperCase() + top3[2].slice(1),
    ];
  }
  return top3;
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
  {
    label: 'Naturaleza y Animales',
    items: ['🌳', '🕷️', '🦋', '🐱', '🐶', '🌸', '🌺', '🍀', '❄️', '🍁', '🐬', '🦊'],
  },
];

export const KAOMOJI_DRAWINGS: string[] = [
  '(｡♥‿♥｡)',
  '✨(•̀ᴗ•́)و✨',
  'ʕ•ᴥ•ʔ',
  '(つ✧ω✧)つ',
  '★~(◠‿◕✿)',
  '¯\\_(ツ)_/¯',
  '(╯°□°)╯︵ ┻━┻',
  '♡(ŐωŐ人)',
  '⚡(ง •̀_•́)ง⚡',
  '(づ￣ ³￣)づ',
  '꧁✨VitroKey✨꧂',
  '✦═══◈═══✦',
];
