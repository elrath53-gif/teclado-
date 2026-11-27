package com.vitrokey.keyboard.offline

enum class KeyKind { CHAR, SHIFT, BACKSPACE, MODE, EMOJI, GLOBE, SPACE, ENTER }

data class NativeKey(
    val id: String,
    val label: String,
    val value: String,
    val weight: Float = 1f,
    val kind: KeyKind = KeyKind.CHAR,
    val gridX: Float = 0f,
    val gridY: Float = 0f
)

data class LanguageMeta(
    val id: String,
    val name: String,
    val spaceLabel: String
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

    val quickEmojis = listOf("✨", "💎", "🔥", "🩵", "🌈", "😂", "❤️", "👍", "🙏", "🎉", "🌸", "⚡")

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

    fun buildRows(
        languageId: String,
        isSymbolMode: Boolean,
        isShift: Boolean,
        showNumberRow: Boolean
    ): List<List<NativeKey>> {
        val meta = all.find { it.id == languageId } ?: all.first()
        val numRow = listOf("1","2","3","4","5","6","7","8","9","0")

        val rawRows: MutableList<List<NativeKey>> = mutableListOf()
        if (isSymbolMode) {
            rawRows.add(numRow.mapIndexed { i, n -> NativeKey("SYM_$i", n, n) })
            rawRows.add(listOf("@","#","$","%","&","-","+","(",")","/").mapIndexed { i, s -> NativeKey("SYM2_$i", s, s) })
            rawRows.add(buildList {
                add(NativeKey("SYM_Q", "¿", "¿", weight = 1.2f))
                listOf("*","\"","'",":",";","!","?").forEachIndexed { i, s -> add(NativeKey("SYM3_$i", s, s)) }
                add(NativeKey("BACK", "⌫", "BACK", weight = 1.5f, kind = KeyKind.BACKSPACE))
            })
        } else {
            if (showNumberRow) {
                rawRows.add(numRow.mapIndexed { i, n -> NativeKey("NUM_$i", n, n) })
            }
            when (languageId) {
                "ko" -> {
                    val r1 = if (isShift) listOf("ㅃ","ㅉ","ㄸ","ㄲ","ㅆ","ㅛ","ㅕ","ㅑ","ㅒ","ㅖ")
                             else listOf("ㅂ","ㅈ","ㄷ","ㄱ","ㅅ","ㅛ","ㅕ","ㅑ","ㅐ","ㅔ")
                    val r2 = listOf("ㅁ","ㄴ","ㅇ","ㄹ","ㅎ","ㅗ","ㅓ","ㅏ","ㅣ")
                    val r3 = listOf("ㅋ","ㅌ","ㅊ","ㅍ","ㅠ","ㅜ","ㅡ")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("K1_$i", c, c) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("K2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.4f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("K3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.4f, kind = KeyKind.BACKSPACE))
                    })
                }
                "ja" -> {
                    val r1 = listOf("あ","か","さ","た","な","は","ま","や","ら","わ")
                    val r2 = listOf("い","き","し","ち","に","ひ","み","り","を","ん")
                    val r3 = listOf("う","く","す","つ","ぬ","ふ","む")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("J1_$i", c, c) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("J2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "濁点", "SHIFT", weight = 1.35f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("J3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.45f, kind = KeyKind.BACKSPACE))
                    })
                }
                "th" -> {
                    val r1 = listOf("ไ","ำ","พ","ะ","ั","ี","ร","น","ย","บ")
                    val r2 = listOf("ฟ","ห","ก","ด","เ","้","่","า","ส","ว")
                    val r3 = listOf("ผ","ป","แ","อ","ิ","ื","ท")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("T1_$i", c, c) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("T2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.35f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("T3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.45f, kind = KeyKind.BACKSPACE))
                    })
                }
                "zh-tw" -> {
                    val r1 = listOf("ㄅ","ㄆ","ㄇ","ㄈ","ㄉ","ㄊ","ㄋ","ㄌ","ㄍ","ㄎ")
                    val r2 = listOf("ㄏ","ㄐ","ㄑ","ㄒ","ㄓ","ㄔ","ㄕ","ㄖ","ㄗ","ㄘ")
                    val r3 = listOf("ㄙ","ㄧ","ㄨ","ㄩ","ㄚ","ㄛ","ㄜ")
                    rawRows.add(r1.mapIndexed { i, c -> NativeKey("TW1_$i", c, c) })
                    rawRows.add(r2.mapIndexed { i, c -> NativeKey("TW2_$i", c, c) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "聲調", "SHIFT", weight = 1.35f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> add(NativeKey("TW3_$i", c, c)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.45f, kind = KeyKind.BACKSPACE))
                    })
                }
                "en" -> {
                    val r1 = listOf("q","w","e","r","t","y","u","i","o","p")
                    val r2 = listOf("a","s","d","f","g","h","j","k","l")
                    val r3 = listOf("z","x","c","v","b","n","m")
                    rawRows.add(r1.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("E1_$i", v, v) })
                    rawRows.add(r2.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("E2_$i", v, v) })
                    rawRows.add(buildList {
                        add(NativeKey("SHIFT", "⇧", "SHIFT", weight = 1.4f, kind = KeyKind.SHIFT))
                        r3.forEachIndexed { i, c -> val v = if (isShift) c.uppercase() else c; add(NativeKey("E3_$i", v, v)) }
                        add(NativeKey("BACK", "⌫", "BACK", weight = 1.4f, kind = KeyKind.BACKSPACE))
                    })
                }
                else -> {
                    val r1 = listOf("q","w","e","r","t","y","u","i","o","p")
                    val r2 = if (languageId == "es") listOf("a","s","d","f","g","h","j","k","l","ñ") else listOf("a","s","d","f","g","h","j","k","l")
                    val r3 = listOf("z","x","c","v","b","n","m")
                    rawRows.add(r1.mapIndexed { i, c -> val v = if (isShift) c.uppercase() else c; NativeKey("L1_$i", v, v) })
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
                NativeKey("DOT", ".", ".", weight = 0.9f, kind = KeyKind.CHAR),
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

    fun getSuggestions(languageId: String, token: String): List<String> {
        val q = token.trim().lowercase()
        val list = when (languageId) {
            "ko" -> listOf("안녕하세요", "감사합니다", "사랑해요", "좋아요", "오늘", "지금", "부산", "서울", "친구", "한국어", "괜찮아요", "화이팅")
            "ja" -> listOf("ありがとう", "おはよう", "こんにちは", "かわいい", "すごい", "いま", "にほんご", "すみません", "わたし", "おやすみ")
            "zh-cn" -> listOf("你好", "谢谢", "可以", "没关系", "我喜欢", "现在", "今天", "朋友", "漂亮", "晚安")
            "zh-tw" -> listOf("你好", "謝謝", "沒關係", "台灣", "台北", "現在", "今天", "漂亮", "晚安", "早安")
            "th" -> listOf("สวัสดี", "ขอบคุณ", "สบายดีไหม", "น่ารัก", "วันนี้", "พรุ่งนี้", "โอเค", "รักนะ")
            "en" -> listOf("hello", "thanks", "transparent", "floating", "amazing", "keyboard", "today", "perfect", "great", "light")
            else -> listOf("hola", "gracias", "teclado", "transparente", "brillante", "genial", "ahora", "mañana", "colores", "luz", "perfecto")
        }
        if (q.isEmpty()) return list.take(5)
        val matched = list.filter { it.lowercase().contains(q) }
        return (matched + list).distinct().take(5)
    }
}

/** Compositor silábico Hangul básico offline (ㅂ+ㅏ+ㄴ -> 반) */
object HangulComposer {
    private val initials = listOf('ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ')
    private val medials = listOf('ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅘ','ㅙ','ㅚ','ㅛ','ㅜ','ㅝ','ㅞ','ㅟ','ㅠ','ㅡ','ㅢ','ㅣ')
    private val finals = listOf('\u0000','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ')

    fun tryCompose(prevChar: Char?, newJamo: Char): String? {
        if (prevChar == null) return null
        val code = prevChar.code
        val choIdx = initials.indexOf(prevChar)
        val jungIdx = medials.indexOf(newJamo)
        if (choIdx >= 0 && jungIdx >= 0) {
            return (0xAC00 + choIdx * 21 * 28 + jungIdx * 28).toChar().toString()
        }
        if (code in 0xAC00..0xD7A3) {
            val offset = code - 0xAC00
            val jong = offset % 28
            val jongIdx = finals.indexOf(newJamo)
            if (jong == 0 && jongIdx > 0) {
                return (code + jongIdx).toChar().toString()
            }
        }
        return null
    }
}
