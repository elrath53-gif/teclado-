package com.vitrokey.keyboard.offline

import java.text.Normalizer
import kotlin.math.abs
import kotlin.math.min

enum class KeyKind { CHAR, SHIFT, BACKSPACE, MODE, EMOJI, GLOBE, SPACE, ENTER }

data class NativeKey(
    val id: String,
    val label: String,
    val value: String,
    val weight: Float = 1f,
    val kind: KeyKind = KeyKind.CHAR,
    val gridX: Float = 0f,
    val gridY: Float = 0f,
    val hint: String = ""
)

data class LanguageMeta(
    val id: String,
    val name: String,
    val spaceLabel: String
)

data class EmojiCategory(
    val id: String,
    val label: String,
    val emojis: List<String>
)

object VitroKeyLanguages {
    val all = listOf(
        LanguageMeta("es", "Español", "Español"),
        LanguageMeta("en", "English", "English"),
        LanguageMeta("zh-cn", "简体中文", "拼音 · 简体"),
        LanguageMeta("zh-tw", "繁體中文 (台灣)", "台灣 · 繁體"),
        LanguageMeta("ja", "日本語", "日本語"),
        LanguageMeta("ko", "한국어", "한국어"),
        LanguageMeta("th", "ภาษาไทย", "ไทย")
    )

    val koDialects = listOf(
        "all" to "Todos (Mixto)",
        "seoul" to "Seúl (서울)",
        "busan" to "Busan (부산)",
        "jeju" to "Jeju (제주)"
    )

    val emojiCategories = listOf(
        EmojiCategory(
            id = "faces",
            label = "Caras",
            emojis = listOf("😀", "😂", "🥰", "😍", "🤩", "😎", "🥳", "😭", "🤯", "🥺", "😴", "🤍")
        ),
        EmojiCategory(
            id = "neon",
            label = "Neón",
            emojis = listOf("✨", "💎", "🔥", "⚡", "🌈", "🩵", "💜", "💫", "🔮", "🪩", "🎇", "🌟")
        ),
        EmojiCategory(
            id = "gestures",
            label = "Gestos",
            emojis = listOf("👍", "👏", "🙌", "🙏", "🤝", "✌️", "🫶", "👌", "💪", "🫡", "👋", "🎉")
        ),
        EmojiCategory(
            id = "nature",
            label = "Mundo",
            emojis = listOf("🌸", "🌺", "🌙", "☀️", "🌊", "🦋", "🐈", "☕", "🎵", "📸", "🚀", "🏆")
        )
    )

    val kaomojiDrawings = listOf(
        "(ﾉ◕ヮ◕)ﾉ*:･ﾟ✧",
        "(づ｡◕‿‿◕｡)づ",
        "ʕ•ᴥ•ʔ",
        "(✧ω✧)",
        "(っ˘ω˘ς)",
        "(=^･ω･^=)",
        "(ง •̀_•́)ง",
        "(☆▽☆)",
        "¯\\_(ツ)_/¯",
        "(♡˙︶˙♡)",
        "٩(◕‿◕｡)۶",
        "(⌐■_■)"
    )

    private val spanishVocab = listOf(
        "a", "abajo", "abrir", "acá", "acción", "aceptar", "activo", "actual", "acuerdo", "adelante", "además", "adiós",
        "agua", "ahora", "aire", "alegría", "algo", "alguien", "algún", "allá", "allí", "alma", "alto", "amarillo",
        "amiga", "amigo", "amigos", "amor", "animal", "antes", "año", "años", "apagar", "aparecer", "aplicación",
        "aprender", "aquí", "araña", "árbol", "archivo", "arcoíris", "arena", "arriba", "arte", "así", "atención",
        "atrás", "aunque", "aurora", "auto", "aventura", "ayer", "ayuda", "ayudar", "azul",
        "bajar", "bajo", "baño", "barra", "bastante", "bebé", "belleza", "beso", "bien", "blanco", "boca",
        "boceto", "bocetos", "bonita", "bonito", "borrar", "bosque", "brazo", "brillante", "brillo", "buen",
        "buena", "buenas", "bueno", "buenos", "buscar",
        "caballo", "cabeza", "cada", "café", "caja", "calidad", "calle", "calma", "calor", "cama", "cambiar",
        "cambio", "caminar", "camino", "campo", "canción", "cantar", "cara", "carácter", "caracteres", "carro",
        "carta", "casa", "casi", "caso", "celular", "cena", "centro", "cerca", "cerrar", "chica", "chico",
        "cielo", "cinco", "cine", "ciudad", "claro", "clase", "clave", "clima", "coche", "cocina", "código",
        "color", "colores", "combinación", "comer", "comida", "como", "cómo", "compañero", "compartir", "completo",
        "comprar", "comprender", "común", "con", "conocer", "conseguir", "contar", "contento", "contestar", "contigo",
        "continuar", "control", "corazón", "correr", "correo", "cortar", "corto", "cosa", "cosas", "crear",
        "crecer", "creer", "cristal", "cual", "cuál", "cualquier", "cuando", "cuándo", "cuanto", "cuánto", "cuatro",
        "cuenta", "cuerpo", "cuidado",
        "dar", "datos", "de", "deber", "decidir", "decir", "dedo", "dejar", "demás", "demasiado", "dentro",
        "deporte", "derecha", "derecho", "descansar", "descargar", "desde", "desear", "deseo", "despacio",
        "después", "detrás", "día", "días", "dibujar", "dibujo", "diez", "diferente", "difícil", "dinámico",
        "dinámicos", "dinero", "dirección", "directo", "diseñar", "diseño", "disfrutar", "divertido", "doble",
        "doctor", "documento", "dolor", "domingo", "donde", "dónde", "dormir", "dos", "duda", "dulce", "durante", "duro",
        "edad", "efecto", "efectos", "ejemplo", "el", "él", "elegir", "elemento", "ella", "ellos", "empezar",
        "empleo", "en", "encantar", "encima", "encontrar", "energía", "enero", "enseñar", "entender", "entonces",
        "entrar", "entre", "enviar", "equipo", "error", "esa", "ese", "eso", "espacio", "español", "especial",
        "espejo", "esperanza", "esperar", "espero", "esta", "está", "estado", "están", "estar", "este", "estilo",
        "esto", "estos", "estoy", "estrella", "estudiar", "estudio", "evento", "evitar", "exacto", "existir",
        "éxito", "explicar", "exportar", "extraño",
        "fácil", "falta", "familia", "famoso", "fantástico", "favor", "favorito", "fecha", "felicidad", "feliz",
        "fiesta", "fijar", "fin", "final", "flor", "flotante", "flotar", "fondo", "forma", "formar", "foto",
        "fotos", "frase", "frente", "frío", "fruta", "fuego", "fuente", "fuera", "fuerte", "fuerza", "funciona",
        "funcionar", "fútbol", "futuro",
        "galería", "ganar", "ganas", "gato", "general", "genial", "gente", "gesto", "gestos", "gigante", "girar",
        "globo", "google", "grabar", "gracias", "grado", "gran", "grande", "grandes", "gris", "grupo", "guapo",
        "guardar", "guía", "gusta", "gustar", "gusto",
        "haber", "habitación", "hablar", "hacer", "hacia", "hambre", "háptica", "háptico", "hasta", "hay",
        "hecho", "helado", "hermana", "hermano", "hermosa", "hermoso", "hielo", "historia", "hogar", "hoja",
        "hola", "hombre", "hora", "horas", "hoy", "huella", "humo",
        "idea", "ideas", "idioma", "idiomas", "igual", "imagen", "imágenes", "imaginar", "importa", "importante",
        "imposible", "incluir", "increíble", "información", "inicio", "instante", "intentar", "interés",
        "interesante", "internet", "invierno", "invitar", "ir", "isla", "izquierda",
        "jamás", "jardín", "jefe", "joven", "juego", "juegos", "jueves", "jugador", "jugar", "junto", "juntos", "justo",
        "karaoke", "kilo", "kilómetro", "kit",
        "la", "lado", "lago", "largo", "lástima", "lavar", "leer", "lejos", "lengua", "lenguaje", "lento",
        "letra", "letras", "levantar", "libertad", "libre", "libro", "líder", "ligero", "limpiar", "limpio",
        "linda", "lindo", "línea", "lista", "listo", "llamar", "llave", "llegar", "llenar", "lleno", "llevar",
        "llorar", "llover", "lluvia", "lo", "loco", "lograr", "luego", "lugar", "luminoso", "luna", "lunes", "luz", "luces",
        "madre", "maestro", "magia", "mágico", "mal", "malo", "mamá", "mandar", "manera", "mano", "manos",
        "mantener", "mañana", "mapa", "mar", "maravilla", "marcar", "martes", "más", "máximo", "mayor", "me",
        "medio", "mejor", "mejorar", "memoria", "menor", "menos", "mensaje", "mensajes", "mente", "mercado",
        "mes", "mesa", "meta", "mi", "micrófono", "miedo", "mientras", "miércoles", "mil", "mínimo", "minuto",
        "mío", "mirar", "mismo", "mitad", "modo", "momento", "moneda", "montaña", "morado", "mostrar", "motivo",
        "mover", "móvil", "movimiento", "mucha", "muchas", "mucho", "muchos", "mujer", "mundo", "música", "muy",
        "nacer", "nada", "nadie", "naranja", "nativo", "natural", "naturaleza", "navegador", "necesario",
        "necesitar", "negocio", "negro", "neón", "nieve", "ningún", "niña", "niño", "nítido", "nivel", "no",
        "noche", "noches", "nombre", "normal", "norte", "nos", "nosotros", "nota", "noticia", "nube", "nuestro",
        "nueva", "nueve", "nuevo", "número", "números", "nunca",
        "ñame", "ñandú", "ñoño",
        "o", "objeto", "obra", "observar", "obtener", "ocasión", "ocho", "ocultar", "ocupar", "ocurrir",
        "oficina", "ofrecer", "oído", "oír", "ojalá", "ojo", "ojos", "ola", "olor", "olvidar", "olvido",
        "onda", "ondas", "ópalo", "opción", "opinión", "oportunidad", "óptico", "orden", "ordenar", "oro",
        "oscuro", "otoño", "otra", "otro", "otros",
        "paciente", "padre", "padres", "pagar", "página", "país", "pájaro", "palabra", "palabras", "paleta",
        "pan", "pantalla", "papá", "papel", "paquete", "par", "para", "parar", "parecer", "pareja", "parque",
        "parte", "partir", "pasado", "pasar", "paso", "paz", "pedir", "pegar", "película", "pelota", "pensar",
        "peor", "pequeño", "perder", "perdón", "perfecto", "permitir", "pero", "perro", "persona", "personas",
        "pie", "piedra", "piel", "pieza", "pintar", "piso", "placer", "plan", "planeta", "planta", "plata",
        "plato", "playa", "plaza", "pobre", "poco", "poder", "poner", "por", "porque", "porqué", "posible",
        "posición", "práctica", "precio", "preciso", "predicción", "preferir", "pregunta", "preguntar", "premio",
        "preparar", "presentar", "presente", "primavera", "primer", "primero", "principal", "prisa", "prisma",
        "privacidad", "probar", "probando", "problema", "proceso", "producto", "profundo", "programa", "pronto",
        "propio", "proteger", "próximo", "proyecto", "prueba", "público", "pueblo", "puede", "puedo", "puerta",
        "pues", "pulso", "punto", "puro",
        "que", "qué", "quedar", "querer", "quien", "quiero", "quieres", "quiere", "quién", "queso", "quieto", "quitar", "quizá", "quizás",
        "radio", "rápido", "raro", "rato", "rayo", "razón", "real", "realidad", "realizar", "recibir", "reciente",
        "recoger", "recomendar", "recordar", "recuerdo", "redes", "reflejo", "regalo", "regresar", "reír",
        "relación", "reloj", "repetir", "resolver", "respetar", "responder", "respuesta", "resultado", "reunión",
        "rey", "rico", "río", "risa", "ritmo", "rojo", "romper", "ropa", "rosa", "rostro", "rueda", "ruido",
        "sábado", "saber", "sabor", "sacar", "sala", "salida", "salir", "saltar", "salud", "saludar", "saludo",
        "salvar", "sano", "se", "secreto", "seguir", "según", "segundo", "seguridad", "seguro", "seis", "semana",
        "señal", "señor", "sensación", "sentir", "ser", "serie", "serio", "servicio", "servir", "si", "sí",
        "siempre", "siete", "siguiente", "silencio", "silla", "símbolo", "simple", "sin", "sino", "sistema",
        "sitio", "situación", "sobre", "social", "sol", "solamente", "solo", "sólo", "solución", "sombra",
        "sombras", "somos", "sonar", "sonido", "sonreír", "sonrisa", "soñar", "sorpresa", "soy", "su", "suave",
        "subir", "suceder", "suelo", "sueño", "suerte", "suficiente", "sugerencia", "súper", "superar", "suponer",
        "sur", "suyo",
        "táctil", "tal", "tamaño", "también", "tampoco", "tan", "tanto", "tardar", "tarde", "tardes", "tarea",
        "tarjeta", "taza", "te", "té", "tecla", "teclado", "teclas", "teléfono", "tema", "temprano", "tener",
        "tengo", "tercer", "terminar", "tesoro", "texto", "ti", "tiempo", "tienda", "tiene", "tienen", "tienes",
        "tierra", "tipo", "título", "tocar", "toda", "todas", "todavía", "todo", "todos", "tomar", "tono",
        "tope", "toque", "tornasol", "total", "trabajar", "trabajo", "traer", "tranquilo", "transparencia",
        "transparente", "tratar", "trazo", "tres", "triste", "triunfo", "tu", "tú", "turno",
        "último", "un", "una", "único", "unidad", "unido", "unión", "universo", "uno", "urgente", "usar", "uso",
        "usted", "útil", "utilizar", "uva",
        "va", "vacaciones", "valer", "vale", "vamos", "varios", "vas", "vaya", "veces", "velocidad", "vender",
        "venir", "ventana", "ver", "verano", "verdad", "verde", "vestido", "vez", "viajar", "viaje", "vibración",
        "vida", "video", "vidrio", "viento", "viernes", "vista", "vivir", "vivo", "volar", "volver", "voy", "voz", "vuelo",
        "web", "wifi", "xilófono", "yo", "ya", "yate", "yoga", "zafiro", "zapato", "zona", "zorro"
    )

    private val spanishAbbrev = mapOf(
        "qro" to listOf("quiero", "quiere", "quieres"),
        "cmo" to listOf("cómo", "como", "camino"),
        "xq" to listOf("porque", "porqué", "quién"),
        "pq" to listOf("porque", "pequeño", "paquete"),
        "tqm" to listOf("quiero", "también", "teclado"),
        "tkm" to listOf("quiero", "también", "teclado"),
        "tmb" to listOf("también", "tampoco", "tiempo"),
        "msj" to listOf("mensaje", "mensajes", "mejor"),
        "tkl" to listOf("teclado", "teclas", "tecla"),
        "dnd" to listOf("dónde", "donde", "dinero"),
        "cnd" to listOf("cuándo", "cuando", "canción"),
        "bn" to listOf("bueno", "bien", "buenas"),
        "grc" to listOf("gracias", "grande", "genial"),
        "hl" to listOf("hola", "hasta", "hielo"),
        "bns" to listOf("buenos", "buenas", "bonitos"),
        "trns" to listOf("transparente", "transparencia", "tornasol"),
        "vdd" to listOf("verdad", "vida", "velocidad")
    )

