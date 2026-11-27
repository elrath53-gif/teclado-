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
    const val KEY_HEIGHT_DP = 43f
    const val KEYBOARD_WIDTH_FRACTION = 1.00f
    const val KEY_SHAPE = "bevel"
    const val DEFAULT_LANGUAGE = "es"
    const val PALETTE_ID = "prism-aura"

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
    const val SHOW_SUGGESTIONS = true
    const val SHOW_KEY_POPUP = true

    const val KEY_OPACITY_ALPHA = 0.14f
    const val GLASS_BLUR_DP = 10f
    const val BORDER_WIDTH_DP = 1.5f
    const val CORNER_RADIUS_DP = 14f
    const val KEY_GAP_DP = 5f
    const val SPECULAR_HIGHLIGHT = 0.65f

    const val LIGHT_BRIGHTNESS = 0.90f
    const val COLOR_INTENSITY = 0.92f
    const val GLOW_RADIUS_DP = 20f
    const val FX_SPEED_MULTIPLIER = 6f
    const val SPARK_PARTICLES = 4
    const val PRESS_SCALE = 0.93f
    const val REBOUND_DURATION_MS = 160

    const val VIBRATION_ENABLED = true
    const val HAPTIC_DURATION_MS = 11L
    const val HAPTIC_AMPLITUDE = 190

    val palettes = listOf(
        PalettePreset("prism-aura", "Prisma Aurora", listOf(0xFF00F5D4, 0xFF38BDF8, 0xFFE879F9, 0xFFFDE047)),
        PalettePreset("cyber-opal", "Ópalo Cibernético", listOf(0xFF22D3EE, 0xFF818CF8, 0xFFF472B6, 0xFF34D399)),
        PalettePreset("sunset-pearl", "Perla Solar", listOf(0xFFFB7185, 0xFFF59E0B, 0xFFA855F7, 0xFF38BDF8)),
        PalettePreset("arctic-ice", "Cristal Ártico", listOf(0xFFE0F2FE, 0xFF38BDF8, 0xFF6366F1, 0xFFA5F3FC)),
        PalettePreset("tokyo-neon", "Neón Tokio", listOf(0xFFFF007F, 0xFF7928CA, 0xFF00DFD8, 0xFFFFD600)),
        PalettePreset("emerald-flux", "Flujo Esmeralda", listOf(0xFF10B981, 0xFF06B6D4, 0xFFA3E635, 0xFF3B82F6)),
        PalettePreset("violet-haze", "Bruma Amatista", listOf(0xFFC084FC, 0xFFF43F5E, 0xFF60A5FA, 0xFFF9A8D4)),
        PalettePreset("solar-flare", "Llama Solar", listOf(0xFFFB923C, 0xFFFACC15, 0xFFF43F5E, 0xFFFDE047)),
        PalettePreset("crimson-volt", "Voltio Carmesí", listOf(0xFFEF4444, 0xFFF97316, 0xFFEC4899, 0xFFFCA5A5)),
        PalettePreset("oceanic-depth", "Abismo Marino", listOf(0xFF0EA5E9, 0xFF2563EB, 0xFF2DD4BF, 0xFFBAE6FD)),
        PalettePreset("mint-plasma", "Plasma Menta", listOf(0xFF6EE7B7, 0xFF3B82F6, 0xFF22D3EE, 0xFFA7F3D0)),
        PalettePreset("gold-iris", "Oro Tornasol", listOf(0xFFFDE047, 0xFFF59E0B, 0xFF38BDF8, 0xFFF472B6)),
        PalettePreset("magenta-core", "Núcleo Magenta", listOf(0xFFE879F9, 0xFFEC4899, 0xFF8B5CF6, 0xFF22D3EE)),
        PalettePreset("lime-laser", "Láser Lima", listOf(0xFF84CC16, 0xFF22C55E, 0xFF06B6D4, 0xFFFEF08A)),
        PalettePreset("ice-orchid", "Orquídea Helada", listOf(0xFFDDD6FE, 0xFFC084FC, 0xFF38BDF8, 0xFFFBCFE8)),
        PalettePreset("mono-diamond", "Diamante Puro", listOf(0xFFFFFFFF, 0xFFE2E8F0, 0xFF94A3B8, 0xFF38BDF8))
    )

    val iridescentColors = listOf(
        Color(0xFF00F5D4),
        Color(0xFF38BDF8),
        Color(0xFFE879F9),
        Color(0xFFFDE047),
    )
}
