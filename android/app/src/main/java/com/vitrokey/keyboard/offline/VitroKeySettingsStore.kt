package com.vitrokey.keyboard.offline

import android.content.Context
import androidx.compose.ui.graphics.Color

data class VitroKeyLiveConfig(
    val keyboardForm: String = VitroKeyThemeConfig.KEYBOARD_FORM,
    val keyboardSize: String = VitroKeyThemeConfig.KEYBOARD_SIZE,
    val oneHandedMode: String = VitroKeyThemeConfig.ONE_HANDED_MODE,
    val keyHeightDp: Float = VitroKeyThemeConfig.KEY_HEIGHT_DP,
    val keyboardWidthFraction: Float = VitroKeyThemeConfig.KEYBOARD_WIDTH_FRACTION,
    val keyboardBottomOffsetDp: Float = VitroKeyThemeConfig.KEYBOARD_BOTTOM_OFFSET_DP,
    val keyboardAlign: String = VitroKeyThemeConfig.KEYBOARD_ALIGN,
    val keyShape: String = VitroKeyThemeConfig.KEY_SHAPE,
    val languageId: String = VitroKeyThemeConfig.DEFAULT_LANGUAGE,
    val koDialect: String = VitroKeyThemeConfig.KO_DIALECT,
    val paletteId: String = VitroKeyThemeConfig.PALETTE_ID,
    val useCustomColor: Boolean = VitroKeyThemeConfig.USE_CUSTOM_COLOR,
    val customAccentHex: Long = VitroKeyThemeConfig.CUSTOM_ACCENT_HEX,
    val lightBlendMode: String = VitroKeyThemeConfig.LIGHT_BLEND_MODE,
    val gradientDirection: String = VitroKeyThemeConfig.GRADIENT_DIRECTION,
    val activeEffects: Set<String> = VitroKeyThemeConfig.ACTIVE_EFFECTS.toSet(),
    val fxAmbientLight: Boolean = VitroKeyThemeConfig.FX_AMBIENT_LIGHT,
    val fxIridescentMotion: Boolean = VitroKeyThemeConfig.FX_IRIDESCENT_MOTION,
    val fxGlowHalos: Boolean = VitroKeyThemeConfig.FX_GLOW_HALOS,
    val fxSpecularGloss: Boolean = VitroKeyThemeConfig.FX_SPECULAR_GLOSS,
    val fxTapPop: Boolean = VitroKeyThemeConfig.FX_TAP_POP,
    val fxKeySparks: Boolean = VitroKeyThemeConfig.FX_KEY_SPARKS,
    val fxTapBloom: Boolean = VitroKeyThemeConfig.FX_TAP_BLOOM,
    val floatingMode: Boolean = VitroKeyThemeConfig.FLOATING_MODE,
    val blendWithBackground: Boolean = VitroKeyThemeConfig.BLEND_WITH_BACKGROUND,
    val ultraFastGpu: Boolean = VitroKeyThemeConfig.ULTRA_FAST_GPU_RENDER,
    val showTopStrip: Boolean = VitroKeyThemeConfig.SHOW_TOP_STRIP,
    val showNumberRow: Boolean = VitroKeyThemeConfig.SHOW_NUMBER_ROW,
    val showNumberHints: Boolean = VitroKeyThemeConfig.SHOW_NUMBER_HINTS,
    val showSuggestions: Boolean = VitroKeyThemeConfig.SHOW_SUGGESTIONS,
    val showKeyPopup: Boolean = VitroKeyThemeConfig.SHOW_KEY_POPUP,
    val autoCapitalize: Boolean = VitroKeyThemeConfig.AUTO_CAPITALIZE,
    val doubleSpacePeriod: Boolean = VitroKeyThemeConfig.DOUBLE_SPACE_PERIOD,
    val glideTyping: Boolean = VitroKeyThemeConfig.GLIDE_TYPING,
    val swipeDeleteWords: Boolean = VitroKeyThemeConfig.SWIPE_DELETE_WORDS,
    val keyOpacityAlpha: Float = VitroKeyThemeConfig.KEY_OPACITY_ALPHA,
    val borderWidthDp: Float = VitroKeyThemeConfig.BORDER_WIDTH_DP,
    val cornerRadiusDp: Float = VitroKeyThemeConfig.CORNER_RADIUS_DP,
    val keyGapDp: Float = VitroKeyThemeConfig.KEY_GAP_DP,
    val specularHighlight: Float = VitroKeyThemeConfig.SPECULAR_HIGHLIGHT,
    val lightBrightness: Float = VitroKeyThemeConfig.LIGHT_BRIGHTNESS,
    val colorIntensity: Float = VitroKeyThemeConfig.COLOR_INTENSITY,
    val glowRadiusDp: Float = VitroKeyThemeConfig.GLOW_RADIUS_DP,
    val fxSpeed: Float = VitroKeyThemeConfig.FX_SPEED_MULTIPLIER,
    val sparkCount: Int = VitroKeyThemeConfig.SPARK_PARTICLES,
    val pressScale: Float = VitroKeyThemeConfig.PRESS_SCALE,
    val vibrationEnabled: Boolean = VitroKeyThemeConfig.VIBRATION_ENABLED,
    val hapticDurationMs: Long = VitroKeyThemeConfig.HAPTIC_DURATION_MS,
    val hapticAmplitude: Int = VitroKeyThemeConfig.HAPTIC_AMPLITUDE
) {
    fun resolveColors(): List<Color> {
        val preset = VitroKeyThemeConfig.palettes.find { it.id == paletteId }
        val base = preset?.colorLongs?.map { Color(it) } ?: VitroKeyThemeConfig.iridescentColors
        return if (useCustomColor) {
            listOf(Color(customAccentHex)) + base.drop(1)
        } else {
            base
        }
    }
}