    private val spanishNextWords = mapOf(
        "hola" to listOf("amigo", "cómo", "buenos", "gracias"),
        "buenos" to listOf("días", "deseos", "amigos"),
        "buenas" to listOf("tardes", "noches", "ideas"),
        "muchas" to listOf("gracias", "cosas", "veces"),
        "cómo" to listOf("estás", "vas", "funciona"),
        "como" to listOf("estás", "siempre", "quieras"),
        "estoy" to listOf("bien", "usando", "escribiendo", "feliz"),
        "teclado" to listOf("transparente", "tornasol", "rápido", "flotante"),
        "quiero" to listOf("escribir", "cambiar", "probar", "ver"),
        "vamos" to listOf("ahora", "juntos", "pronto"),
        "qué" to listOf("tal", "haces", "bonito", "genial"),
        "por" to listOf("favor", "eso", "supuesto"),
        "te" to listOf("quiero", "mando", "gusta")
    )

    private val englishVocab = listOf(
        "a", "about", "above", "actually", "after", "again", "air", "all", "almost", "alone", "already", "also", "always", "amazing", "and", "android", "animal", "another", "answer", "any", "anyone", "anything", "apple", "are", "around", "art", "ask", "aurora", "awesome", "away",
        "back", "bad", "balance", "battery", "be", "beach", "beautiful", "because", "before", "begin", "believe", "best", "better", "between", "big", "black", "blue", "blur", "book", "both", "bright", "bring", "brother", "build", "butterfly", "button", "buy",
        "call", "calm", "camera", "can", "car", "care", "cat", "center", "change", "chat", "check", "choose", "city", "clean", "clear", "close", "cloud", "code", "coffee", "cold", "color", "colors", "come", "company", "complete", "control", "cool", "copy", "could", "create", "crystal", "custom",
        "dance", "dark", "data", "day", "deep", "design", "diamond", "different", "digital", "dinner", "direct", "do", "does", "done", "door", "down", "draw", "dream", "drink", "drive", "drop", "dynamic",
        "each", "early", "earth", "easy", "eat", "effect", "effects", "email", "emoji", "end", "energy", "enjoy", "enough", "enter", "even", "evening", "ever", "every", "everyone", "everything", "example", "eye",
        "face", "fact", "family", "far", "fast", "favorite", "feel", "feeling", "few", "find", "fine", "finger", "finish", "fire", "first", "floating", "flower", "fly", "focus", "follow", "food", "for", "forever", "forget", "form", "free", "friend", "friends", "from", "front", "full", "fun", "future",
        "gallery", "game", "games", "glass", "glide", "glow", "go", "good", "goodbye", "great", "green", "group", "grow", "guess", "guide",
        "hand", "happen", "happy", "haptic", "hard", "have", "he", "head", "health", "hear", "heart", "hello", "help", "here", "hey", "hi", "high", "history", "hold", "home", "hope", "hot", "hour", "house", "how", "human",
        "i", "ice", "idea", "if", "image", "imagine", "important", "in", "include", "incredible", "inside", "instant", "into", "iridescent", "is", "it",
        "job", "join", "joy", "jump", "just",
        "keep", "key", "keyboard", "keys", "kind", "know",
        "language", "large", "laser", "last", "late", "later", "laugh", "learn", "leave", "left", "less", "let", "letter", "life", "light", "like", "line", "link", "list", "listen", "little", "live", "long", "look", "lose", "love", "luck", "lunch",
        "magic", "make", "man", "many", "may", "maybe", "me", "mean", "meet", "memory", "message", "middle", "might", "mind", "minute", "mirror", "miss", "mode", "modern", "moment", "money", "month", "moon", "more", "morning", "most", "mother", "move", "movie", "much", "music", "must", "my",
        "name", "nature", "near", "need", "neon", "never", "new", "news", "next", "nice", "night", "no", "nobody", "noise", "normal", "north", "not", "note", "nothing", "notice", "now", "number",
        "ocean", "of", "off", "offer", "office", "often", "oh", "ok", "okay", "old", "on", "once", "one", "only", "open", "option", "or", "orange", "order", "other", "our", "out", "outside", "over", "own",
        "page", "paint", "paper", "park", "part", "party", "pass", "past", "paste", "pay", "peace", "people", "perfect", "perhaps", "person", "phone", "photo", "picture", "piece", "place", "plan", "planet", "play", "please", "plus", "point", "position", "possible", "power", "present", "pretty", "prism", "privacy", "probably", "problem", "project", "promise", "protect", "public", "pure", "purple", "push", "put",
        "question", "quick", "quickly", "quiet", "quite",
        "rain", "rainbow", "read", "ready", "real", "really", "reason", "receive", "recent", "record", "red", "remember", "reply", "report", "rest", "result", "return", "right", "ring", "ripple", "river", "road", "room", "rose", "round", "run",
        "safe", "same", "save", "say", "school", "screen", "search", "second", "secret", "see", "seem", "send", "sense", "service", "set", "seven", "share", "she", "shine", "short", "should", "show", "side", "sign", "silent", "silver", "simple", "since", "sing", "sister", "sit", "size", "sky", "sleep", "slide", "small", "smart", "smile", "smooth", "snow", "so", "social", "soft", "some", "someone", "something", "sometimes", "soon", "sorry", "sound", "south", "space", "spark", "speak", "special", "speed", "spend", "spirit", "star", "start", "state", "stay", "step", "still", "stop", "store", "story", "street", "strong", "study", "style", "such", "summer", "sun", "super", "support", "sure", "sweet", "swipe", "system",
        "table", "take", "talk", "tea", "team", "tell", "ten", "test", "text", "than", "thank", "thanks", "that", "the", "their", "them", "then", "there", "these", "they", "thing", "think", "this", "those", "though", "thought", "three", "through", "time", "to", "today", "together", "tomorrow", "tonight", "too", "top", "touch", "toward", "transparent", "travel", "tree", "true", "trust", "try", "turn", "two", "type",
        "under", "understand", "unique", "universe", "until", "up", "update", "us", "use", "useful", "user", "usually",
        "very", "vibe", "video", "view", "visit", "voice",
        "wait", "wake", "walk", "wall", "want", "warm", "watch", "water", "wave", "way", "we", "weather", "week", "welcome", "well", "west", "what", "when", "where", "which", "while", "white", "who", "whole", "why", "wide", "will", "win", "wind", "window", "winter", "wish", "with", "within", "without", "woman", "wonder", "word", "words", "work", "world", "worry", "would", "write", "wrong",
        "year", "yellow", "yes", "yesterday", "yet", "you", "young", "your", "yourself",
        "zen", "zero", "zone", "zoom"
    )

    private val englishAbbrev = mapOf(
        "thx" to listOf("thanks", "thankful", "think"),
        "ty" to listOf("thanks", "thankful", "type"),
        "pls" to listOf("please", "place", "plus"),
        "msg" to listOf("message", "messages"),
        "kbd" to listOf("keyboard", "keys"),
        "bcz" to listOf("because", "become"),
        "tmr" to listOf("tomorrow", "time"),
        "gm" to listOf("morning", "game"),
        "gn" to listOf("night", "great"),
        "idk" to listOf("idea", "understand"),
        "omw" to listOf("outside", "today"),
        "tbh" to listOf("honest", "thank"),
        "btw" to listOf("between", "bright"),
        "rn" to listOf("now", "rain", "run"),
        "ppl" to listOf("people", "purple", "place")
    )

    private val englishNextWords = mapOf(
        "hello" to listOf("there", "friend", "everyone", "today"),
        "thank" to listOf("you", "everyone", "always"),
        "thanks" to listOf("everyone", "always", "friend", "again"),
        "how" to listOf("are", "is", "about", "many"),
        "good" to listOf("morning", "night", "afternoon", "idea"),
        "see" to listOf("you", "tomorrow", "soon", "later"),
        "love" to listOf("this", "you", "it", "the")
    )

    private val pinyinTable = mapOf(
        "a" to listOf("啊", "爱", "安", "安静"),
        "ai" to listOf("爱", "爱你", "可爱", "爱情"),
        "an" to listOf("安", "安全", "晚安", "安静"),
        "b" to listOf("不", "白", "吧", "朋友", "北京"),
        "ba" to listOf("吧", "把", "爸", "八"),
        "bai" to listOf("白", "白色", "明白", "百"),
        "bao" to listOf("包", "宝", "宝宝", "保护"),
        "bei" to listOf("北京", "北", "杯", "被"),
        "bu" to listOf("不", "不是", "不错", "不用"),
        "bj" to listOf("北京", "比较", "背景"),
        "c" to listOf("从", "才", "彩", "错", "茶"),
        "cai" to listOf("彩色", "才", "猜", "菜"),
        "ch" to listOf("吃", "出", "长", "车", "城"),
        "chi" to listOf("吃", "吃饭", "迟"),
        "chu" to listOf("出", "出去", "出发", "初"),
        "d" to listOf("的", "大", "对", "到", "等"),
        "da" to listOf("大", "大家", "打", "答案"),
        "dan" to listOf("但", "但是", "单", "简单"),
        "dao" to listOf("到", "道", "知道", "到达"),
        "de" to listOf("的", "得", "地"),
        "deng" to listOf("等", "等一下", "灯", "灯光"),
        "dian" to listOf("点", "电话", "电脑", "电视"),
        "dong" to listOf("东", "东西", "懂", "动"),
        "dui" to listOf("对", "对不起", "对啊"),
        "duo" to listOf("多", "多少", "很多"),
        "e" to listOf("嗯", "饿", "而且", "二"),
        "f" to listOf("发", "风", "放", "非常", "飞"),
        "fa" to listOf("发", "发现", "发送", "法"),
        "fan" to listOf("饭", "翻", "反", "方便"),
        "fang" to listOf("放", "方", "方法", "房间"),
        "fei" to listOf("飞", "非常", "飞机"),
        "feng" to listOf("风", "风景", "疯狂"),
        "g" to listOf("光", "高", "国", "给", "个"),
        "gan" to listOf("感", "感觉", "感谢", "干嘛"),
        "gao" to listOf("高", "高兴", "告诉", "高光"),
        "gei" to listOf("给", "给你", "给我"),
        "gong" to listOf("工", "工作", "成功"),
        "gu" to listOf("国", "光", "古", "故事"),
        "guang" to listOf("光", "流光", "光明", "光芒"),
        "guo" to listOf("国", "过", "中国", "水果"),
        "gx" to listOf("高兴", "感谢", "关系"),
        "h" to listOf("好", "很", "和", "回", "会"),
        "ha" to listOf("好", "哈", "哈哈", "海"),
        "hai" to listOf("还", "还是", "海", "孩子"),
        "hao" to listOf("好", "好的", "好看", "好玩"),
        "he" to listOf("和", "喝", "河", "合适"),
        "hen" to listOf("很", "很好", "很多", "很好看"),
        "hong" to listOf("红", "红色", "彩虹"),
        "hua" to listOf("花", "画", "话", "华"),
        "huan" to listOf("欢", "欢迎", "换", "喜欢"),
        "hui" to listOf("回", "会", "回家", "回复"),
        "j" to listOf("今", "今天", "就", "家", "键"),
        "ji" to listOf("机", "几", "极", "极光", "记得"),
        "jia" to listOf("家", "加", "假", "家人"),
        "jian" to listOf("键盘", "见", "简单", "见面"),
        "jie" to listOf("接", "结", "解决", "姐姐"),
        "jin" to listOf("今天", "进", "近", "金"),
        "jiu" to listOf("就", "九", "久", "就是"),
        "jp" to listOf("键盘", "极品", "精品"),
        "jt" to listOf("今天", "交通", "家庭"),
        "k" to listOf("看", "快", "开", "可", "可以"),
        "kai" to listOf("开", "开始", "开心", "打开"),
        "kan" to listOf("看", "看见", "看看"),
        "ke" to listOf("可以", "可爱", "可能", "客气"),
        "kl" to listOf("快乐", "看来", "可乐"),
        "kuai" to listOf("快", "快乐", "快点"),
        "kx" to listOf("开心", "科学", "可惜"),
        "l" to listOf("来", "了", "亮", "蓝", "流光"),
        "lai" to listOf("来", "来到", "来自"),
        "lan" to listOf("蓝", "蓝色", "懒"),
        "le" to listOf("了", "乐", "快乐"),
        "li" to listOf("里", "力", "丽", "美丽", "礼物"),
        "liang" to listOf("亮", "闪亮", "漂亮", "两"),
        "liao" to listOf("聊", "聊天", "了解"),
        "liu" to listOf("流光", "六", "留"),
        "m" to listOf("明", "美", "没", "吗", "慢"),
        "ma" to listOf("吗", "妈", "妈妈", "马"),
        "man" to listOf("慢", "满", "慢慢"),
        "mei" to listOf("美", "美丽", "没有", "没关系", "每天"),
        "men" to listOf("们", "我们", "门"),
        "mgx" to listOf("没关系", "敏感性"),
        "ming" to listOf("明天", "明白", "名字", "明亮"),
        "mt" to listOf("明天", "每天", "媒体"),
        "n" to listOf("你", "你好", "那", "能", "年"),
        "na" to listOf("那", "哪", "拿", "哪里"),
        "neng" to listOf("能", "能够", "能力"),
        "nh" to listOf("你好", "你好吗", "女孩"),
        "nhm" to listOf("你好吗", "你好嘛"),
        "ni" to listOf("你", "你好", "你们", "你的"),
        "nihao" to listOf("你好", "你好吗", "你们好"),
        "o" to listOf("哦", "欧", "偶"),
        "p" to listOf("漂", "漂亮", "朋", "朋友", "盘"),
        "pai" to listOf("拍", "拍照", "排"),
        "pan" to listOf("盘", "键盘", "盼"),
        "peng" to listOf("朋", "朋友", "碰"),
        "piao" to listOf("漂亮", "飘", "票"),
        "ping" to listOf("平", "平安", "苹果", "屏幕"),
        "q" to listOf("去", "请", "七", "前", "晴"),
        "qi" to listOf("起", "七", "气", "天气", "一起"),
        "qing" to listOf("请", "清楚", "晴天", "青"),
        "qu" to listOf("去", "有趣", "取"),
        "r" to listOf("人", "日", "热", "让", "认"),
        "ren" to listOf("人", "认识", "认真", "人们"),
        "ri" to listOf("日", "日子", "生日"),
        "s" to listOf("是", "色", "说", "手", "闪"),
        "se" to listOf("色", "色彩", "颜色"),
        "sh" to listOf("是", "什么", "手机", "上海", "生活"),
        "shan" to listOf("闪", "闪亮", "山"),
        "shang" to listOf("上", "上海", "上午", "上班"),
        "shen" to listOf("什", "什么", "深"),
        "sheng" to listOf("生", "生日", "生活", "声音"),
        "shi" to listOf("是", "时", "时间", "世界", "十"),
        "shou" to listOf("手", "手机", "手势", "收到"),
        "shuo" to listOf("说", "说话", "说明"),
        "t" to listOf("透", "透明", "天", "他", "她"),
        "ta" to listOf("他", "她", "它", "他们"),
        "tai" to listOf("太", "太阳", "台北", "台湾"),
        "tian" to listOf("天", "天气", "今天", "天天"),
        "ting" to listOf("听", "挺", "停止"),
        "tm" to listOf("透明", "他们", "透明键盘"),
        "tmk" to listOf("透明键盘", "透明"),
        "tong" to listOf("同", "同学", "一起"),
        "tou" to listOf("透明", "透亮", "透"),
        "u" to listOf("无", "五", "物"),
        "w" to listOf("我", "我们", "为", "晚", "完"),
        "wan" to listOf("晚", "晚上", "晚安", "完美", "玩"),
        "wei" to listOf("为", "为什么", "微", "微笑"),
        "wen" to listOf("问", "问题", "文", "文字"),
        "wm" to listOf("我们", "完美", "我们的"),
        "wo" to listOf("我", "我们", "我的", "我想", "我爱你"),
        "wom" to listOf("我们", "我们的"),
        "women" to listOf("我们", "我们的", "我们走吧"),
        "wsm" to listOf("为什么", "没什么"),
        "x" to listOf("想", "谢", "谢谢", "喜", "喜欢", "现"),
        "xi" to listOf("喜", "喜欢", "希", "希望", "西"),
        "xia" to listOf("下", "下午", "下雨", "下面"),
        "xian" to listOf("现", "现在", "先", "显示"),
        "xiang" to listOf("想", "相信", "像", "照片"),
        "xiao" to listOf("小", "笑", "开心", "效果"),
        "xie" to listOf("谢谢", "写", "谢谢你", "这些"),
        "xih" to listOf("喜欢", "喜欢你", "喜好"),
        "xihuan" to listOf("喜欢", "喜欢你", "非常喜欢"),
        "xin" to listOf("新", "心", "开心", "信息"),
        "xing" to listOf("星", "星光", "行", "星期"),
        "xx" to listOf("谢谢", "学习", "休息", "小心"),
        "y" to listOf("一", "有", "也", "要", "月"),
        "yan" to listOf("颜", "颜色", "眼", "眼睛"),
        "yang" to listOf("阳", "阳光", "样", "样子"),
        "ye" to listOf("也", "夜", "夜晚", "爷爷"),
        "yi" to listOf("一", "一起", "以", "意", "已经"),
        "yin" to listOf("音", "音乐", "因为", "银"),
        "ying" to listOf("影", "应该", "欢迎", "光影"),
        "you" to listOf("有", "友", "朋友", "有趣"),
        "yue" to listOf("月", "月亮", "音乐", "越"),
        "z" to listOf("在", "中", "这", "早", "再"),
        "zai" to listOf("在", "再", "再见", "现在"),
        "zao" to listOf("早", "早上", "早安"),
        "zen" to listOf("怎", "怎么", "怎么样"),
        "zg" to listOf("中国", "整个", "足够"),
        "zh" to listOf("中", "这", "知", "真", "照"),
        "zhao" to listOf("照", "照片", "找", "找到"),
        "zhe" to listOf("这", "这个", "这样", "这里"),
        "zhen" to listOf("真", "真的", "真好"),
        "zhi" to listOf("知", "知道", "只", "直接"),
        "zhong" to listOf("中国", "中文", "中间", "重要"),
        "zm" to listOf("怎么", "怎么样", "周末"),
        "zsm" to listOf("怎么", "怎么样", "为什么"),
        "zt" to listOf("昨天", "状态", "主题"),
        "zui" to listOf("最", "最近", "最好", "最美"),
        "aa" to listOf("啊啊", "爱你", "晚安"),
        "bb" to listOf("爸爸", "拜拜", "宝贝"),
        "cc" to listOf("常常", "彩彩", "猜猜"),
        "dd" to listOf("弟弟", "等等", "点点"),
        "ee" to listOf("嗯嗯", "饿了", "而且"),
        "ff" to listOf("方法", "飞飞", "纷纷"),
        "gg" to listOf("哥哥", "刚刚", "光芒"),
        "hh" to listOf("哈哈", "好好", "哈哈大笑"),
        "ii" to listOf("一一", "一起", "意义"),
        "jj" to listOf("姐姐", "今天", "键盘"),
        "kk" to listOf("看看", "开心", "快快"),
        "ll" to listOf("亮晶晶", "流光", "来了"),
        "mm" to listOf("妈妈", "慢慢", "美好"),
        "nn" to listOf("奶奶", "你好", "那年"),
        "oo" to listOf("哦哦", "偶尔", "欧洲"),
        "pp" to listOf("泡泡", "漂亮", "朋友"),
        "qq" to listOf("轻轻", "晴天", "请求"),
        "rr" to listOf("人人", "认真", "日常"),
        "ss" to listOf("试试", "闪闪", "色彩"),
        "tt" to listOf("天天", "透明", "太阳"),
        "ia" to listOf("呀", "压", "亚洲"),
        "iao" to listOf("要", "笑", "小"),
        "ie" to listOf("也", "夜", "感谢"),
        "iu" to listOf("有", "朋友", "流光"),
        "ua" to listOf("哇", "花", "画"),
        "uai" to listOf("外", "快", "快乐"),
        "ue" to listOf("月", "月亮", "音乐"),
        "ui" to listOf("微", "微笑", "水"),
        "uo" to listOf("我", "我们", "错"),
        "ve" to listOf("月", "月亮", "约"),
        "uu" to listOf("无聊", "五五", "物品"),
        "ww" to listOf("往往", "我们", "晚安"),
        "yy" to listOf("爷爷", "音乐", "一样"),
        "zz" to listOf("再见", "早安", "正在"),
        "zuo" to listOf("做", "昨天", "坐", "工作")
    )

