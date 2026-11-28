package com.vitrokey.keyboard.offline

import androidx.compose.ui.graphics.Color

data class PalettePreset(
    val id: String,
    val name: String,
    val colorLongs: List<Long>
)

/**
 * Valores iniciales para VitroKey Nativo Offline.
 * En el teléfono puedes modificarlos en vivo desde la app de Ajustes VitroKey.
 */
object VitroKeyThemeConfig {
    const val KEYBOARD_FORM = "standard"
    const val KEYBOARD_SIZE = "md"
    const val ONE_HANDED_MODE = "off"
    const val KEY_HEIGHT_DP = 43f
    const val KEYBOARD_WIDTH_FRACTION = 1.00f
    const val KEYBOARD_BOTTOM_OFFSET_DP = 0f
    const val KEYBOARD_ALIGN = "center"
    const val KEY_SHAPE = "bevel"
    const val DEFAULT_LANGUAGE = "es"
    const val KO_DIALECT = "all"
    const val PALETTE_ID = "prisma-clasico"
    const val USE_CUSTOM_COLOR = false
    const val CUSTOM_ACCENT_HEX = 0xFF00E5FFL
    const val LIGHT_BLEND_MODE = "normal"
    const val GRADIENT_DIRECTION = "diagonal"

    val ACTIVE_EFFECTS = listOf("kaleidoscope", "ripple")
    const val FX_AMBIENT_LIGHT = true
    const val FX_IRIDESCENT_MOTION = true
    const val FX_GLOW_HALOS = true
    const val FX_SPECULAR_GLOSS = true
    const val FX_TAP_POP = true
    const val FX_KEY_SPARKS = true
    const val FX_TAP_BLOOM = true

    const val FLOATING_MODE = true
    const val BLEND_WITH_BACKGROUND = true
    const val ULTRA_FAST_GPU_RENDER = true
    const val SHOW_TOP_STRIP = true
    const val SHOW_NUMBER_ROW = true
    const val SHOW_NUMBER_HINTS = true
    const val SHOW_SUGGESTIONS = true
    const val SHOW_KEY_POPUP = true
    const val AUTO_CAPITALIZE = true
    const val DOUBLE_SPACE_PERIOD = true
    const val GLIDE_TYPING = true
    const val SWIPE_DELETE_WORDS = true

    const val KEY_OPACITY_ALPHA = 0.16f
    const val GLASS_BLUR_DP = 10f
    const val BORDER_WIDTH_DP = 1.4f
    const val CORNER_RADIUS_DP = 11f
    const val KEY_GAP_DP = 6f
    const val SPECULAR_HIGHLIGHT = 0.42f

    const val LIGHT_BRIGHTNESS = 0.92f
    const val COLOR_INTENSITY = 0.88f
    const val GLOW_RADIUS_DP = 18f
    const val FX_SPEED_MULTIPLIER = 6f
    const val SPARK_PARTICLES = 6
    const val PRESS_SCALE = 0.92f
    const val REBOUND_DURATION_MS = 120

    const val VIBRATION_ENABLED = true
    const val HAPTIC_DURATION_MS = 11L
    const val HAPTIC_AMPLITUDE = 204