object VitroKeySettingsStore {
    private const val PREFS_NAME = "vitrokey_offline_prefs"
    private const val KEY_PENDING_VOICE = "pending_voice_text"
    private const val KEY_CLIPS = "local_clipboard_items"
    private const val KEY_PINNED_CLIPS = "local_clipboard_pinned"
    private const val CLIP_SEP = "\u001F"

    fun load(context: Context): VitroKeyLiveConfig {
        val p = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (!p.contains("initialized")) {
            return VitroKeyLiveConfig()
        }
        val effects = p.getStringSet("activeEffects", VitroKeyThemeConfig.ACTIVE_EFFECTS.toSet())
            ?: VitroKeyThemeConfig.ACTIVE_EFFECTS.toSet()

        return VitroKeyLiveConfig(
            keyboardForm = p.getString("keyboardForm", VitroKeyThemeConfig.KEYBOARD_FORM) ?: VitroKeyThemeConfig.KEYBOARD_FORM,
            keyboardSize = p.getString("keyboardSize", VitroKeyThemeConfig.KEYBOARD_SIZE) ?: VitroKeyThemeConfig.KEYBOARD_SIZE,
            oneHandedMode = p.getString("oneHandedMode", VitroKeyThemeConfig.ONE_HANDED_MODE) ?: VitroKeyThemeConfig.ONE_HANDED_MODE,
            keyHeightDp = p.getFloat("keyHeightDp", VitroKeyThemeConfig.KEY_HEIGHT_DP),
            keyboardWidthFraction = p.getFloat("keyboardWidthFraction", VitroKeyThemeConfig.KEYBOARD_WIDTH_FRACTION),
            keyboardBottomOffsetDp = p.getFloat("keyboardBottomOffsetDp", VitroKeyThemeConfig.KEYBOARD_BOTTOM_OFFSET_DP),
            keyboardAlign = p.getString("keyboardAlign", VitroKeyThemeConfig.KEYBOARD_ALIGN) ?: VitroKeyThemeConfig.KEYBOARD_ALIGN,
            keyShape = p.getString("keyShape", VitroKeyThemeConfig.KEY_SHAPE) ?: VitroKeyThemeConfig.KEY_SHAPE,
            languageId = p.getString("languageId", VitroKeyThemeConfig.DEFAULT_LANGUAGE) ?: VitroKeyThemeConfig.DEFAULT_LANGUAGE,
            koDialect = p.getString("koDialect", VitroKeyThemeConfig.KO_DIALECT) ?: VitroKeyThemeConfig.KO_DIALECT,
            paletteId = p.getString("paletteId", VitroKeyThemeConfig.PALETTE_ID) ?: VitroKeyThemeConfig.PALETTE_ID,
            useCustomColor = p.getBoolean("useCustomColor", VitroKeyThemeConfig.USE_CUSTOM_COLOR),
            customAccentHex = p.getLong("customAccentHex", VitroKeyThemeConfig.CUSTOM_ACCENT_HEX),
            lightBlendMode = p.getString("lightBlendMode", VitroKeyThemeConfig.LIGHT_BLEND_MODE) ?: VitroKeyThemeConfig.LIGHT_BLEND_MODE,
            gradientDirection = p.getString("gradientDirection", VitroKeyThemeConfig.GRADIENT_DIRECTION) ?: VitroKeyThemeConfig.GRADIENT_DIRECTION,
            activeEffects = effects.toSet(),
            fxAmbientLight = p.getBoolean("fxAmbientLight", VitroKeyThemeConfig.FX_AMBIENT_LIGHT),
            fxIridescentMotion = p.getBoolean("fxIridescentMotion", VitroKeyThemeConfig.FX_IRIDESCENT_MOTION),
            fxGlowHalos = p.getBoolean("fxGlowHalos", VitroKeyThemeConfig.FX_GLOW_HALOS),
            fxSpecularGloss = p.getBoolean("fxSpecularGloss", VitroKeyThemeConfig.FX_SPECULAR_GLOSS),
            fxTapPop = p.getBoolean("fxTapPop", VitroKeyThemeConfig.FX_TAP_POP),
            fxKeySparks = p.getBoolean("fxKeySparks", VitroKeyThemeConfig.FX_KEY_SPARKS),
            fxTapBloom = p.getBoolean("fxTapBloom", VitroKeyThemeConfig.FX_TAP_BLOOM),
            floatingMode = p.getBoolean("floatingMode", VitroKeyThemeConfig.FLOATING_MODE),
            blendWithBackground = p.getBoolean("blendWithBackground", VitroKeyThemeConfig.BLEND_WITH_BACKGROUND),
            ultraFastGpu = p.getBoolean("ultraFastGpu", VitroKeyThemeConfig.ULTRA_FAST_GPU_RENDER),
            showTopStrip = p.getBoolean("showTopStrip", VitroKeyThemeConfig.SHOW_TOP_STRIP),
            showNumberRow = p.getBoolean("showNumberRow", VitroKeyThemeConfig.SHOW_NUMBER_ROW),
            showNumberHints = p.getBoolean("showNumberHints", VitroKeyThemeConfig.SHOW_NUMBER_HINTS),
            showSuggestions = p.getBoolean("showSuggestions", VitroKeyThemeConfig.SHOW_SUGGESTIONS),
            showKeyPopup = p.getBoolean("showKeyPopup", VitroKeyThemeConfig.SHOW_KEY_POPUP),
            autoCapitalize = p.getBoolean("autoCapitalize", VitroKeyThemeConfig.AUTO_CAPITALIZE),
            doubleSpacePeriod = p.getBoolean("doubleSpacePeriod", VitroKeyThemeConfig.DOUBLE_SPACE_PERIOD),
            glideTyping = p.getBoolean("glideTyping", VitroKeyThemeConfig.GLIDE_TYPING),
            swipeDeleteWords = p.getBoolean("swipeDeleteWords", VitroKeyThemeConfig.SWIPE_DELETE_WORDS),
            keyOpacityAlpha = p.getFloat("keyOpacityAlpha", VitroKeyThemeConfig.KEY_OPACITY_ALPHA),
            borderWidthDp = p.getFloat("borderWidthDp", VitroKeyThemeConfig.BORDER_WIDTH_DP),
            cornerRadiusDp = p.getFloat("cornerRadiusDp", VitroKeyThemeConfig.CORNER_RADIUS_DP),
            keyGapDp = p.getFloat("keyGapDp", VitroKeyThemeConfig.KEY_GAP_DP),
            specularHighlight = p.getFloat("specularHighlight", VitroKeyThemeConfig.SPECULAR_HIGHLIGHT),
            lightBrightness = p.getFloat("lightBrightness", VitroKeyThemeConfig.LIGHT_BRIGHTNESS),
            colorIntensity = p.getFloat("colorIntensity", VitroKeyThemeConfig.COLOR_INTENSITY),
            glowRadiusDp = p.getFloat("glowRadiusDp", VitroKeyThemeConfig.GLOW_RADIUS_DP),
            fxSpeed = p.getFloat("fxSpeed", VitroKeyThemeConfig.FX_SPEED_MULTIPLIER),
            sparkCount = p.getInt("sparkCount", VitroKeyThemeConfig.SPARK_PARTICLES),
            pressScale = p.getFloat("pressScale", VitroKeyThemeConfig.PRESS_SCALE),
            vibrationEnabled = p.getBoolean("vibrationEnabled", VitroKeyThemeConfig.VIBRATION_ENABLED),
            hapticDurationMs = p.getLong("hapticDurationMs", VitroKeyThemeConfig.HAPTIC_DURATION_MS),
            hapticAmplitude = p.getInt("hapticAmplitude", VitroKeyThemeConfig.HAPTIC_AMPLITUDE)
        )
    }