    private val chineseNextWords = mapOf(
        "你" to listOf("好", "们", "朋友"),
        "好" to listOf("的", "看", "玩"),
        "我" to listOf("们", "喜欢", "知道"),
        "谢" to listOf("谢", "谢你", "意"),
        "透" to listOf("明", "明键盘", "亮"),
        "光" to listOf("彩", "芒", "影"),
        "今" to listOf("天", "晚", "年"),
        "明" to listOf("天", "亮", "白"),
        "喜" to listOf("欢", "欢你", "庆"),
        "台" to listOf("灣", "北", "中"),
        "臺" to listOf("灣", "北", "南")
    )

    private val koWordsSeoul = listOf(
        "이", "용", "응", "영", "양", "왕", "잉", "웅", "국", "곡", "각", "눈", "난", "몸", "맘", "밥", "형", "향",
        "공", "강", "꿈", "꽃", "빛", "별", "밤", "물", "불", "달", "집", "힘", "손", "말", "일", "돈", "길",
        "안녕", "안녕하세요", "안녕히", "감사", "감사합니다", "감사해요", "고마워", "고마워요",
        "우유", "아이", "이유", "영원", "여유", "오이", "응응", "아우", "안아", "어여", "이용", "이야기", "연예인",
        "예상", "약속", "일상", "안심", "웃음", "역사", "예술", "인정", "요즘", "우정", "오전", "유행", "여행", "영혼",
        "용기", "응원", "이해", "영향", "양보", "응답", "이용해", "이상해", "어이", "오후", "으응", "아아",
        "꼭", "가까워", "궁금", "고고", "가끔", "건강", "공감", "거기", "고기", "구경", "그냥", "같이", "기억", "경험",
        "세상", "순서", "사실", "소식", "식사", "상상", "선물", "사진", "사람", "사랑", "시간", "사용",
        "사랑해", "사랑해요", "사랑합니다", "사랑스럽다", "사람들", "시작", "생각", "순간", "소중", "설렘",
        "ㅎㅎㅎ", "하하하", "행복", "행복해", "행복해요", "화이팅", "환영해요", "확인", "호호", "하늘", "하나", "함께",
        "ㅋㅋㅋ", "코코아", "키보드", "커피", "카메라", "컴퓨터", "쿠키", "크리스마스",
        "바보", "부분", "비빔밥", "반가워", "반가워요", "보고싶어", "보고싶어요", "부산", "바다", "바람", "별빛",
        "자주", "존중", "진짜", "정말", "정답", "집에가자", "잘자요", "잘지내요", "잠깐", "재미있어", "재미있어요",
        "마음", "미소", "무지개", "무지개빛", "미안", "미안해", "미안해요", "만나서", "맛있어", "맛있어요", "모모", "메모",
        "누나", "눈물", "나눔", "네", "너", "나", "나는", "내가", "아니", "아니요", "아침", "아름다워", "아프다",
        "도착", "다정", "대단해", "두근두근", "다시", "동생",
        "좋아", "좋아요", "좋은", "좋다", "지금", "오늘", "내일", "어제",
        "어디", "언제", "어떻게", "여기", "저기", "우리", "엄마", "아빠", "가족",
        "친구", "천사", "최고", "최신", "한국", "한국어", "학교",
        "빛나다", "비", "빵", "차", "과일", "하트",
        "괜찮아", "괜찮아요", "귀여워", "귀엽다", "고생", "기분", "기다려", "계속", "공부",
        "투명", "투명키보드", "스마트폰", "사진기", "음악", "노래",
        "예쁘다", "예뻐요", "멋지다", "멋져요", "완벽해", "대박", "최고야", "신나요",
        "서울", "제주도", "인천", "대구", "날씨", "맑음", "여름", "겨울", "봄", "가을",
        "생일", "선생님", "학생", "일요일", "월요일", "화요일", "수요일",
        "목요일", "금요일", "토요일", "주말", "휴가", "게임", "유튜브", "영화", "드라마", "책",
        "파란색", "빨간색", "노란색", "초록색", "보라색", "하얀색", "검은색", "금색", "은색",
        "가자", "가다", "오다", "자다", "먹다", "마시다", "보다", "듣다", "말하다", "쓰다",
        "읽다", "알다", "모르다", "있다", "없다", "하다", "되다", "크다", "작다", "많다", "빠르다",
        "누구", "무엇", "얼마", "왜", "그래", "물론", "당연히", "축하해요", "수고했어요"
    )

    private val koWordsBusan = listOf(
        "뭐하노", "밥뭇나", "억수로", "맞제", "단디", "와이라노", "아이가", "살아있네",
        "고맙데이", "사랑한데이", "괜찮데이", "알았다카이", "오데가노", "잘자래이",
        "멋지네예", "기다려보소", "가시나", "머스마", "이거보소", "마", "그라모",
        "짜증나네", "니가", "내한테", "진짜가", "어데고", "부산", "해운대", "광안리"
    )

    private val koWordsJeju = listOf(
        "혼저옵서예", "하영", "맨도롱또똣", "폭싹속았수다", "어드레감수광", "무사",
        "곱닥하다", "놀당갑서", "잘도", "경허우꽈", "밥먹었수과", "사랑햄수다",
        "고맙수다", "반갑수다", "하르방", "할망", "삼춘", "바당", "오름", "한라산",
        "제주도", "감귤", "이시돌", "느영나영", "펜안하우꽈"
    )

    private val koWords = (koWordsSeoul + koWordsBusan + koWordsJeju).distinct()

    private fun getKoreanPool(koDialect: String): List<String> = when (koDialect) {
        "seoul" -> (koWordsSeoul + koWordsBusan + koWordsJeju).distinct()
        "busan" -> (koWordsBusan + koWordsSeoul + koWordsJeju).distinct()
        "jeju" -> (koWordsJeju + koWordsSeoul + koWordsBusan).distinct()
        else -> koWords
    }

    private val koNextWords = mapOf(
        "안녕" to listOf("하세요", "잘자요", "친구", "오늘"),
        "안녕하세요" to listOf("오늘", "반가워요", "지금", "친구"),
        "오늘" to listOf("날씨", "시간", "행복", "좋아요"),
        "지금" to listOf("어디", "여기", "갈게요", "바로"),
        "정말" to listOf("좋아요", "고마워요", "대박", "최고예요"),
        "진짜" to listOf("최고", "예쁘다", "대박", "고마워요"),
        "사랑" to listOf("해요", "합니다", "해", "사랑해요"),
        "감사" to listOf("합니다", "해요", "드려요", "감사해요"),
        "보고" to listOf("싶어요", "싶어", "있어요", "싶었어요"),
        "뭐하노" to listOf("밥뭇나", "어데가노", "이거보소"),
        "억수로" to listOf("좋데이", "고맙데이", "멋지네예"),
        "혼저옵서예" to listOf("반갑수다", "맨도롱또똣", "놀당갑서")
    )

    private val koComboSeeds = mapOf(
        "ㅇㅇ" to listOf("이", "용", "응", "영", "양", "우유", "아이", "이유"),
        "ㅇㅇㅇ" to listOf("이야기", "연예인", "응원해", "이유없이", "아이스아메리카노", "응원"),
        "ㅇㅇㅠ" to listOf("이유", "우유", "여유", "유유"),
        "ㅇㅇㅏ" to listOf("아이", "안아", "이야기", "양"),
        "ㅇㅇㅗ" to listOf("오이", "이용", "영원", "오후"),
        "ㅇㅇㅓ" to listOf("어여", "여유", "영어", "어제"),
        "ㅇㅇㅡ" to listOf("응", "으응", "이응", "음악"),
        "ㄱㄱ" to listOf("국", "곡", "각", "꼭", "건강", "가까워", "고고"),
        "ㄱㄱㄱ" to listOf("가까워", "건강관리", "고구마", "기억과", "감사합니다"),
        "ㅎㅎ" to listOf("형", "향", "하하", "ㅎㅎㅎ", "행복", "환영", "행복해요"),
        "ㅋㅋ" to listOf("ㅋㅋㅋ", "코코아", "쿠키", "키보드"),
        "ㄴㄴ" to listOf("눈", "난", "누나", "나눔", "노노", "내일"),
        "ㄷㄷ" to listOf("다", "둘", "달", "도착", "다정", "대단해"),
        "ㅁㅁ" to listOf("몸", "맘", "모모", "메모", "마음", "맛있어"),
        "ㅂㅂ" to listOf("밥", "밤", "바보", "부분", "바이바이", "반가워요"),
        "ㅅㅅ" to listOf("손", "세상", "순서", "사실", "소식", "사랑스러워"),
        "ㅈㅈ" to listOf("집", "자주", "존중", "진짜", "잘자요", "정직"),
        "ㅊㅊ" to listOf("추천", "축하", "축하해요", "천천히"),
        "ㅍㅍ" to listOf("폭풍", "편지", "파파"),
        "ㅌㅌ" to listOf("톡톡", "튼튼", "투명", "투명키보드"),
        "ㅇㅎ" to listOf("이해", "여행", "영혼", "안녕히"),
        "ㅇㅅ" to listOf("예상", "일상", "안심", "웃음", "안녕하세요"),
        "ㅇㅈ" to listOf("인정", "요즘", "우정", "어제"),
        "ㅅㄹ" to listOf("사랑", "사랑해", "사랑해요", "사람"),
        "ㅅㄹㅎ" to listOf("사랑해", "사랑해요", "사랑합니다"),
        "ㅅㄹㅎㅇ" to listOf("사랑해요", "사랑합니다"),
        "ㄱㅅ" to listOf("감사", "감사합니다", "감사해요", "고생"),
        "ㄱㅅㅎ" to listOf("감사해요", "감사합니다", "고생했어요"),
        "ㅂㄱ" to listOf("반가워", "반가워요", "보고싶어", "보고싶어요"),
        "ㅁㅇ" to listOf("미안", "미안해", "미안해요", "마음"),
        "ㅎㅇ" to listOf("화이팅", "환영해요", "하늘"),
        "ㅈㄱ" to listOf("지금", "정말", "좋아요", "즐거운"),
        "ㅏㅏ" to listOf("아아", "안녕", "아침", "사랑해요"),
        "ㅏㅓ" to listOf("아어", "아이", "어머니", "어제"),
        "ㅏㅗ" to listOf("아오", "와", "왕", "완벽"),
        "ㅏㅜ" to listOf("아우", "아우라", "우유", "우주"),
        "ㅏㅡ" to listOf("아으", "마음", "바람", "가을"),
        "ㅏㅣ" to listOf("애", "아이", "애정", "아이스"),
        "ㅏㅏㄴ" to listOf("안녕", "안아", "아니요", "아닌"),
        "ㅏㄴ" to listOf("안", "안녕", "아니", "아니요", "안아", "안녕하세요"),
        "ㅓㅏ" to listOf("어아", "엄마", "어머니"),
        "ㅓㅓ" to listOf("어어", "어디", "서울", "어제"),
        "ㅓㅗ" to listOf("어오", "서울", "여유"),
        "ㅓㅜ" to listOf("어우", "워", "서울", "겨울"),
        "ㅓㅡ" to listOf("어으", "여름", "느낌"),
        "ㅓㅣ" to listOf("에", "에어", "에너지", "게임"),
        "ㅗㅏ" to listOf("와", "왕", "완벽", "완전", "와우"),
        "ㅗㅏㅇ" to listOf("왕", "왕자", "왕관"),
        "ㅗㅐ" to listOf("왜", "왠지", "괜찮아요"),
        "ㅗㅓ" to listOf("오어", "오늘", "오래"),
        "ㅗㅗ" to listOf("오오", "오늘", "오후", "좋아요", "고마워요"),
        "ㅗㅜ" to listOf("오우", "오후", "우유", "오류"),
        "ㅗㅡ" to listOf("오으", "오늘", "음악"),
        "ㅗㅣ" to listOf("외", "오이", "외국", "외출"),
        "ㅗㄴ" to listOf("온", "오늘", "온기"),
        "ㅜㅏ" to listOf("우아", "우와", "우아해"),
        "ㅜㅓ" to listOf("워", "원", "원래", "응원"),
        "ㅜㅓㄴ" to listOf("원", "원래", "원해", "응원"),
        "ㅜㅔ" to listOf("웨", "웨딩", "스웨터"),
        "ㅜㅗ" to listOf("우오", "우주", "우리"),
        "ㅜㅜ" to listOf("우유", "우리", "부산", "우주"),
        "ㅜㅡ" to listOf("우으", "우승", "구름"),
        "ㅜㅣ" to listOf("위", "위로", "위치", "위험"),
        "ㅜㄹ" to listOf("울", "우리", "울림"),
        "ㅡㅏ" to listOf("으아", "음악", "희망"),
        "ㅡㅓ" to listOf("으어", "그것", "언어"),
        "ㅡㅗ" to listOf("으오", "음악", "고마워"),
        "ㅡㅜ" to listOf("으우", "우유", "구름"),
        "ㅡㅡ" to listOf("으응", "음악", "그냥", "느낌"),
        "ㅡㅣ" to listOf("의", "의미", "의사", "희망"),
        "ㅣㅏ" to listOf("이아", "이야기", "아이"),
        "ㅣㅓ" to listOf("이어", "여유", "여행", "영어"),
        "ㅣㅗ" to listOf("이오", "오이", "이용", "이온"),
        "ㅣㅜ" to listOf("이우", "이유", "이웃", "우유"),
        "ㅣㅡ" to listOf("이으", "이응", "이름", "음악"),
        "ㅣㅣ" to listOf("이이", "이유", "지금", "친구"),
        "ㅣㄹ" to listOf("일", "일상", "일요일", "이야기"),
        "ㅐㅐ" to listOf("애애", "매일", "행복", "사랑해"),
        "ㅔㅔ" to listOf("에에", "세계", "네트워크", "게임"),
        "ㅑㅑ" to listOf("야야", "야구", "야경", "약속"),
        "ㅕㅕ" to listOf("여여", "여행", "여름", "여유"),
        "ㅛㅛ" to listOf("요요", "요리", "요즘", "용기"),
        "ㅠㅠ" to listOf("유유", "유리", "우유", "유행")
    )