    val palettes = listOf(
        PalettePreset("prisma-clasico", "Prisma Vibrante", listOf(0xFF00E5FF, 0xFFFF3CAC, 0xFFFFD60A, 0xFF9D4EDD)),
        PalettePreset("aurora-polar", "Aurora Eléctrica", listOf(0xFF00F5D4, 0xFF00BBF9, 0xFF9B5DE5, 0xFFF15BB5)),
        PalettePreset("opalo-solar", "Ópalo Neón", listOf(0xFFFF9E00, 0xFFFF007F, 0xFFFFE66D, 0xFFC77DFF)),
        PalettePreset("cobalto-violeta", "Tornasol Cósmico", listOf(0xFF4361EE, 0xFFF72585, 0xFF4CC9F0, 0xFFB5179E)),
        PalettePreset("esmeralda-electrica", "Esmeralda Láser", listOf(0xFF00FF87, 0xFF60EFFF, 0xFFB8FB3C, 0xFF00D9F5)),
        PalettePreset("rubi-cuarzo", "Rubí Cuarzo", listOf(0xFFFF2A6D, 0xFFFF6B6B, 0xFFFFB4A2, 0xFFFF4D8D)),
        PalettePreset("zafiro-polar", "Zafiro Polar", listOf(0xFF38BDF8, 0xFF2563EB, 0xFFA5F3FC, 0xFF818CF8)),
        PalettePreset("ambar-solar", "Ámbar Solar", listOf(0xFFFBBF24, 0xFFF97316, 0xFFFEF08A, 0xFFFB7185)),
        PalettePreset("lavanda-cristal", "Lavanda Cristal", listOf(0xFFC084FC, 0xFFF472B6, 0xFF93C5FD, 0xFFE9D5FF)),
        PalettePreset("ciber-jade", "Ciber Jade", listOf(0xFF2DD4BF, 0xFF10B981, 0xFF22D3EE, 0xFFA3E635)),
        PalettePreset("oro-blanco", "Nieve Dicróica", listOf(0xFFFFFFFF, 0xFFBAE6FD, 0xFFFBCFE8, 0xFFFEF3C7)),
        PalettePreset("fucsia-sakura", "Sakura Luminoso", listOf(0xFFFB7185, 0xFFEC4899, 0xFFFDE68A, 0xFFF9A8D4)),
        PalettePreset("oceano-bio", "Océano Bioluminiscente", listOf(0xFF06B6D4, 0xFF3B82F6, 0xFF00F5D4, 0xFF6366F1)),
        PalettePreset("arcoiris-total", "Arcoíris Total", listOf(0xFFFF0055, 0xFFFFCC00, 0xFF00FF99, 0xFF00AAFF)),
        PalettePreset("neon-cristal-cian", "Neón Cristal Cian", listOf(0xFF00FFFF, 0xFF38BDF8, 0xFFFFFFFF, 0xFFFF2E93)),
        PalettePreset("tornasol-hielo", "Tornasol Hielo", listOf(0xFFE0F2FE, 0xFF67E8F9, 0xFFF0ABFC, 0xFFA7F3D0)),
        PalettePreset("cyber-sakura", "Sakura Cyber", listOf(0xFFFF5CA8, 0xFFFFF1F7, 0xFF22D3EE, 0xFFA855F7)),
        PalettePreset("quantum-teal", "Turquesa Cuántico", listOf(0xFF14B8A6, 0xFF5EEAD4, 0xFF818CF8, 0xFFE0F2FE)),
        PalettePreset("inferno-glass", "Vidrio Ígneo", listOf(0xFFEF4444, 0xFFF97316, 0xFFFEF08A, 0xFFEC4899)),
        PalettePreset("galaxy-indigo", "Índigo Galaxia", listOf(0xFF4F46E5, 0xFF8B5CF6, 0xFFEC4899, 0xFF38BDF8)),
        PalettePreset("bioluminescent", "Bioluminiscente", listOf(0xFF22C55E, 0xFF00F5D4, 0xFF0EA5E9, 0xFFA3E635)),
        PalettePreset("holo-peach", "Durazno Tornasol", listOf(0xFFFB7185, 0xFFFDBA74, 0xFFFDE68A, 0xFFC084FC)),
        PalettePreset("vaporwave-99", "Vaporwave 99", listOf(0xFFFF00A8, 0xFF00F0FF, 0xFFFFEE00, 0xFF7C3AED)),
        PalettePreset("obsidian-gold", "Obsidiana Oro", listOf(0xFFFACC15, 0xFFF59E0B, 0xFFFEF9C3, 0xFF38BDF8)),
        PalettePreset("magia-arcana", "Magia Arcana", listOf(0xFFC084FC, 0xFF38BDF8, 0xFFFDE047, 0xFFE879F9)),
        PalettePreset("naturaleza-magica", "Naturaleza Mágica", listOf(0xFF34D399, 0xFFA3E635, 0xFF2DD4BF, 0xFFFDE68A)),
        PalettePreset("cosmos-nebulosa", "Cosmos Nebulosa", listOf(0xFF818CF8, 0xFFF472B6, 0xFF22D3EE, 0xFFDDD6FE)),
        PalettePreset("luz-cristal-pura", "Cristal Luz Pura", listOf(0xFFFFFFFF, 0xFFE0F2FE, 0xFFBAE6FD, 0xFFF5F3FF))
    )

    val customSwatches = listOf(
        0xFF00F5D4L,
        0xFF38BDF8L,
        0xFFE879F9L,
        0xFFFF007FL,
        0xFFFACC15L,
        0xFF34D399L,
        0xFFFB7185L,
        0xFFFFFFFFL
    )

    val iridescentColors = listOf(
        Color(0xFF00E5FF),
        Color(0xFFFF3CAC),
        Color(0xFFFFD60A),
        Color(0xFF9D4EDD),
    )
}