    fun save(context: Context, cfg: VitroKeyLiveConfig) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putBoolean("initialized", true)
            .putString("keyboardForm", cfg.keyboardForm)
            .putString("keyboardSize", cfg.keyboardSize)
            .putString("oneHandedMode", cfg.oneHandedMode)
            .putFloat("keyHeightDp", cfg.keyHeightDp)
            .putFloat("keyboardWidthFraction", cfg.keyboardWidthFraction)
            .putFloat("keyboardBottomOffsetDp", cfg.keyboardBottomOffsetDp)
            .putString("keyboardAlign", cfg.keyboardAlign)
            .putString("keyShape", cfg.keyShape)
            .putString("languageId", cfg.languageId)
            .putString("koDialect", cfg.koDialect)
            .putString("paletteId", cfg.paletteId)
            .putBoolean("useCustomColor", cfg.useCustomColor)
            .putLong("customAccentHex", cfg.customAccentHex)
            .putString("lightBlendMode", cfg.lightBlendMode)
            .putString("gradientDirection", cfg.gradientDirection)
            .putStringSet("activeEffects", cfg.activeEffects.toSet())
            .putBoolean("fxAmbientLight", cfg.fxAmbientLight)
            .putBoolean("fxIridescentMotion", cfg.fxIridescentMotion)
            .putBoolean("fxGlowHalos", cfg.fxGlowHalos)
            .putBoolean("fxSpecularGloss", cfg.fxSpecularGloss)
            .putBoolean("fxTapPop", cfg.fxTapPop)
            .putBoolean("fxKeySparks", cfg.fxKeySparks)
            .putBoolean("fxTapBloom", cfg.fxTapBloom)
            .putBoolean("floatingMode", cfg.floatingMode)
            .putBoolean("blendWithBackground", cfg.blendWithBackground)
            .putBoolean("ultraFastGpu", cfg.ultraFastGpu)
            .putBoolean("showTopStrip", cfg.showTopStrip)
            .putBoolean("showNumberRow", cfg.showNumberRow)
            .putBoolean("showNumberHints", cfg.showNumberHints)
            .putBoolean("showSuggestions", cfg.showSuggestions)
            .putBoolean("showKeyPopup", cfg.showKeyPopup)
            .putBoolean("autoCapitalize", cfg.autoCapitalize)
            .putBoolean("doubleSpacePeriod", cfg.doubleSpacePeriod)
            .putBoolean("glideTyping", cfg.glideTyping)
            .putBoolean("swipeDeleteWords", cfg.swipeDeleteWords)
            .putFloat("keyOpacityAlpha", cfg.keyOpacityAlpha)
            .putFloat("borderWidthDp", cfg.borderWidthDp)
            .putFloat("cornerRadiusDp", cfg.cornerRadiusDp)
            .putFloat("keyGapDp", cfg.keyGapDp)
            .putFloat("specularHighlight", cfg.specularHighlight)
            .putFloat("lightBrightness", cfg.lightBrightness)
            .putFloat("colorIntensity", cfg.colorIntensity)
            .putFloat("glowRadiusDp", cfg.glowRadiusDp)
            .putFloat("fxSpeed", cfg.fxSpeed)
            .putInt("sparkCount", cfg.sparkCount)
            .putFloat("pressScale", cfg.pressScale)
            .putBoolean("vibrationEnabled", cfg.vibrationEnabled)
            .putLong("hapticDurationMs", cfg.hapticDurationMs)
            .putInt("hapticAmplitude", cfg.hapticAmplitude)
            .apply()
    }

    fun loadClipboardItems(context: Context): List<String> {
        val p = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = p.getString(KEY_CLIPS, null)
        if (raw == null) {
            return listOf(
                "Teclas flotantes tornasol ✨",
                "100% offline sin permisos de red",
                "안녕하세요 · こんにちは · 你好 · สวัสดี"
            )
        }
        return raw.split(CLIP_SEP).filter { it.isNotEmpty() }
    }

    fun loadPinnedClips(context: Context): Set<String> {
        val p = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val raw = p.getString(KEY_PINNED_CLIPS, null)
            ?: return setOf("100% offline sin permisos de red")
        return raw.split(CLIP_SEP).filter { it.isNotEmpty() }.toSet()
    }

    fun saveClipboardState(context: Context, items: List<String>, pinned: Set<String>) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_CLIPS, items.take(20).joinToString(CLIP_SEP))
            .putString(KEY_PINNED_CLIPS, pinned.joinToString(CLIP_SEP))
            .apply()
    }

    fun setPendingVoiceText(context: Context, text: String) {
        context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE).edit()
            .putString(KEY_PENDING_VOICE, text)
            .apply()
    }

    fun consumePendingVoiceText(context: Context): String? {
        val p = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val txt = p.getString(KEY_PENDING_VOICE, null)
        if (txt != null) {
            p.edit().remove(KEY_PENDING_VOICE).apply()
        }
        return txt
    }

    fun resetToStudioDefaults(context: Context): VitroKeyLiveConfig {
        val defaults = VitroKeyLiveConfig()
        save(context, defaults)
        return defaults
    }
}