    private val koVowelHints = mapOf(
        'ㅏ' to listOf("아", "아침", "사랑", "바다", "안녕하세요"),
        'ㅓ' to listOf("어", "어디", "서울", "저녁", "어제"),
        'ㅗ' to listOf("오", "오늘", "고마워요", "좋아요", "오후"),
        'ㅜ' to listOf("우", "우리", "우유", "부산", "우주"),
        'ㅡ' to listOf("으", "음악", "그냥", "느낌", "응"),
        'ㅣ' to listOf("이", "지금", "시간", "친구", "이야기"),
        'ㅐ' to listOf("애", "내일", "대박", "행복해요", "매일"),
        'ㅔ' to listOf("에", "게임", "네", "세상", "에너지"),
        'ㅑ' to listOf("야", "이야기", "안녕", "약속", "야경"),
        'ㅕ' to listOf("여", "여기", "여행", "여유", "여름"),
        'ㅛ' to listOf("요", "요즘", "요리", "좋아요", "용기"),
        'ㅠ' to listOf("유", "유튜브", "우유", "뉴스", "유행"),
        'ㅘ' to listOf("와", "왕", "완벽", "완전"),
        'ㅙ' to listOf("왜", "괜찮아요", "왠지"),
        'ㅚ' to listOf("외", "외국", "외출", "최고"),
        'ㅝ' to listOf("워", "원래", "응원", "고마워요"),
        'ㅞ' to listOf("웨", "웨딩", "스웨터"),
        'ㅟ' to listOf("위", "위로", "위치", "바위"),
        'ㅢ' to listOf("의", "의미", "의사", "희망")
    )

    private val koJamoMap = mapOf(
        'ㅇ' to listOf("이", "응", "용", "우유", "아이", "안녕하세요"),
        'ㄱ' to listOf("국", "곡", "꼭", "감사합니다", "고마워요", "괜찮아요"),
        'ㅅ' to listOf("손", "세상", "사랑해요", "사람", "서울", "시간"),
        'ㅈ' to listOf("집", "좋아요", "지금", "자주", "잘자요", "진짜"),
        'ㅂ' to listOf("밥", "밤", "바보", "반가워요", "부산", "보고싶어"),
        'ㅊ' to listOf("차", "친구", "최고", "축하해요", "천사"),
        'ㅎ' to listOf("형", "향", "ㅎㅎㅎ", "화이팅", "한국어", "행복해요"),
        'ㄴ' to listOf("눈", "난", "누나", "눈물", "내일", "네"),
        'ㅁ' to listOf("몸", "맘", "마음", "미소", "무지개", "멋지다"),
        'ㅋ' to listOf("ㅋㅋㅋ", "코코아", "키보드", "커피", "쿠키"),
        'ㅌ' to listOf("투명", "투명키보드", "토요일"),
        'ㄹ' to listOf("라면", "리본", "로봇", "랄랄라"),
        'ㄷ' to listOf("달", "도착", "다정", "대단해", "두근두근"),
        'ㅍ' to listOf("파란색", "편지", "포도", "피자")
    )

    private val jaWords = listOf(
        "ありがとう", "ありがとうございます", "愛してる", "青空", "明日", "あした", "あさ", "あいたい",
        "おはよう", "おはようございます", "おやすみ", "おめでとう", "おいしい", "お願い", "おかえり",
        "こんにちは", "こんばんは", "これ", "心", "ここ", "ことば",
        "かわいい", "かっこいい", "かぞく", "かぜ", "かみ", "がんばって",
        "きれい", "気持ち", "輝き", "今日", "きょう", "きらきら", "きのう",
        "すごい", "すみません", "すき", "好き", "すてき",
        "ただいま", "楽しい", "たのしい", "大好き", "だいすき", "だれ", "だいじょうぶ",
        "日本語", "にほんご", "日本", "にほん", "虹色", "にじ",
        "透明", "とうめい", "透明キーボード", "友達", "ともだち", "天気", "てんき", "東京", "とうきょう",
        "なつ", "なまえ", "なんで", "なるほど",
        "はる", "はな", "はやく", "ばしょ", "ぱそこん",
        "光", "ひかり", "ひと", "ひみつ", "ぴかぴか",
        "毎日", "まいにち", "またね", "待って", "まって",
        "未来", "みらい", "みんな", "みず", "むらさき", "ゆめ", "夢",
        "よろしく", "夜", "よる", "よかった", "わたし", "私", "わかる", "わくわく",
        "いいね", "いってきます", "いま", "うみ", "海", "うれしい", "くも", "くるま",
        "つき", "月", "つぎ", "ふゆ", "ふたり", "最高", "さいこう", "写真", "しゃしん", "音楽", "おんがく"
    )

    private val jaVoicedFold = mapOf(
        'が' to 'か', 'ぎ' to 'き', 'ぐ' to 'く', 'げ' to 'け', 'ご' to 'こ',
        'ざ' to 'さ', 'じ' to 'し', 'ず' to 'す', 'ぜ' to 'せ', 'ぞ' to 'そ',
        'だ' to 'た', 'ぢ' to 'ち', 'づ' to 'つ', 'で' to 'て', 'ど' to 'と', 'っ' to 'つ',
        'ば' to 'は', 'び' to 'ひ', 'ぶ' to 'ふ', 'べ' to 'へ', 'ぼ' to 'ほ',
        'ぱ' to 'は', 'ぴ' to 'ひ', 'ぷ' to 'ふ', 'ぺ' to 'へ', 'ぽ' to 'ほ',
        'ぁ' to 'あ', 'ぃ' to 'い', 'ぅ' to 'う', 'ぇ' to 'え', 'ぉ' to 'お',
        'ゃ' to 'や', 'ゅ' to 'ゆ', 'ょ' to 'よ'
    )

    private val jaDakutenCycle = mapOf(
        'か' to 'が', 'が' to 'か', 'き' to 'ぎ', 'ぎ' to 'き', 'く' to 'ぐ', 'ぐ' to 'く', 'け' to 'げ', 'げ' to 'け', 'こ' to 'ご', 'ご' to 'こ',
        'さ' to 'ざ', 'ざ' to 'さ', 'し' to 'じ', 'じ' to 'し', 'す' to 'ず', 'ず' to 'す', 'せ' to 'ぜ', 'ぜ' to 'せ', 'そ' to 'ぞ', 'ぞ' to 'そ',
        'た' to 'だ', 'だ' to 'た', 'ち' to 'ぢ', 'ぢ' to 'ち', 'つ' to 'づ', 'づ' to 'っ', 'っ' to 'つ', 'て' to 'で', 'で' to 'て', 'と' to 'ど', 'ど' to 'と',
        'は' to 'ば', 'ば' to 'ぱ', 'ぱ' to 'は', 'ひ' to 'び', 'び' to 'ぴ', 'ぴ' to 'ひ', 'ふ' to 'ぶ', 'ぶ' to 'ぷ', 'ぷ' to 'ふ',
        'へ' to 'べ', 'べ' to 'ぺ', 'ぺ' to 'へ', 'ほ' to 'ぼ', 'ぼ' to 'ぽ', 'ぽ' to 'ほ',
        'あ' to 'ぁ', 'ぁ' to 'あ', 'い' to 'ぃ', 'ぃ' to 'い', 'う' to 'ぅ', 'ぅ' to 'う',
        'や' to 'ゃ', 'ゃ' to 'や', 'ゆ' to 'ゅ', 'ゅ' to 'ゆ', 'よ' to 'ょ', 'ょ' to 'よ'
    )

    fun cycleJapaneseDakuten(ch: Char): Char? = jaDakutenCycle[ch]

    private fun foldJapaneseKana(s: String): String =
        s.map { jaVoicedFold[it] ?: it }.joinToString("")

    private val zhuyinTable = mapOf(
        "ㄅ" to listOf("不", "白", "寶"),
        "ㄅㄚ" to listOf("爸", "吧", "八"),
        "ㄅㄨ" to listOf("不", "不錯", "不用"),
        "ㄅㄠ" to listOf("寶", "寶寶", "包"),
        "ㄆ" to listOf("漂", "朋", "盤"),
        "ㄆㄥ" to listOf("朋友", "朋", "碰"),
        "ㄇ" to listOf("沒", "美", "明"),
        "ㄇㄚ" to listOf("媽", "嗎", "媽媽"),
        "ㄇㄟ" to listOf("沒關係", "美麗", "沒有"),
        "ㄉ" to listOf("的", "大", "對"),
        "ㄉㄚ" to listOf("大", "大家", "大學"),
        "ㄊ" to listOf("臺灣", "台灣", "透明"),
        "ㄊㄞ" to listOf("臺灣", "台灣", "太陽"),
        "ㄋ" to listOf("你好", "妳好", "那"),
        "ㄋㄧ" to listOf("你", "你好", "你們"),
        "ㄌ" to listOf("亮", "流光", "藍"),
        "ㄌㄜ" to listOf("樂", "快樂", "了"),
        "ㄍ" to listOf("光", "國", "高"),
        "ㄍㄨ" to listOf("光", "故事", "古"),
        "ㄎ" to listOf("看", "快", "開"),
        "ㄏ" to listOf("好", "很", "和"),
        "ㄏㄠ" to listOf("好", "好的", "好看"),
        "ㄐ" to listOf("鍵盤", "今天", "精"),
        "ㄐㄧ" to listOf("今天", "極光", "精彩"),
        "ㄑ" to listOf("去", "請", "清"),
        "ㄑㄧ" to listOf("起", "一起", "奇蹟"),
        "ㄒ" to listOf("謝謝", "喜歡", "小"),
        "ㄒㄧ" to listOf("喜歡", "希望", "西"),
        "ㄧ" to listOf("一", "一起", "意"),
        "ㄧㄚ" to listOf("呀", "鴨", "優雅"),
        "ㄧㄛ" to listOf("喲", "哦", "朋友"),
        "ㄧㄝ" to listOf("夜", "也", "夜晚"),
        "ㄧㄞ" to listOf("崖", "愛", "可愛"),
        "ㄧㄠ" to listOf("要", "星光", "重要"),
        "ㄧㄡ" to listOf("有", "友", "朋友"),
        "ㄧㄢ" to listOf("顏", "顏色", "眼睛"),
        "ㄧㄣ" to listOf("音", "音樂", "因為"),
        "ㄧㄤ" to listOf("陽", "陽光", "太陽"),
        "ㄧㄥ" to listOf("影", "光影", "英雄"),
        "ㄧㄧ" to listOf("一一", "一起", "意義"),
        "ㄧㄨ" to listOf("宇宙", "友誼", "流光"),
        "ㄧㄩ" to listOf("音樂", "月亮", "宇宙"),
        "ㄧㄜ" to listOf("也", "夜", "月亮"),
        "ㄨ" to listOf("我", "我們", "灣"),
        "ㄨㄚ" to listOf("哇", "花", "畫"),
        "ㄨㄛ" to listOf("我", "我們", "我的"),
        "ㄨㄞ" to listOf("外", "愛", "可愛"),
        "ㄨㄟ" to listOf("為", "微笑", "宇宙"),
        "ㄨㄢ" to listOf("晚安", "完美", "玩"),
        "ㄨㄣ" to listOf("文", "溫暖", "問題"),
        "ㄨㄤ" to listOf("光", "光芒", "希望"),
        "ㄨㄥ" to listOf("風", "夢", "夢想"),
        "ㄨㄨ" to listOf("我們", "晚安", "宇宙"),
        "ㄨㄧ" to listOf("微笑", "唯一", "宇宙"),
        "ㄨㄩ" to listOf("我們", "宇宙", "物語"),
        "ㄨㄜ" to listOf("我", "我們", "快樂"),
        "ㄩ" to listOf("雨", "月", "語"),
        "ㄩㄝ" to listOf("月", "月亮", "音樂"),
        "ㄩㄢ" to listOf("遠", "永遠", "願望"),
        "ㄩㄣ" to listOf("雲", "白雲", "運動"),
        "ㄩㄥ" to listOf("用", "永遠", "勇氣"),
        "ㄩㄩ" to listOf("月亮", "宇宙", "語言"),
        "ㄩㄧ" to listOf("音樂", "友誼", "月光"),
        "ㄩㄨ" to listOf("宇宙", "月光", "物語"),
        "ㄩㄚ" to listOf("月光", "優雅", "願望"),
        "ㄩㄛ" to listOf("月", "月亮", "約定"),
        "ㄚ" to listOf("啊", "阿", "安"),
        "ㄚㄚ" to listOf("啊啊", "愛", "安好"),
        "ㄚㄧ" to listOf("愛", "愛心", "可愛"),
        "ㄚㄨ" to listOf("好", "星光", "花朵"),
        "ㄛ" to listOf("喔", "哦", "歐"),
        "ㄛㄛ" to listOf("哦哦", "朋友", "喔"),
        "ㄛㄧ" to listOf("愛", "微笑", "我"),
        "ㄛㄨ" to listOf("我", "朋友", "宇宙"),
        "ㄜ" to listOf("餓", "額", "愛"),
        "ㄜㄜ" to listOf("嗯嗯", "快樂", "愛"),
        "ㄜㄧ" to listOf("微笑", "美麗", "飛翔"),
        "ㄝ" to listOf("也", "夜", "謝謝"),
        "ㄞ" to listOf("愛", "愛心", "可愛"),
        "ㄟ" to listOf("美", "美麗", "微笑"),
        "ㄠ" to listOf("好", "你好", "星光"),
        "ㄡ" to listOf("有", "朋友", "宇宙"),
        "ㄢ" to listOf("安", "晚安", "早安"),
        "ㄣ" to listOf("恩", "感恩", "溫暖"),
        "ㄤ" to listOf("光", "陽光", "光芒"),
        "ㄥ" to listOf("風", "夢", "朋友")
    )

    private val zhTwWords = listOf(
        "你好", "謝謝", "沒關係", "台灣", "臺灣", "台北", "現在", "今天", "明天", "漂亮", "晚安", "早安", "喜歡", "朋友", "照片", "透明", "極光", "透明鍵盤"
    )

    private val thWords = listOf(
        "สวัสดี", "สวัสดีครับ", "สวัสดีค่ะ", "ขอบคุณ", "ขอบคุณครับ", "สบายดี", "สบายดีไหม", "น่ารัก", "วันนี้", "พรุ่งนี้", "โอเค", "รักนะ", "สวยมาก", "แสงสี", "คีย์บอร์ด", "รูปภาพ", "เข้าใจแล้ว"
    )

    private val symbolCompletions = mapOf(
        '@' to listOf("@gmail.com", "@hotmail.com", "@outlook.com", "@icloud.com", "@yahoo.com"),
        '#' to listOf("#viral", "#amor", "#teclado", "#música", "#foto", "#vitrokey"),
        '¿' to listOf("¿Cómo?", "¿Qué?", "¿Dónde?", "¿Cuándo?", "¿Quién?"),
        '¡' to listOf("¡Hola!", "¡Gracias!", "¡Genial!", "¡Excelente!", "¡Felicidades!"),
        ':' to listOf(":-)", ":D", ":P", ":/", ":O"),
        '/' to listOf("https://", "/buscar", "/ayuda", "/compartir"),
        '$' to listOf("$100", "$50", "$20", "$500", "$1,000"),
        '%' to listOf("100%", "50%", "25%", "10%"),
        '(' to listOf("(✧ω✧)", "(づ｡◕‿‿◕｡)づ", "(⌐■_■)", "ʕ•ᴥ•ʔ"),
        '?' to listOf("¿Qué?", "¿Cómo?", "¿Cuándo?", "¿Dónde?"),
        '!' to listOf("¡Hola!", "¡Súper!", "¡Listo!", "¡Gracias!"),
        '+' to listOf("+52", "+1", "+34", "+82"),
        '*' to listOf("*gracias*", "*importante*", "✨"),
        '-' to listOf("—", "->", ":-)"),
        '"' to listOf("\"Hola\"", "\"Gracias\"", "\"Perfecto\"")
    )

    fun isSymbolTriggerToken(token: String): Boolean =
        token.isNotEmpty() && symbolCompletions.containsKey(token.first())

    private val spacedJamoRegex = Regex("""(?:^|\s)([\u3131-\u3163](?:\s+[\u3131-\u3163])+)$""")

    private val zhCnPhraseSeeds = mapOf(
        "nh" to listOf("你好", "你好吗", "开心"),
        "nihao" to listOf("你好", "你们好", "高兴"),
        "wxh" to listOf("喜欢", "我喜欢", "快乐"),
        "tmk" to listOf("透明键盘", "透明", "键盘"),
        "xx" to listOf("谢谢", "谢谢你", "学习"),
        "wanan" to listOf("晚安", "晚上", "完美"),
        "zao" to listOf("早安", "早上", "早点")
    )

    private val jaKanaSeeds = mapOf(
        "あ" to listOf("ありがとう", "ありがとうございます", "明日", "愛してる"),
        "ああ" to listOf("ああ", "ありがとう", "明日", "青空", "愛してる"),
        "あい" to listOf("愛してる", "あいたい", "青空", "あいさつ"),
        "あお" to listOf("青空", "青", "あおい"),
        "いえ" to listOf("家", "いえ", "いいえ"),
        "うえ" to listOf("上", "うれしい"),
        "えい" to listOf("永遠", "映画", "英語"),
        "おう" to listOf("おうえん", "王様", "おはよう"),
        "あり" to listOf("ありがとう", "ありがとうございます"),
        "お" to listOf("おはよう", "おはようございます", "おやすみ", "お願い"),
        "おお" to listOf("おはよう", "おはようございます", "おいしい", "おやすみなさい"),
        "こ" to listOf("こんにちは", "こんばんは", "ここ", "心"),
        "ここ" to listOf("こんにちは", "こんばんは", "心", "ここ"),
        "かか" to listOf("かわいい", "かっこいい", "輝き", "かぞく"),
        "ささ" to listOf("最高", "さくら", "さようなら"),
        "す" to listOf("すごい", "すき", "すみません", "すてき"),
        "すす" to listOf("すごい", "すてき", "すき", "すみません"),
        "と" to listOf("とうめい", "透明キーボード", "友達", "東京"),
        "とと" to listOf("透明", "ともだち", "透明キーボード", "東京")
    )

    private fun isSingleWordPrediction(word: String): Boolean {
        val trimmed = word.trim()
        if (trimmed.isEmpty()) return false
        if (trimmed.any { it.isWhitespace() }) return false
        if (trimmed.any { it in "，。、？！,?!" }) return false
        return true
    }

    private fun finalizeSingleWords(items: List<String>, limit: Int = 6): List<String> =
        items.filter { isSingleWordPrediction(it) }.distinct().take(limit)

    fun extractActiveRawLength(languageId: String, textBefore: String): Int {
        if (textBefore.isEmpty()) return 0
        if (languageId == "ko") {
            val m = spacedJamoRegex.find(textBefore)
            if (m != null) {
                return m.groupValues[1].length
            }
        }
        return extractActiveToken(languageId, textBefore).length
    }

    fun extractActiveToken(languageId: String, textBefore: String): String {
        if (textBefore.isEmpty()) return ""
        if (languageId == "ko") {
            val m = spacedJamoRegex.find(textBefore)
            if (m != null) {
                return m.groupValues[1].replace(Regex("\\s+"), "")
            }
        }
        if (textBefore.last().isWhitespace()) return ""
        val nonWs = textBefore.takeLastWhile { !it.isWhitespace() }
        val symIdx = nonWs.indexOfLast { symbolCompletions.containsKey(it) }
        if (symIdx >= 0) {
            return nonWs.substring(symIdx)
        }
        return when (languageId) {
            "zh-cn" -> nonWs.takeLastWhile { it in 'a'..'z' || it in 'A'..'Z' || it in '\u4E00'..'\u9FFF' }
            "zh-tw" -> nonWs.takeLastWhile { it in '\u3105'..'\u3129' || it in "ˊˇˋ˙" || it in 'a'..'z' || it in 'A'..'Z' }
            "ja" -> nonWs.takeLastWhile { it in '\u3041'..'\u3096' || it in '\u30A1'..'\u30FA' || it == 'ー' || it in 'a'..'z' || it in 'A'..'Z' }
            "ko" -> nonWs.takeLastWhile { it in '\u3131'..'\u3163' || it in '\uAC00'..'\uD7A3' }
            "th" -> nonWs.takeLastWhile { it in '\u0E01'..'\u0E5B' }
            else -> nonWs
        }
    }

    fun calcReplacementLen(languageId: String, textBefore: String, chosenWord: String): Int {
        if (languageId == "ko") {
            val m = spacedJamoRegex.find(textBefore)
            if (m != null) return m.groupValues[1].length
        }
        val tok = extractActiveToken(languageId, textBefore)
        if (tok.isEmpty()) return 0
        if (languageId == "ja" && !tok.all { it in 'a'..'z' || it in 'A'..'Z' }) {
            for (start in tok.indices) {
                val slice = tok.substring(start)
                if (chosenWord.startsWith(slice) || jaKanaSeeds[slice]?.contains(chosenWord) == true) {
                    return slice.length
                }
            }
        }
        return tok.length
    }

    fun nextLanguage(current: String): String {
        val idx = all.indexOfFirst { it.id == current }
        return if (idx < 0) all.first().id else all[(idx + 1) % all.size].id
    }

    fun accentOptions(ch: String): List<String> = when (ch.lowercase()) {
        "a" -> listOf("á", "à", "ä", "â", "@")
        "e" -> listOf("é", "è", "ë", "ê")
        "i" -> listOf("í", "ì", "ï", "î")
        "o" -> listOf("ó", "ò", "ö", "ô")
        "u" -> listOf("ú", "ü", "ù", "û")
        "n" -> listOf("ñ", "ń")
        "." -> listOf(",", "¿", "?", "¡", "!", ":", ";")
        else -> emptyList()
    }

    private fun stripAccents(input: String): String {
        return Normalizer.normalize(input, Normalizer.Form.NFD)
            .filter { Character.getType(it) != Character.NON_SPACING_MARK.toInt() }
            .lowercase()
    }

    private fun isOrderedSubsequence(pattern: String, target: String): Boolean {
        if (pattern.isEmpty() || pattern.length > target.length) return false
        var pi = 0
        for (c in target) {
            if (c == pattern[pi]) {
                pi++
                if (pi == pattern.length) return true
            }
        }
        return false
    }

    fun buildRows(
        languageId: String,
        isSymbolMode: Boolean,
        isShift: Boolean,
        showNumberRow: Boolean
    ): List<List<NativeKey>> {
        val meta = all.find { it.id == languageId } ?: all.first()
        val numRow = listOf("1", "2", "3", "4", "5", "6", "7", "8", "9", "0")

        val rawRows: MutableList<List<NativeKey>> = mutableListOf()
        if (isSymbolMode) {
            rawRows.add(numRow.mapIndexed { i, n -> NativeKey("SYM_$i", n, n) })
            rawRows.add(listOf("@", "#", "$", "%", "&", "-", "+", "(", ")", "/").mapIndexed { i, s -> NativeKey("SYM2_$i", s, s) })
            rawRows.add(buildList {
                add(NativeKey("SYM_Q", "¿", "¿", weight = 1.2f))
                listOf("*", "\"", "'", ":", ";", "!", "?").forEachIndexed { i, s -> add(NativeKey("SYM3_$i", s, s)) }
                add(NativeKey("BACK", "⌫", "BACK", weight = 1.5f, kind = KeyKind.BACKSPACE))
            })
        } else {
            if (showNumberRow) {
                rawRows.add(numRow.mapIndexed { i, n -> NativeKey("NUM_$i", n, n) })
            }
            when (languageId) {
                "ko" -> {
                    val r1 = if (isShift) listOf("ㅃ", "ㅉ", "ㄸ", "ㄲ", "ㅆ", "ㅛ", "ㅕ", "ㅑ", "ㅒ", "ㅖ")
                    else listOf("ㅂ", "ㅈ", "ㄷ", "ㄱ", "ㅅ", "ㅛ", "ㅕ", "ㅑ", "ㅐ", "ㅔ")
                    val r2 = listOf("ㅁ", "ㄴ", "ㅇ", "ㄹ", "ㅎ", "ㅗ", "ㅓ", "ㅏ", "ㅣ")
                    val r3 = listOf("ㅋ", "ㅌ", "ㅊ", "ㅍ", "ㅠ", "ㅜ", "ㅡ")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("K1_$i", c, c, hint = ((i + 1) % 10).toString()) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("K2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.4f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("K3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.4f, kind = KeyKind.BACKSPACE))
                    })
                }
                "ja" -> {
                    val r1 = listOf("あ", "か", "さ", "た", "な", "は", "ま", "や", "ら", "わ")
                    val r2 = listOf("い", "き", "し", "ち", "に", "ひ", "み", "り", "を", "ん")
                    val r3 = listOf("う", "く", "す", "つ", "ぬ", "ふ", "む")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("J1_$i", c, c, hint = ((i + 1) % 10).toString()) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("J2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "濁点", "SHIFT", weight = 1.35f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("J3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.45f, kind = KeyKind.BACKSPACE))
                    })
                }
                "th" -> {
                    val r1 = listOf("ไ", "ำ", "พ", "ะ", "ั", "ี", "ร", "น", "ย", "บ")
                    val r2 = listOf("ฟ", "ห", "ก", "ด", "เ", "้", "่", "า", "ส", "ว")
                    val r3 = listOf("ผ", "ป", "แ", "อ", "ิ", "ื", "ท")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("T1_$i", c, c, hint = ((i + 1) % 10).toString()) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("T2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.35f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("T3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.45f, kind = KeyKind.BACKSPACE))
                    })
                }
                "zh-tw" -> {
                    val r1 = if (isShift) listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p")
                    else listOf("ㄅ", "ㄆ", "ㄇ", "ㄈ", "ㄉ", "ㄊ", "ㄋ", "ㄌ", "ㄍ", "ㄎ")
                    val r2 = if (isShift) listOf("a", "s", "d", "f", "g", "h", "j", "k", "l", "ˊ")
                    else listOf("ㄏ", "ㄐ", "ㄑ", "ㄒ", "ㄓ", "ㄔ", "ㄕ", "ㄖ", "ㄗ", "ㄘ")
                    val r3 = if (isShift) listOf("z", "x", "c", "v", "b", "n", "m")
                    else listOf("ㄙ", "ㄧ", "ㄨ", "ㄩ", "ㄚ", "ㄛ", "ㄜ")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("TW1_$i", c, c, hint = ((i + 1) % 10).toString()) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("TW2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", if (isShift) "注音" else "ABC", "SHIFT", weight = 1.35f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("TW3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.45f, kind = KeyKind.BACKSPACE))
                    })
                }
                "zh-cn" -> {
                    val r1 = if (isShift) listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p")
                    else listOf("手", "田", "水", "口", "廿", "卜", "山", "戈", "人", "心")
                    val r2 = if (isShift) listOf("a", "s", "d", "f", "g", "h", "j", "k", "l")
                    else listOf("日", "尸", "木", "火", "土", "竹", "十", "大", "中")
                    val r3 = if (isShift) listOf("z", "x", "c", "v", "b", "n", "m")
                    else listOf("重", "难", "金", "女", "月", "弓", "一")
                    val h1 = listOf("Q", "W", "E", "R", "T", "Y", "U", "I", "O", "P")
                    val h2 = listOf("A", "S", "D", "F", "G", "H", "J", "K", "L")
                    val h3 = listOf("Z", "X", "C", "V", "B", "N", "M")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("ZH1_$i", c, c, hint = if (isShift) ((i + 1) % 10).toString() else h1[i]) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("ZH2_$i", c, c, hint = if (isShift) "" else h2[i]) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", if (isShift) "汉字" else "拼音", "SHIFT", weight = 1.4f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("ZH3_$i", c, c, hint = if (isShift) "" else h3[i])) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.4f, kind = KeyKind.BACKSPACE))
                    })
                }
                "en" -> {
                    val r1 = listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p")
                    val r2 = listOf("a", "s", "d", "f", "g", "h", "j", "k", "l")
                    val r3 = listOf("z", "x", "c", "v", "b", "n", "m")
                    rawRows.add(r1.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("E1_$i", v, v, hint = ((i + 1) % 10).toString()) })
                    rawRows.add(r2.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("E2_$i", v, v) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.4f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> val v = if (isShift) c.uppercase() else c; add(NativeKey("E3_$i", v, v)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.4f, kind = KeyKind.BACKSPACE))
                    })
                }
                else -> {
                    val r1 = listOf("q", "w", "e", "r", "t", "y", "u", "i", "o", "p")
                    val r2 = if (languageId == "es") listOf("a", "s", "d", "f", "g", "h", "j", "k", "l", "ñ") else listOf("a", "s", "d", "f", "g", "h", "j", "k", "l")
                    val r3 = listOf("z", "x", "c", "v", "b", "n", "m")
                    rawRows.add(r1.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("L1_$i", v, v, hint = ((i + 1) % 10).toString()) })
                    rawRows.add(r2.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("L2_$i", v, v) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.4f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> val v = if (isShift) c.uppercase() else c; add(NativeKey("L3_$i", v, v)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.4f, kind = KeyKind.BACKSPACE))
                    })
                }
            }
        }

        rawRows.add(
            listOf(
                NativeKey("MODE", if (isSymbolMode) "ABC" else "?123", "MODE", weight = 1.35f, kind = KeyKind.MODE),
                NativeKey("GLOBE", "🌐", "GLOBE", weight = 1.0f, kind = KeyKind.GLOBE),
                NativeKey("EMOJI", "☺", "EMOJI", weight = 0.95f, kind = KeyKind.EMOJI),
                NativeKey("SPACE", meta.spaceLabel, " ", weight = 3.8f, kind = KeyKind.SPACE),
                NativeKey("DOT", ".", ".", weight = 0.9f, kind = KeyKind.CHAR, hint = "¿?"),
                NativeKey("ENTER", "↵", "\n", weight = 1.55f, kind = KeyKind.ENTER)
            )
        )

        return rawRows.mapIndexed { rowIdx, row ->
            val totalW = row.sumOf { it.weight.toDouble() }.toFloat().coerceAtLeast(1f)
            var acc = 0f
            row.map { k ->
                val cx = (acc + k.weight * 0.5f) / totalW
                acc += k.weight
                k.copy(gridX = cx, gridY = (rowIdx + 0.5f) / rawRows.size.toFloat())
            }
        }
    }

    fun matchGlideWord(languageId: String, swipedChars: List<String>): String {
        if (swipedChars.isEmpty()) return ""
        if (languageId == "ko") {
            val seq = swipedChars.joinToString("")
            val hit = koWords.firstOrNull { HangulComposer.decompose(it).startsWith(seq.take(2)) }
            if (hit != null) return hit
            var out = ""
            for (ch in swipedChars) {
                val last = out.lastOrNull()
                val composed = HangulComposer.tryCompose(last, ch.firstOrNull() ?: continue)
                out = if (composed != null) out.dropLast(1) + composed else out + ch
            }
            return out
        }
        val clean = swipedChars.joinToString("").lowercase()
        if (clean.length <= 1) return clean
        val first = clean.first()
        val last = clean.last()
        val pool = if (languageId == "en") englishVocab else spanishVocab

        var bestWord = clean
        var bestScore = -1f
        for (word in pool) {
            val norm = stripAccents(word)
            if (norm.firstOrNull() != first) continue
            var score = if (norm.lastOrNull() == last) 4f else 0f
            var cursor = 0
            for (c in norm) {
                val idx = clean.indexOf(c, cursor)
                if (idx >= 0) {
                    score += 2f
                    cursor = idx
                }
            }
            score -= abs(norm.length - min(norm.length, clean.length)) * 0.4f
            if (score > bestScore) {
                bestScore = score
                bestWord = word
            }
        }
        return if (bestScore >= 4f) bestWord else clean
    }

    fun getSuggestions(
        languageId: String,
        token: String,
        prevWord: String = "",
        koDialect: String = "all"
    ): List<String> {
        val rawQ = token.trim()
        val qNorm = stripAccents(rawQ)

        if (rawQ.isNotEmpty() && symbolCompletions.containsKey(rawQ.first())) {
            val pool = symbolCompletions[rawQ.first()] ?: emptyList()
            val rest = stripAccents(rawQ.drop(1))
            val matches = if (rest.isNotEmpty()) {
                pool.filter { stripAccents(it.drop(1)).let { c -> c.startsWith(rest) || c.contains(rest) } }
            } else pool
            return (matches + pool).distinct().take(6)
        }

        if (rawQ.isEmpty()) {
            val prevNorm = prevWord.trim().lowercase()
            if (languageId == "es" && prevNorm.isNotEmpty()) {
                spanishNextWords[prevNorm]?.let { return finalizeSingleWords(it) }
            }
            if (languageId == "en" && prevNorm.isNotEmpty()) {
                englishNextWords[prevNorm]?.let { return finalizeSingleWords(it) }
            }
            if (languageId == "ko" && prevWord.isNotEmpty()) {
                koNextWords[prevWord.trim()]?.let { return finalizeSingleWords(it) }
            }
            if ((languageId == "zh-cn" || languageId == "zh-tw") && prevWord.isNotEmpty()) {
                chineseNextWords[prevWord.takeLast(1)]?.let { return finalizeSingleWords(it) }
            }
            return when (languageId) {
                "ko" -> finalizeSingleWords(koNextWords["안녕"].orEmpty() + getKoreanPool(koDialect))
                "ja" -> finalizeSingleWords(jaWords)
                "zh-cn" -> listOf("你好", "谢谢", "透明键盘", "今天", "朋友", "晚安")
                "zh-tw" -> finalizeSingleWords(zhTwWords)
                "th" -> finalizeSingleWords(thWords)
                "en" -> listOf("hello", "thanks", "transparent", "amazing", "keyboard", "today")
                else -> listOf("hola", "gracias", "teclado", "brillante", "transparente", "genial")
            }
        }

        if (languageId == "zh-cn") {
            val hanziExact = zhHanziComboSeeds[rawQ] ?: emptyList()
            val hanziPrefix = zhHanziComboSeeds.entries
                .filter { it.key != rawQ && it.key.startsWith(rawQ) }
                .flatMap { it.value }
            val hanziSubseq = if (rawQ.length >= 2) {
                zhHanziComboSeeds.entries
                    .filter { it.key != rawQ && isOrderedSubsequence(rawQ, it.key) }
                    .flatMap { it.value }
            } else emptyList()
            val pyQ = hanziKeysToPinyin(rawQ).lowercase()
            val seedExact = zhCnPhraseSeeds[pyQ] ?: emptyList()
            val exact = pinyinTable[pyQ] ?: emptyList()
            val prefixEntries = pinyinTable.entries
                .filter { it.key != pyQ && it.key.startsWith(pyQ) }
                .sortedBy { it.key.length }
                .flatMap { it.value }
            val subseqEntries = if (hanziExact.size + seedExact.size + exact.size + prefixEntries.size < 5 && pyQ.length >= 2) {
                pinyinTable.entries
                    .filter { it.key.length >= pyQ.length && isOrderedSubsequence(pyQ, it.key) }
                    .sortedBy { it.key.length }
                    .flatMap { it.value }
            } else emptyList()
            val initialFallback = if (hanziExact.size + seedExact.size + exact.size + prefixEntries.size + subseqEntries.size < 5) {
                (zhHanziComboSeeds[rawQ.takeLast(1)] ?: emptyList()) +
                    (zhHanziComboSeeds[rawQ.take(1)] ?: emptyList()) +
                    (pinyinTable[pyQ.take(1)] ?: emptyList())
            } else emptyList()
            val fallback = listOf("你好", "谢谢", "透明键盘", "今天", "朋友", "晚安")
            return finalizeSingleWords(
                hanziExact + seedExact + exact + hanziPrefix + prefixEntries + hanziSubseq + subseqEntries + initialFallback + fallback
            )
        }

        if (languageId == "ko") {
            val koPool = getKoreanPool(koDialect)
            val compactQ = rawQ.replace(Regex("\\s+"), "")
            val inputJamo = HangulComposer.decompose(compactQ)
            val comboSeedHits = koComboSeeds[compactQ]
                ?: koComboSeeds[inputJamo]
                ?: if (compactQ.length >= 2) koComboSeeds[compactQ.take(2)] ?: emptyList() else emptyList()
            val synthSyllables = HangulComposer.synthesizeSyllables(inputJamo)

            val prefixMatches = koPool.filter { it.startsWith(compactQ) }
            val jamoSeqMatches = koPool.filter {
                !it.startsWith(compactQ) && HangulComposer.decompose(it).startsWith(inputJamo)
            }
            val isConsonantsOnly = compactQ.all { HangulComposer.isInitialConsonant(it) }
            val hasStandaloneJamo = compactQ.any { it in '\u3131'..'\u3163' }
            val seqConsonants = inputJamo.filter { HangulComposer.isInitialConsonant(it) }
            val seqVowels = inputJamo.filter { HangulComposer.isMedialVowel(it) }
            val skeletonExact = if (isConsonantsOnly) {
                koPool.filter { HangulComposer.extractSkeleton(it) == compactQ }
            } else emptyList()
            val skeletonPrefix = if (isConsonantsOnly) {
                koPool.filter {
                    val sk = HangulComposer.extractSkeleton(it)
                    sk != compactQ && sk.startsWith(compactQ)
                }
            } else emptyList()
            val choseongExact = if (isConsonantsOnly) {
                koPool.filter { HangulComposer.extractChoseong(it) == compactQ }
            } else emptyList()
            val mixedSkeletonMatches = if (!isConsonantsOnly && hasStandaloneJamo) {
                koPool.filter { w ->
                    val wJamo = HangulComposer.decompose(w)
                    val sk = HangulComposer.extractSkeleton(w)
                    if (seqConsonants.isNotEmpty() && seqVowels.isNotEmpty()) {
                        (sk.startsWith(seqConsonants) || isOrderedSubsequence(seqConsonants, sk)) &&
                            isOrderedSubsequence(seqVowels, wJamo)
                    } else if (seqVowels.isNotEmpty()) {
                        isOrderedSubsequence(seqVowels, wJamo)
                    } else false
                }
            } else emptyList()
            val choseongMatches = if (isConsonantsOnly) {
                koPool.filter { !it.startsWith(compactQ) && HangulComposer.extractChoseong(it).startsWith(compactQ) }
            } else emptyList()
            val choseongSubseqMatches = if (isConsonantsOnly && compactQ.length >= 2) {
                koPool.filter {
                    isOrderedSubsequence(compactQ, HangulComposer.extractSkeleton(it)) ||
                        isOrderedSubsequence(compactQ, HangulComposer.extractChoseong(it))
                }
            } else emptyList()
            val jamoSubseqMatches = if (inputJamo.length >= 2) {
                koPool.filter { isOrderedSubsequence(inputJamo, HangulComposer.decompose(it)) }
            } else emptyList()
            val firstCh = compactQ.first()
            val lastCh = compactQ.last()
            val vowelMatches = koVowelHints[lastCh] ?: koVowelHints[firstCh] ?: emptyList()
            val jamoMapMatches = koJamoMap[firstCh] ?: emptyList()
            val initialJamoMatches = if (HangulComposer.isInitialConsonant(firstCh)) {
                koPool.filter { HangulComposer.extractChoseong(it).startsWith(firstCh) }
            } else emptyList()
            val containsMatches = koPool.filter { it.contains(compactQ) && !it.startsWith(compactQ) }
            return finalizeSingleWords(
                comboSeedHits + prefixMatches + mixedSkeletonMatches + skeletonExact + choseongExact +
                    synthSyllables + jamoSeqMatches + skeletonPrefix + choseongMatches +
                    choseongSubseqMatches + jamoSubseqMatches + containsMatches +
                    vowelMatches + jamoMapMatches + initialJamoMatches + koPool
            )
        }

        if (languageId == "ja") {
            val seedHits = jaKanaSeeds[rawQ] ?: emptyList()
            for (start in rawQ.indices) {
                val slice = rawQ.substring(start)
                val starts = jaWords.filter { it.startsWith(slice) }
                val foldedSlice = foldJapaneseKana(slice)
                val folded = jaWords.filter { !it.startsWith(slice) && foldJapaneseKana(it).startsWith(foldedSlice) }
                val foldedSubseq = if (seedHits.size + starts.size + folded.size < 5 && foldedSlice.length >= 2) {
                    jaWords.filter { isOrderedSubsequence(foldedSlice, foldJapaneseKana(it)) }
                } else emptyList()
                if (seedHits.isNotEmpty() || starts.isNotEmpty() || folded.isNotEmpty() || foldedSubseq.isNotEmpty()) {
                    return finalizeSingleWords(seedHits + starts + folded + foldedSubseq + jaWords)
                }
            }
            val firstFolded = foldJapaneseKana(rawQ.take(1))
            val firstCharHits = jaWords.filter { foldJapaneseKana(it).startsWith(firstFolded) }
            val contains = jaWords.filter { it.contains(rawQ) }
            return finalizeSingleWords(seedHits + contains + firstCharHits + jaWords)
        }

        if (languageId == "zh-tw") {
            val exactZy = zhuyinTable[rawQ] ?: emptyList()
            val prefixZy = zhuyinTable.entries
                .filter { it.key != rawQ && it.key.startsWith(rawQ) }
                .sortedBy { it.key.length }
                .flatMap { it.value }
            val subseqZy = if (exactZy.size + prefixZy.size < 6 && rawQ.length >= 2) {
                zhuyinTable.entries
                    .filter { it.key != rawQ && it.key.length >= rawQ.length && isOrderedSubsequence(rawQ, it.key) }
                    .sortedBy { it.key.length }
                    .flatMap { it.value }
            } else emptyList()
            val initialZy = (zhuyinTable[rawQ.takeLast(1)] ?: emptyList()) + (zhuyinTable[rawQ.take(1)] ?: emptyList())
            val starts = zhTwWords.filter { it.startsWith(rawQ) }
            val contains = zhTwWords.filter { it.contains(rawQ) && !it.startsWith(rawQ) }
            return finalizeSingleWords(exactZy + prefixZy + subseqZy + initialZy + starts + contains + zhTwWords)
        }

        if (languageId == "th") {
            val starts = thWords.filter { it.startsWith(rawQ) }
            val contains = thWords.filter { it.contains(rawQ) && !it.startsWith(rawQ) }
            val subseq = if (starts.size + contains.size < 5 && rawQ.length >= 2) {
                thWords.filter { isOrderedSubsequence(rawQ, it) }
            } else emptyList()
            val initialHits = thWords.filter { it.startsWith(rawQ.take(1)) }
            return finalizeSingleWords(starts + contains + subseq + initialHits + thWords)
        }

        val pool = if (languageId == "en") englishVocab else spanishVocab
        val abbrevHits = if (languageId == "en") (englishAbbrev[qNorm] ?: emptyList()) else (spanishAbbrev[qNorm] ?: emptyList())
        val preserveCap = rawQ.firstOrNull()?.isUpperCase() == true
        val starts = pool.filter { stripAccents(it).startsWith(qNorm) }
            .sortedWith(compareBy({ stripAccents(it) != qNorm }, { it.length }))
        val subseqStart = if (starts.size < 5 && qNorm.length >= 2) {
            pool.filter {
                val n = stripAccents(it)
                n.firstOrNull() == qNorm.firstOrNull() && !n.startsWith(qNorm) && isOrderedSubsequence(qNorm, n)
            }.sortedBy { it.length }
        } else emptyList()
        val subseqAnywhere = if (starts.size + subseqStart.size < 5 && qNorm.length >= 2) {
            pool.filter {
                val n = stripAccents(it)
                n.firstOrNull() != qNorm.firstOrNull() && isOrderedSubsequence(qNorm, n)
            }.sortedBy { it.length }
        } else emptyList()
        val contains = pool.filter {
            val n = stripAccents(it)
            n.contains(qNorm) && !n.startsWith(qNorm)
        }
        val initialCharHits = if (starts.size + subseqStart.size + subseqAnywhere.size + contains.size < 5 && qNorm.isNotEmpty()) {
            pool.filter { stripAccents(it).firstOrNull() == qNorm.firstOrNull() }.sortedBy { it.length }
        } else emptyList()
        val combined = finalizeSingleWords(abbrevHits + starts + subseqStart + subseqAnywhere + contains + initialCharHits)
        val finalPool = if (combined.isNotEmpty()) combined else finalizeSingleWords(listOf(rawQ) + pool.take(5))
        return if (preserveCap) {
            finalPool.map { w -> w.replaceFirstChar { c -> c.uppercase() } }
        } else {
            finalPool
        }
    }

    private val zhHanziKeyToPinyin = mapOf(
        '手' to 'q', '田' to 'w', '水' to 'e', '口' to 'r', '廿' to 't', '卜' to 'y', '山' to 'u', '戈' to 'i', '人' to 'o', '心' to 'p',
        '日' to 'a', '尸' to 's', '木' to 'd', '火' to 'f', '土' to 'g', '竹' to 'h', '十' to 'j', '大' to 'k', '中' to 'l',
        '重' to 'z', '难' to 'x', '金' to 'c', '女' to 'v', '月' to 'b', '弓' to 'n', '一' to 'm'
    )

    private val zhHanziComboSeeds: Map<String, List<String>> = mapOf(
        "手" to listOf("手", "手机", "手心", "请问"),
        "田" to listOf("田", "我们", "我", "晚安"),
        "水" to listOf("水", "水晶", "水果", "生活"),
        "口" to listOf("口", "开心", "你好", "大家"),
        "廿" to listOf("廿", "天", "透明", "今天"),
        "卜" to listOf("卜", "一起", "音乐", "月"),
        "山" to listOf("山", "山水", "出", "风景"),
        "戈" to listOf("戈", "我", "一", "喜欢"),
        "人" to listOf("人", "人们", "人生", "你们"),
        "心" to listOf("心", "开心", "心情", "心意"),
        "日" to listOf("日", "今天", "太阳", "日本"),
        "尸" to listOf("尸", "是", "世界", "时间"),
        "木" to listOf("木", "林", "森林", "树木"),
        "火" to listOf("火", "炎", "温暖", "灯火"),
        "土" to listOf("土", "土地", "地球", "光明"),
        "竹" to listOf("竹", "好", "你好", "笑"),
        "十" to listOf("十", "早", "早安", "十分"),
        "大" to listOf("大", "大家", "大学", "大地"),
        "中" to listOf("中", "中国", "中文", "中心"),
        "重" to listOf("重", "重要", "再见", "早安"),
        "难" to listOf("难", "谢谢", "喜欢", "星光"),
        "金" to listOf("金", "金色", "彩虹", "成功"),
        "女" to listOf("女", "好", "你好", "好看"),
        "月" to listOf("月", "月亮", "朋友", "明"),
        "弓" to listOf("弓", "你", "你好", "你们"),
        "一" to listOf("一", "一起", "一样", "明天"),
        "手手" to listOf("拍", "手机", "手心"),
        "田田" to listOf("田野", "晚安", "我们"),
        "水水" to listOf("冰", "水晶", "水清"),
        "口口" to listOf("回", "品", "回家", "回来", "回答"),
        "口口口" to listOf("品", "品质", "作品"),
        "廿廿" to listOf("共", "世界", "春天"),
        "卜卜" to listOf("外", "自然", "夜晚"),
        "山山" to listOf("出", "出来", "出发", "出去"),
        "戈戈" to listOf("战", "战士", "喜欢"),
        "人人" to listOf("从", "人们", "众人", "朋友"),
        "人人人" to listOf("众", "众人", "大众"),
        "心心" to listOf("思", "心情", "开心", "心意"),
        "日日" to listOf("昌", "晶", "太阳", "每天"),
        "日日日" to listOf("晶", "亮晶晶", "水晶"),
        "尸尸" to listOf("尼", "世界", "时间"),
        "木木" to listOf("林", "森林", "树林", "双木"),
        "木木木" to listOf("森", "森林", "森罗"),
        "火火" to listOf("炎", "炎热", "热情"),
        "火火火" to listOf("焱", "光焰"),
        "土土" to listOf("圭", "土地"),
        "竹竹" to listOf("笑", "微笑", "开心"),
        "十十" to listOf("丰", "丰富", "十分"),
        "大大" to listOf("天", "太", "太阳", "天空"),
        "中中" to listOf("串", "中国", "中心"),
        "女女" to listOf("好", "她们", "女孩"),
        "月月" to listOf("朋", "朋友", "月亮"),
        "弓弓" to listOf("引", "引导", "你们"),
        "一一" to listOf("二", "一起", "一样"),
        "一一一" to listOf("三", "宇宙", "光芒"),
        "日月" to listOf("明", "明天", "明白", "明星", "光明"),
        "日月一" to listOf("明天", "明白", "明星"),
        "月日" to listOf("明", "明天", "明白"),
        "日一" to listOf("旦", "早安", "太阳"),
        "日木" to listOf("东", "东西", "太阳"),
        "日心" to listOf("音", "音乐", "声音"),
        "女一" to listOf("好", "你好", "好看", "好朋友"),
        "一女" to listOf("好", "你好", "美好"),
        "女人" to listOf("她", "她们", "女孩"),
        "女心" to listOf("爱", "喜欢", "开心"),
        "人木" to listOf("休", "休息", "休闲"),
        "人大" to listOf("太", "太阳", "太空"),
        "人口" to listOf("合", "合作", "合适"),
        "山人" to listOf("仙", "仙女", "我们", "山水"),
        "山水" to listOf("山水", "风景", "美丽"),
        "水火" to listOf("生活", "温暖"),
        "水日" to listOf("泉", "清泉", "水晶"),
        "火山" to listOf("灿", "灿烂", "星光"),
        "火土" to listOf("灯", "灯光", "温暖"),
        "金水" to listOf("银", "银河", "星光"),
        "十日" to listOf("早", "早安", "早上"),
        "日十" to listOf("早", "早安", "早上"),
        "十口" to listOf("古", "故事", "古老"),
        "木口" to listOf("杏", "呆"),
        "大一" to listOf("天", "天空", "天气"),
        "手心" to listOf("开心", "小心", "放心", "手机"),
        "手木" to listOf("推", "推荐", "手心"),
        "心田" to listOf("思", "思考", "思念"),
        "大中" to listOf("中国", "大家", "大学"),
        "中大" to listOf("中国", "大家", "快乐"),
        "中心" to listOf("中心", "开心", "真心"),
        "弓戈" to listOf("你", "你好", "你们", "你真好"),
        "弓戈竹" to listOf("你好", "你们好", "高兴"),
        "弓戈竹日人" to listOf("你好", "高兴", "朋友"),
        "田人" to listOf("我", "我们", "我的", "喜欢"),
        "田人心" to listOf("我们", "晚安", "喜欢"),
        "难难" to listOf("谢谢", "感谢", "开心"),
        "廿一" to listOf("透明", "透明键盘", "天天"),
        "廿一中" to listOf("透明键盘", "透明"),
        "日戈" to listOf("爱", "爱心", "喜欢"),
        "日人" to listOf("早安", "温暖", "太阳"),
        "水戈" to listOf("微笑", "美丽", "风景"),
        "人山" to listOf("欧洲", "朋友", "宇宙"),
        "戈日" to listOf("优雅", "亚洲", "漂亮"),
        "戈水" to listOf("夜晚", "星夜", "月亮"),
        "戈山" to listOf("流光", "宇宙", "自由"),
        "山日" to listOf("鲜花", "画画", "绚丽"),
        "山水戈" to listOf("微笑", "水光", "美丽"),
        "女水" to listOf("月光", "音乐", "美好"),
        "日手" to listOf("阳光", "晴天", "明媚")
    )

    fun hanziKeysToPinyin(seq: String): String {
        val sb = StringBuilder()
        for (ch in seq) {
            sb.append(zhHanziKeyToPinyin[ch] ?: ch)
        }
        return sb.toString()
    }

    private fun pickBestChineseAutoWord(rawSeq: String, languageId: String = "zh-cn"): String? {
        if (rawSeq.length < 2) return null
        if (languageId == "zh-tw") {
            val exact = zhuyinTable[rawSeq]?.firstOrNull { isSingleWordPrediction(it) }
            if (exact != null) return exact
            val prefixHit = zhuyinTable.entries
                .filter { it.key != rawSeq && it.key.startsWith(rawSeq) }
                .sortedBy { it.key.length }
                .firstNotNullOfOrNull { entry -> entry.value.firstOrNull { isSingleWordPrediction(it) } }
            if (prefixHit != null) return prefixHit
            return null
        }
        val direct = zhHanziComboSeeds[rawSeq]?.firstOrNull { isSingleWordPrediction(it) }
        if (direct != null) return direct
        val py = hanziKeysToPinyin(rawSeq).lowercase()
        val phraseExact = zhCnPhraseSeeds[py]?.firstOrNull { isSingleWordPrediction(it) }
        if (phraseExact != null) return phraseExact
        val pyExact = pinyinTable[py]?.firstOrNull { isSingleWordPrediction(it) }
        if (pyExact != null) return pyExact
        return null
    }

    fun applyChineseLiveSequenceKey(
        beforeText: String,
        charKey: Char,
        prevState: HangulComposer.LiveSeqState?,
        languageId: String = "zh-cn"
    ): HangulComposer.LiveSeqEdit? {
        if (prevState != null && prevState.synthesized && beforeText.endsWith(prevState.rendered)) {
            val nextRawSeq = prevState.rawJamoSeq + charKey
            val best = pickBestChineseAutoWord(nextRawSeq, languageId)
            if (best != null) {
                return HangulComposer.LiveSeqEdit(
                    deleteCount = prevState.rendered.length,
                    insertText = best,
                    nextState = HangulComposer.LiveSeqState(
                        rawJamoSeq = nextRawSeq,
                        rendered = best,
                        synthesized = true
                    )
                )
            }
        }
        val tail = if (languageId == "zh-tw") {
            beforeText.takeLastWhile { it in '\u3105'..'\u3129' }
        } else {
            beforeText.takeLastWhile { it in '\u4E00'..'\u9FFF' }
        }
        if (tail.isNotEmpty()) {
            val rawSeq = tail + charKey
            val best = pickBestChineseAutoWord(rawSeq, languageId)
            if (best != null) {
                return HangulComposer.LiveSeqEdit(
                    deleteCount = tail.length,
                    insertText = best,
                    nextState = HangulComposer.LiveSeqState(
                        rawJamoSeq = rawSeq,
                        rendered = best,
                        synthesized = true
                    )
                )
            }
        }
        return null
    }

    fun stepBackChineseLiveSequence(
        beforeText: String,
        prevState: HangulComposer.LiveSeqState?,
        languageId: String = "zh-cn"
    ): HangulComposer.LiveSeqEdit? {
        if (prevState == null || !prevState.synthesized || !beforeText.endsWith(prevState.rendered)) {
            return null
        }
        val prevRaw = prevState.rawJamoSeq.dropLast(1)
        if (prevRaw.length <= 1) {
            return HangulComposer.LiveSeqEdit(
                deleteCount = prevState.rendered.length,
                insertText = prevRaw,
                nextState = null
            )
        }
        val prevBest = pickBestChineseAutoWord(prevRaw, languageId)
        return if (prevBest != null) {
            HangulComposer.LiveSeqEdit(
                deleteCount = prevState.rendered.length,
                insertText = prevBest,
                nextState = HangulComposer.LiveSeqState(
                    rawJamoSeq = prevRaw,
                    rendered = prevBest,
                    synthesized = true
                )
            )
        } else {
            HangulComposer.LiveSeqEdit(
                deleteCount = prevState.rendered.length,
                insertText = prevRaw,
                nextState = null
            )
        }
    }
}

/** Compositor silábico Hangul 2-BulSik completo offline (vocales compuestas, doble consonante final y división automática) */
object HangulComposer {
    private val initials = listOf('ㄱ', 'ㄲ', 'ㄴ', 'ㄷ', 'ㄸ', 'ㄹ', 'ㅁ', 'ㅂ', 'ㅃ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅉ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ')
    private val medials = listOf('ㅏ', 'ㅐ', 'ㅑ', 'ㅒ', 'ㅓ', 'ㅔ', 'ㅕ', 'ㅖ', 'ㅗ', 'ㅘ', 'ㅙ', 'ㅚ', 'ㅛ', 'ㅜ', 'ㅝ', 'ㅞ', 'ㅟ', 'ㅠ', 'ㅡ', 'ㅢ', 'ㅣ')
    private val finals = listOf('\u0000', 'ㄱ', 'ㄲ', 'ㄳ', 'ㄴ', 'ㄵ', 'ㄶ', 'ㄷ', 'ㄹ', 'ㄺ', 'ㄻ', 'ㄼ', 'ㄽ', 'ㄾ', 'ㄿ', 'ㅀ', 'ㅁ', 'ㅂ', 'ㅄ', 'ㅅ', 'ㅆ', 'ㅇ', 'ㅈ', 'ㅊ', 'ㅋ', 'ㅌ', 'ㅍ', 'ㅎ')

    private val compoundMedials = mapOf(
        ('ㅏ' to 'ㅣ') to 'ㅐ', ('ㅓ' to 'ㅣ') to 'ㅔ',
        ('ㅑ' to 'ㅣ') to 'ㅒ', ('ㅕ' to 'ㅣ') to 'ㅖ',
        ('ㅗ' to 'ㅏ') to 'ㅘ', ('ㅗ' to 'ㅐ') to 'ㅙ', ('ㅗ' to 'ㅣ') to 'ㅚ',
        ('ㅜ' to 'ㅓ') to 'ㅝ', ('ㅜ' to 'ㅔ') to 'ㅞ', ('ㅜ' to 'ㅣ') to 'ㅟ',
        ('ㅡ' to 'ㅣ') to 'ㅢ'
    )

    private val splitCompoundMedials = mapOf(
        'ㅘ' to ('ㅗ' to 'ㅏ'), 'ㅙ' to ('ㅗ' to 'ㅐ'), 'ㅚ' to ('ㅗ' to 'ㅣ'),
        'ㅝ' to ('ㅜ' to 'ㅓ'), 'ㅞ' to ('ㅜ' to 'ㅔ'), 'ㅟ' to ('ㅜ' to 'ㅣ'),
        'ㅢ' to ('ㅡ' to 'ㅣ')
    )

    private val compoundFinals = mapOf(
        ('ㄱ' to 'ㅅ') to 'ㄳ',
        ('ㄴ' to 'ㅈ') to 'ㄵ', ('ㄴ' to 'ㅎ') to 'ㄶ',
        ('ㄹ' to 'ㄱ') to 'ㄺ', ('ㄹ' to 'ㅁ') to 'ㄻ', ('ㄹ' to 'ㅂ') to 'ㄼ',
        ('ㄹ' to 'ㅅ') to 'ㄽ', ('ㄹ' to 'ㅌ') to 'ㄾ', ('ㄹ' to 'ㅍ') to 'ㄿ', ('ㄹ' to 'ㅎ') to 'ㅀ',
        ('ㅂ' to 'ㅅ') to 'ㅄ'
    )

    private val splitCompoundFinals = mapOf(
        'ㄳ' to ('ㄱ' to 'ㅅ'),
        'ㄵ' to ('ㄴ' to 'ㅈ'), 'ㄶ' to ('ㄴ' to 'ㅎ'),
        'ㄺ' to ('ㄹ' to 'ㄱ'), 'ㄻ' to ('ㄹ' to 'ㅁ'), 'ㄼ' to ('ㄹ' to 'ㅂ'),
        'ㄽ' to ('ㄹ' to 'ㅅ'), 'ㄾ' to ('ㄹ' to 'ㅌ'), 'ㄿ' to ('ㄹ' to 'ㅍ'), 'ㅀ' to ('ㄹ' to 'ㅎ'),
        'ㅄ' to ('ㅂ' to 'ㅅ')
    )

    fun isInitialConsonant(ch: Char): Boolean = ch in initials
    fun isMedialVowel(ch: Char): Boolean = ch in medials
    fun isJamo(ch: Char): Boolean = ch in initials || ch in medials

    data class LiveSeqState(
        val rawJamoSeq: String,
        val rendered: String,
        val synthesized: Boolean
    )

    data class LiveSeqEdit(
        val deleteCount: Int,
        val insertText: String,
        val nextState: LiveSeqState?
    )

    private fun pickBestAutoWord(rawSeq: String, koDialect: String): String {
        val preds = VitroKeyLanguages.getSuggestions("ko", rawSeq, "", koDialect)
        if (rawSeq.length >= 3) {
            val specific = preds.firstOrNull { !it.contains(" ") && it.length >= 2 }
            if (specific != null) return specific
        }
        return preds.firstOrNull() ?: synthesizeSyllables(rawSeq).firstOrNull() ?: rawSeq
    }

    fun applyLiveSequenceKey(
        beforeText: String,
        jamo: Char,
        prevState: LiveSeqState?,
        koDialect: String
    ): LiveSeqEdit? {
        if (!isJamo(jamo)) return null
        if (prevState != null && prevState.synthesized && beforeText.endsWith(prevState.rendered)) {
            val nextRaw = prevState.rawJamoSeq + jamo
            val best = pickBestAutoWord(nextRaw, koDialect)
            return LiveSeqEdit(
                deleteCount = prevState.rendered.length,
                insertText = best,
                nextState = LiveSeqState(nextRaw, best, true)
            )
        }
        val prevChar = beforeText.lastOrNull()
        val composed = tryCompose(prevChar, jamo)
        if (composed != null) {
            return LiveSeqEdit(deleteCount = 1, insertText = composed, nextState = null)
        }
        val trailingJamo = beforeText.takeLastWhile { isJamo(it) }
        if (trailingJamo.isNotEmpty()) {
            val rawSeq = trailingJamo + jamo
            val best = pickBestAutoWord(rawSeq, koDialect)
            return LiveSeqEdit(
                deleteCount = trailingJamo.length,
                insertText = best,
                nextState = LiveSeqState(rawSeq, best, true)
            )
        }
        return null
    }

    fun stepBackLiveSequence(
        beforeText: String,
        prevState: LiveSeqState?,
        koDialect: String
    ): LiveSeqEdit? {
        if (prevState == null || !prevState.synthesized || !beforeText.endsWith(prevState.rendered)) {
            return null
        }
        val prevRaw = prevState.rawJamoSeq.dropLast(1)
        if (prevRaw.length <= 1) {
            return LiveSeqEdit(
                deleteCount = prevState.rendered.length,
                insertText = prevRaw,
                nextState = null
            )
        }
        val prevBest = pickBestAutoWord(prevRaw, koDialect)
        return LiveSeqEdit(
            deleteCount = prevState.rendered.length,
            insertText = prevBest,
            nextState = LiveSeqState(prevRaw, prevBest, true)
        )
    }

    fun extractChoseong(text: String): String {
        val sb = StringBuilder()
        for (ch in text) {
            val code = ch.code
            if (code in 0xAC00..0xD7A3) {
                val cho = (code - 0xAC00) / (21 * 28)
                sb.append(initials[cho])
            } else if (ch in initials) {
                sb.append(ch)
            }
        }
        return sb.toString()
    }

    fun extractSkeleton(text: String): String {
        val sb = StringBuilder()
        for (ch in text) {
            val code = ch.code
            if (code in 0xAC00..0xD7A3) {
                val offset = code - 0xAC00
                val cho = offset / (21 * 28)
                val jong = offset % 28
                sb.append(initials[cho])
                if (jong > 0) {
                    val f = finals[jong]
                    val splitF = splitCompoundFinals[f]
                    if (splitF != null) {
                        sb.append(splitF.first)
                        sb.append(splitF.second)
                    } else {
                        sb.append(f)
                    }
                }
            } else if (ch in initials) {
                sb.append(ch)
            }
        }
        return sb.toString()
    }

    private val compoundVowelPairs = mapOf(
        'ㅗ' to mapOf('ㅏ' to 'ㅘ', 'ㅐ' to 'ㅙ', 'ㅣ' to 'ㅚ'),
        'ㅜ' to mapOf('ㅓ' to 'ㅝ', 'ㅔ' to 'ㅞ', 'ㅣ' to 'ㅟ'),
        'ㅡ' to mapOf('ㅣ' to 'ㅢ'),
        'ㅏ' to mapOf('ㅣ' to 'ㅐ', 'ㅗ' to 'ㅘ'),
        'ㅓ' to mapOf('ㅣ' to 'ㅔ', 'ㅜ' to 'ㅝ'),
        'ㅑ' to mapOf('ㅣ' to 'ㅒ'),
        'ㅕ' to mapOf('ㅣ' to 'ㅖ'),
        'ㅣ' to mapOf('ㅡ' to 'ㅢ', 'ㅗ' to 'ㅚ', 'ㅜ' to 'ㅟ', 'ㅏ' to 'ㅐ', 'ㅓ' to 'ㅔ')
    )

    fun synthesizeSyllables(jamoSeq: String): List<String> {
        val chars = jamoSeq.toCharArray()
        if (chars.isEmpty()) return emptyList()
        val out = mutableListOf<String>()
        val coreVowels = listOf('ㅣ', 'ㅏ', 'ㅓ', 'ㅗ', 'ㅜ', 'ㅡ', 'ㅛ', 'ㅕ')
        val ieung = initials.indexOf('ㅇ')

        if (chars.size >= 2 && chars[0] in medials && chars[1] in medials && ieung >= 0) {
            val mergedV = compoundVowelPairs[chars[0]]?.get(chars[1])
            val mvIdx = if (mergedV != null) medials.indexOf(mergedV) else -1
            if (mvIdx >= 0) {
                if (chars.size == 2) {
                    out.add((0xAC00 + ieung * 21 * 28 + mvIdx * 28).toChar().toString())
                    for (fin in listOf('ㅇ', 'ㄴ', 'ㄹ', 'ㄱ')) {
                        val fIdx = finals.indexOf(fin)
                        if (fIdx > 0) out.add((0xAC00 + ieung * 21 * 28 + mvIdx * 28 + fIdx).toChar().toString())
                    }
                } else if (chars.size == 3 && finals.indexOf(chars[2]) > 0) {
                    val fIdx = finals.indexOf(chars[2])
                    out.add((0xAC00 + ieung * 21 * 28 + mvIdx * 28 + fIdx).toChar().toString())
                }
            }
        }

        if (chars.size == 1) {
            val ch = chars[0]
            val cIdx = initials.indexOf(ch)
            if (cIdx >= 0) {
                for (v in listOf('ㅏ', 'ㅣ', 'ㅗ', 'ㅜ', 'ㅓ', 'ㅡ')) {
                    val vIdx = medials.indexOf(v)
                    if (vIdx >= 0) out.add((0xAC00 + cIdx * 21 * 28 + vIdx * 28).toChar().toString())
                }
            } else if (ch in medials) {
                val vIdx = medials.indexOf(ch)
                for (b in listOf('\u0000', 'ㅇ', 'ㄴ', 'ㄱ', 'ㄹ')) {
                    val fIdx = if (b == '\u0000') 0 else finals.indexOf(b)
                    if (fIdx >= 0) out.add((0xAC00 + ieung * 21 * 28 + vIdx * 28 + fIdx).toChar().toString())
                }
            }
        } else if (chars.size == 2) {
            val a = chars[0]
            val b = chars[1]
            val c1 = initials.indexOf(a)
            val c2 = initials.indexOf(b)
            val v1 = medials.indexOf(a)
            val v2 = medials.indexOf(b)
            if (c1 >= 0 && v2 >= 0) {
                out.add((0xAC00 + c1 * 21 * 28 + v2 * 28).toChar().toString())
                for (extra in listOf('ㅇ', 'ㄴ', 'ㄱ', 'ㄹ')) {
                    val fIdx = finals.indexOf(extra)
                    if (fIdx > 0) out.add((0xAC00 + c1 * 21 * 28 + v2 * 28 + fIdx).toChar().toString())
                }
            } else if (c1 >= 0 && c2 >= 0) {
                val fIdx = finals.indexOf(b)
                if (fIdx > 0) {
                    for (v in listOf('ㅣ', 'ㅗ', 'ㅡ', 'ㅓ', 'ㅏ', 'ㅜ')) {
                        val vIdx = medials.indexOf(v)
                        if (vIdx >= 0) out.add((0xAC00 + c1 * 21 * 28 + vIdx * 28 + fIdx).toChar().toString())
                    }
                } else {
                    for (v in coreVowels.take(4)) {
                        val vIdx = medials.indexOf(v)
                        if (vIdx >= 0) out.add((0xAC00 + c1 * 21 * 28 + vIdx * 28).toChar().toString())
                    }
                }
            } else if (v1 >= 0 && v2 >= 0) {
                val multi = chars.map { vc ->
                    val vi = medials.indexOf(vc)
                    if (vi >= 0) (0xAC00 + ieung * 21 * 28 + vi * 28).toChar().toString() else vc.toString()
                }.joinToString("")
                if (multi.length >= 2) out.add(multi)
                out.add((0xAC00 + ieung * 21 * 28 + v1 * 28).toChar().toString())
                out.add((0xAC00 + ieung * 21 * 28 + v2 * 28).toChar().toString())
            } else if (v1 >= 0 && c2 >= 0) {
                val fIdx = finals.indexOf(b)
                if (fIdx > 0) {
                    out.add((0xAC00 + ieung * 21 * 28 + v1 * 28 + fIdx).toChar().toString())
                }
            }
        } else if (chars.size >= 3) {
            val sb = StringBuilder()
            var idx = 0
            while (idx < chars.size) {
                val ch = chars[idx]
                val cIdx = initials.indexOf(ch)
                if (cIdx >= 0) {
                    val nxt = chars.getOrNull(idx + 1)
                    val vIdx = if (nxt != null) medials.indexOf(nxt) else -1
                    if (vIdx >= 0) {
                        sb.append((0xAC00 + cIdx * 21 * 28 + vIdx * 28).toChar())
                        idx += 2
                    } else {
                        val fv = medials.indexOf(if (ch == 'ㅇ') 'ㅣ' else 'ㅏ')
                        sb.append((0xAC00 + cIdx * 21 * 28 + fv * 28).toChar())
                        idx++
                    }
                } else {
                    val nxtV = chars.getOrNull(idx + 1)
                    val mergedV = if (nxtV != null && nxtV in medials) compoundVowelPairs[ch]?.get(nxtV) else null
                    val mvIdx = if (mergedV != null) medials.indexOf(mergedV) else -1
                    if (mvIdx >= 0) {
                        sb.append((0xAC00 + ieung * 21 * 28 + mvIdx * 28).toChar())
                        idx += 2
                    } else {
                        val vIdx = medials.indexOf(ch)
                        if (vIdx >= 0) sb.append((0xAC00 + ieung * 21 * 28 + vIdx * 28).toChar())
                        idx++
                    }
                }
            }
            if (sb.isNotEmpty()) out.add(sb.toString())
        }
        return out.distinct().take(6)
    }

    fun decompose(text: String): String {
        val sb = StringBuilder()
        for (ch in text) {
            val code = ch.code
            if (code in 0xAC00..0xD7A3) {
                val offset = code - 0xAC00
                val cho = offset / (21 * 28)
                val jung = (offset % (21 * 28)) / 28
                val jong = offset % 28
                sb.append(initials[cho])
                val m = medials[jung]
                val splitM = splitCompoundMedials[m]
                if (splitM != null) {
                    sb.append(splitM.first)
                    sb.append(splitM.second)
                } else {
                    sb.append(m)
                }
                if (jong > 0) {
                    val f = finals[jong]
                    val splitF = splitCompoundFinals[f]
                    if (splitF != null) {
                        sb.append(splitF.first)
                        sb.append(splitF.second)
                    } else {
                        sb.append(f)
                    }
                }
            } else {
                sb.append(ch)
            }
        }
        return sb.toString()
    }

    fun tryCompose(prevChar: Char?, newJamo: Char): String? {
        if (prevChar == null) return null
        val code = prevChar.code
        val choIdx = initials.indexOf(prevChar)
        val jungIdx = medials.indexOf(newJamo)

        // Consonante inicial + vocal -> sílaba
        if (choIdx >= 0 && jungIdx >= 0) {
            return (0xAC00 + choIdx * 21 * 28 + jungIdx * 28).toChar().toString()
        }

        if (code in 0xAC00..0xD7A3) {
            val offset = code - 0xAC00
            val cho = offset / (21 * 28)
            val jung = (offset % (21 * 28)) / 28
            val jong = offset % 28

            // Combinar vocal compuesta (ej. 고 + ㅏ -> 과)
            if (jong == 0 && jungIdx >= 0) {
                val combinedV = compoundMedials[medials[jung] to newJamo]
                if (combinedV != null) {
                    val newJungIdx = medials.indexOf(combinedV)
                    return (0xAC00 + cho * 21 * 28 + newJungIdx * 28).toChar().toString()
                }
            }

            // Agregar consonante final simple
            val jongIdx = finals.indexOf(newJamo)
            if (jong == 0 && jongIdx > 0) {
                return (code + jongIdx).toChar().toString()
            }

            // Agregar doble consonante final (ej. 닭)
            if (jong > 0 && jongIdx > 0) {
                val combinedF = compoundFinals[finals[jong] to newJamo]
                if (combinedF != null) {
                    val newJongIdx = finals.indexOf(combinedF)
                    return (0xAC00 + cho * 21 * 28 + jung * 28 + newJongIdx).toChar().toString()
                }
            }

            // Dividir consonante final al recibir vocal siguiente (ej. 안 + ㅕ -> 아녀, 닭 + ㅏ -> 달가)
            if (jong > 0 && jungIdx >= 0) {
                val lastFinal = finals[jong]
                val split = splitCompoundFinals[lastFinal]
                val remainFinalIdx = if (split != null) finals.indexOf(split.first) else 0
                val nextChoChar = split?.second ?: lastFinal
                val nextChoIdx = initials.indexOf(nextChoChar)
                if (nextChoIdx >= 0) {
                    val firstSyl = (0xAC00 + cho * 21 * 28 + jung * 28 + remainFinalIdx).toChar()
                    val secondSyl = (0xAC00 + nextChoIdx * 21 * 28 + jungIdx * 28).toChar()
                    return "$firstSyl$secondSyl"
                }
            }
        }
        return null
    }
}
