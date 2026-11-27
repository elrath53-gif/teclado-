import { IRIDESCENT_PALETTES, KeyboardConfig } from '../types/keyboard';

export interface AndroidFileArtifact {
  id:
    | 'manifest'
    | 'theme'
    | 'store'
    | 'languages'
    | 'fx'
    | 'service'
    | 'settingsActivity'
    | 'method'
    | 'gradle'
    | 'rootGradle'
    | 'settings'
    | 'properties'
    | 'strings'
    | 'github'
    | 'readme';
  filename: string;
  language: string;
  description: string;
  content: string;
  showTab?: boolean;
}

export function generateAndroidArtifacts(config: KeyboardConfig): AndroidFileArtifact[] {
  const palette =
    IRIDESCENT_PALETTES.find((p) => p.id === config.paletteId) ?? IRIDESCENT_PALETTES[0];
  const colors = config.useCustomColor
    ? [config.customAccentHex, palette.colors[1], palette.colors[2], palette.colors[3]]
    : palette.colors;

  const hapticMs =
    config.hapticId === 'mechanical'
      ? 8
      : config.hapticId === 'crystal'
      ? 11
      : config.hapticId === 'soft'
      ? 14
      : 18;

  const activeFxList = (config.activeEffects ?? [config.effectId])
    .map((fx) => `"${fx}"`)
    .join(', ');

  const paletteKotlinEntries = IRIDESCENT_PALETTES.map(
    (p) =>
      `        PalettePreset("${p.id}", "${p.name}", listOf(${p.colors
        .map((c) => `0xFF${c.replace('#', '').toUpperCase()}`)
        .join(', ')}))`
  ).join(',\n');

  const androidManifest = `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <!-- PRIVACIDAD ESTRICTA: Sin permiso INTERNET ni ACCESS_NETWORK_STATE.
         Android bloquea físicamente cualquier envío de datos en todas las apps y navegadores. -->
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="false"
        android:hardwareAccelerated="true"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@android:style/Theme.DeviceDefault.NoActionBar">

        <!-- App nativa de ajustes (estilo Gboard): se abre solo para configurar y activar el teclado -->
        <activity
            android:name=".VitroKeySettingsActivity"
            android:exported="true"
            android:label="@string/app_name"
            android:windowSoftInputMode="adjustResize">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- Servicio IME nativo: aparece automáticamente SOLO cuando escribes en Galería, WhatsApp, Chrome o juegos -->
        <service
            android:name=".VitroKeyImeService"
            android:exported="true"
            android:label="@string/ime_name"
            android:permission="android.permission.BIND_INPUT_METHOD">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>
    </application>
</manifest>`;

  const themeConfigKt = `package com.vitrokey.keyboard.offline

import androidx.compose.ui.graphics.Color

data class PalettePreset(
    val id: String,
    val name: String,
    val colorLongs: List<Long>
)

/**
 * Valores iniciales generados desde tu diseño en VitroKey Studio.
 * En el teléfono puedes modificarlos en vivo desde la app de Ajustes VitroKey.
 */
object VitroKeyThemeConfig {
    const val KEYBOARD_FORM = "${config.keyboardForm}"
    const val KEYBOARD_SIZE = "${config.keyboardSize}"
    const val KEY_HEIGHT_DP = ${config.keyHeightPx}f
    const val KEYBOARD_WIDTH_FRACTION = ${(config.keyboardWidthPct / 100).toFixed(2)}f
    const val KEY_SHAPE = "${config.keyShape}"
    const val DEFAULT_LANGUAGE = "${config.languageId}"
    const val PALETTE_ID = "${config.paletteId}"

    val ACTIVE_EFFECTS = listOf(${activeFxList})
    const val FX_AMBIENT_LIGHT = ${config.fxAmbientLight}
    const val FX_IRIDESCENT_MOTION = ${config.fxIridescentMotion}
    const val FX_GLOW_HALOS = ${config.fxGlowHalos}
    const val FX_SPECULAR_GLOSS = ${config.fxSpecularGloss}
    const val FX_TAP_POP = ${config.fxTapPop}
    const val FX_KEY_SPARKS = ${config.fxKeySparks}
    const val FX_TAP_BLOOM = ${config.fxTapBloom}

    const val FLOATING_MODE = ${config.floatingMode}
    const val BLEND_WITH_BACKGROUND = ${config.blendWithBackground}
    const val ULTRA_FAST_GPU_RENDER = ${config.ultraFastGpu}
    const val SHOW_TOP_STRIP = ${config.showTopStrip}
    const val SHOW_NUMBER_ROW = ${config.showNumberRow}
    const val SHOW_SUGGESTIONS = ${config.showSuggestions}
    const val SHOW_KEY_POPUP = ${config.showKeyPopup}

    const val KEY_OPACITY_ALPHA = ${(config.keyOpacity / 100).toFixed(2)}f
    const val GLASS_BLUR_DP = ${config.glassBlur}f
    const val BORDER_WIDTH_DP = ${config.borderThickness.toFixed(1)}f
    const val CORNER_RADIUS_DP = ${config.cornerRadius}f
    const val KEY_GAP_DP = ${config.keyGap}f
    const val SPECULAR_HIGHLIGHT = ${(config.specularHighlight / 100).toFixed(2)}f

    const val LIGHT_BRIGHTNESS = ${(config.lightBrightness / 100).toFixed(2)}f
    const val COLOR_INTENSITY = ${(config.colorIntensity / 100).toFixed(2)}f
    const val GLOW_RADIUS_DP = ${config.glowRadius}f
    const val FX_SPEED_MULTIPLIER = ${config.iridescentSpeed}f
    const val SPARK_PARTICLES = ${config.sparkCount}
    const val PRESS_SCALE = ${(config.pressDepth / 100).toFixed(2)}f
    const val REBOUND_DURATION_MS = ${config.reboundMs}

    const val VIBRATION_ENABLED = ${config.vibrationEnabled}
    const val HAPTIC_DURATION_MS = ${hapticMs}L
    const val HAPTIC_AMPLITUDE = ${Math.max(1, Math.min(255, Math.round((config.hapticIntensity / 100) * 255)))}

    val palettes = listOf(
${paletteKotlinEntries}
    )

    val iridescentColors = listOf(
        Color(0xFF${colors[0].replace('#', '').toUpperCase()}),
        Color(0xFF${colors[1].replace('#', '').toUpperCase()}),
        Color(0xFF${colors[2].replace('#', '').toUpperCase()}),
        Color(0xFF${colors[3].replace('#', '').toUpperCase()}),
    )
}`;

  const settingsStoreKt = `package com.vitrokey.keyboard.offline

import android.content.Context
import androidx.compose.ui.graphics.Color

data class VitroKeyLiveConfig(
    val keyboardForm: String = VitroKeyThemeConfig.KEYBOARD_FORM,
    val keyHeightDp: Float = VitroKeyThemeConfig.KEY_HEIGHT_DP,
    val keyboardWidthFraction: Float = VitroKeyThemeConfig.KEYBOARD_WIDTH_FRACTION,
    val keyShape: String = VitroKeyThemeConfig.KEY_SHAPE,
    val languageId: String = VitroKeyThemeConfig.DEFAULT_LANGUAGE,
    val paletteId: String = VitroKeyThemeConfig.PALETTE_ID,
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
    val showSuggestions: Boolean = VitroKeyThemeConfig.SHOW_SUGGESTIONS,
    val showKeyPopup: Boolean = VitroKeyThemeConfig.SHOW_KEY_POPUP,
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
        return preset?.colorLongs?.map { Color(it) } ?: VitroKeyThemeConfig.iridescentColors
    }
}

object VitroKeySettingsStore {
    private const val PREFS_NAME = "vitrokey_offline_prefs"

    fun load(context: Context): VitroKeyLiveConfig {
        val p = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        if (!p.contains("initialized")) {
            return VitroKeyLiveConfig()
        }
        val effects = p.getStringSet("activeEffects", VitroKeyThemeConfig.ACTIVE_EFFECTS.toSet())
            ?: VitroKeyThemeConfig.ACTIVE_EFFECTS.toSet()

        return VitroKeyLiveConfig(
            keyboardForm = p.getString("keyboardForm", VitroKeyThemeConfig.KEYBOARD_FORM) ?: VitroKeyThemeConfig.KEYBOARD_FORM,
            keyHeightDp = p.getFloat("keyHeightDp", VitroKeyThemeConfig.KEY_HEIGHT_DP),
            keyboardWidthFraction = p.getFloat("keyboardWidthFraction", VitroKeyThemeConfig.KEYBOARD_WIDTH_FRACTION),
            keyShape = p.getString("keyShape", VitroKeyThemeConfig.KEY_SHAPE) ?: VitroKeyThemeConfig.KEY_SHAPE,
            languageId = p.getString("languageId", VitroKeyThemeConfig.DEFAULT_LANGUAGE) ?: VitroKeyThemeConfig.DEFAULT_LANGUAGE,
            paletteId = p.getString("paletteId", VitroKeyThemeConfig.PALETTE_ID) ?: VitroKeyThemeConfig.PALETTE_ID,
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
            showSuggestions = p.getBoolean("showSuggestions", VitroKeyThemeConfig.SHOW_SUGGESTIONS),
            showKeyPopup = p.getBoolean("showKeyPopup", VitroKeyThemeConfig.SHOW_KEY_POPUP),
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
            .putFloat("keyHeightDp", cfg.keyHeightDp)
            .putFloat("keyboardWidthFraction", cfg.keyboardWidthFraction)
            .putString("keyShape", cfg.keyShape)
            .putString("languageId", cfg.languageId)
            .putString("paletteId", cfg.paletteId)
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
            .putBoolean("showSuggestions", cfg.showSuggestions)
            .putBoolean("showKeyPopup", cfg.showKeyPopup)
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

    fun resetToStudioDefaults(context: Context): VitroKeyLiveConfig {
        val defaults = VitroKeyLiveConfig()
        save(context, defaults)
        return defaults
    }
}`;

  const languagesKt = `package com.vitrokey.keyboard.offline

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
                listOf("*","\\"","'",":",";","!","?").forEachIndexed { i, s -> add(NativeKey("SYM3_$i", s, s)) }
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
                    // Español & 简体中文 (Pinyin)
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
                NativeKey("ENTER", "↵", "\\n", weight = 1.55f, kind = KeyKind.ENTER)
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
    private val finals = listOf('\\u0000','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ')

    fun tryCompose(prevChar: Char?, newJamo: Char): String? {
        if (prevChar == null) return null
        val code = prevChar.code
        // Caso 1: consonante inicial + vocal
        val choIdx = initials.indexOf(prevChar)
        val jungIdx = medials.indexOf(newJamo)
        if (choIdx >= 0 && jungIdx >= 0) {
            return (0xAC00 + choIdx * 21 * 28 + jungIdx * 28).toChar().toString()
        }
        // Caso 2: sílaba sin consonante final + consonante final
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
}`;

  const fxCanvasKt = `package com.vitrokey.keyboard.offline

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import kotlinx.coroutines.isActive
import kotlin.math.*

data class NativePulseEvent(
    val nx: Float,
    val ny: Float,
    val timeMs: Long,
    val colorIndex: Int
)

data class SparkBurst(
    val id: Long,
    val nx: Float,
    val ny: Float,
    val angleRad: Float,
    val distPx: Float,
    val radius: Float,
    val colorIndex: Int,
    val timeMs: Long
)

@Composable
fun VitroKeyFxCanvas(
    config: VitroKeyLiveConfig,
    colors: List<Color>,
    lastPulse: NativePulseEvent?,
    trail: List<NativePulseEvent>,
    sparks: List<SparkBurst>,
    modifier: Modifier = Modifier
) {
    var frameNowMs by remember { mutableStateOf(System.currentTimeMillis()) }
    val hasAmbient = config.fxAmbientLight && config.activeEffects.any { it != "ripple" && it != "trail" }
    val hasRecentTap = remember(lastPulse, sparks) {
        val now = System.currentTimeMillis()
        (lastPulse != null && now - lastPulse.timeMs < 950L) || sparks.isNotEmpty()
    }

    LaunchedEffect(hasAmbient, hasRecentTap) {
        if (!hasAmbient && !hasRecentTap) return@LaunchedEffect
        while (isActive) {
            withFrameNanos {
                frameNowMs = System.currentTimeMillis()
            }
            if (!hasAmbient && lastPulse != null && frameNowMs - lastPulse.timeMs > 950L && sparks.isEmpty()) {
                break
            }
        }
    }

    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        if (w <= 0f || h <= 0f || colors.isEmpty()) return@Canvas

        val t = (frameNowMs / 1000f) * (0.4f + config.fxSpeed * 0.16f)
        val bright = config.lightBrightness.coerceIn(0.2f, 1.3f)
        val sat = config.colorIntensity.coerceIn(0.2f, 1.2f)
        val c0 = colors[0]
        val c1 = colors.getOrElse(1) { c0 }
        val c2 = colors.getOrElse(2) { c1 }
        val c3 = colors.getOrElse(3) { c0 }

        // 1. Luces ambientales combinables (solo si el interruptor está activo)
        if (config.fxAmbientLight) {
            if ("kaleidoscope" in config.activeEffects || "prism" in config.activeEffects) {
                val cx = w * (0.5f + 0.25f * sin(t * 0.9f))
                val cy = h * (0.5f + 0.18f * cos(t * 0.7f))
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(c0.copy(alpha = 0.24f * bright * sat), Color.Transparent),
                        center = Offset(cx, cy),
                        radius = max(w, h) * 0.58f
                    ),
                    radius = max(w, h) * 0.58f,
                    center = Offset(cx, cy)
                )
            }
            if ("aurora" in config.activeEffects || "nebula" in config.activeEffects) {
                val ax = w * (0.35f + 0.3f * cos(t * 0.55f))
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(c1.copy(alpha = 0.28f * bright * sat), Color.Transparent),
                        center = Offset(ax, h * 0.35f),
                        radius = w * 0.52f
                    ),
                    radius = w * 0.52f,
                    center = Offset(ax, h * 0.35f)
                )
            }
            if ("wave" in config.activeEffects || "laser" in config.activeEffects) {
                val sweepX = ((t * 0.35f) % 1.4f - 0.2f) * w
                drawLine(
                    brush = Brush.linearGradient(listOf(Color.Transparent, c2.copy(alpha = 0.45f * bright), Color.Transparent)),
                    start = Offset(sweepX - w * 0.18f, 0f),
                    end = Offset(sweepX + w * 0.18f, h),
                    strokeWidth = 6f
                )
            }
            if ("breathe" in config.activeEffects || "matrix" in config.activeEffects || "radar" in config.activeEffects) {
                val pulseA = (0.10f + 0.16f * (0.5f + 0.5f * sin(t * 2.1f))) * bright
                drawRect(
                    brush = Brush.horizontalGradient(
                        listOf(c0.copy(alpha = pulseA), c2.copy(alpha = pulseA), c3.copy(alpha = pulseA))
                    )
                )
            }
        }

        // 2. Rastro estelar al escribir
        if ("trail" in config.activeEffects) {
            trail.forEach { ev ->
                val age = (frameNowMs - ev.timeMs) / 700f
                if (age in 0f..1f) {
                    val col = colors[ev.colorIndex % colors.size]
                    val center = Offset(ev.nx * w, ev.ny * h)
                    val r = 46f * (1f - age * 0.35f)
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(col.copy(alpha = (1f - age) * 0.38f * bright), Color.Transparent),
                            center = center,
                            radius = r
                        ),
                        radius = r,
                        center = center
                    )
                }
            }
        }

        // 3. Destello bajo tecla y ondas expansivas al tocar
        lastPulse?.let { ev ->
            val age = (frameNowMs - ev.timeMs) / 720f
            if (age in 0f..1f) {
                val col = colors[ev.colorIndex % colors.size]
                val center = Offset(ev.nx * w, ev.ny * h)

                if (config.fxTapBloom) {
                    val rBloom = 74f + age * 45f
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(col.copy(alpha = (1f - age) * 0.48f * bright), Color.Transparent),
                            center = center,
                            radius = rBloom
                        ),
                        radius = rBloom,
                        center = center
                    )
                }

                if ("ripple" in config.activeEffects) {
                    val r1 = 18f + age * w * 0.44f
                    drawCircle(
                        color = col.copy(alpha = (1f - age) * 0.72f * bright),
                        radius = r1,
                        center = center,
                        style = Stroke(width = 3.2f)
                    )
                }

                if ("lightning" in config.activeEffects && age < 0.35f) {
                    val beamAlpha = (1f - age / 0.35f) * 0.65f * bright
                    drawLine(
                        color = col.copy(alpha = beamAlpha),
                        start = Offset(0f, center.y),
                        end = Offset(w, center.y),
                        strokeWidth = 2.5f
                    )
                    drawLine(
                        color = c1.copy(alpha = beamAlpha),
                        start = Offset(center.x, 0f),
                        end = Offset(center.x, h),
                        strokeWidth = 2.5f
                    )
                }
            }
        }

        // 4. Chispas / partículas independientes
        if (config.fxKeySparks) {
            sparks.forEach { sp ->
                val age = (frameNowMs - sp.timeMs) / 480f
                if (age in 0f..1f) {
                    val col = colors[sp.colorIndex % colors.size]
                    val sx = sp.nx * w + cos(sp.angleRad) * sp.distPx * age
                    val sy = sp.ny * h + sin(sp.angleRad) * sp.distPx * age - age * 12f
                    drawCircle(
                        color = col.copy(alpha = (1f - age) * bright),
                        radius = sp.radius * (1f - age * 0.4f),
                        center = Offset(sx, sy)
                    )
                }
            }
        }
    }
}`;

  const imeServiceKt = `package com.vitrokey.keyboard.offline

import android.content.Context
import android.content.Intent
import android.inputmethodservice.InputMethodService
import android.os.Build
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.text.InputType
import android.view.KeyEvent
import android.view.View
import android.view.WindowManager
import android.view.inputmethod.EditorInfo
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.*
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Popup
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * Servicio IME nativo de Android (estilo Gboard):
 * - No ocupa ventana propia: solo aparece automáticamente cuando tocas cualquier campo de texto
 *   (Galería, WhatsApp, Chrome, redes sociales, juegos).
 * - Lee los ajustes locales de SharedPreferences en vivo.
 * - Cero permisos de red y protección automática en campos de contraseña.
 */
class VitroKeyImeService : InputMethodService(), LifecycleOwner, SavedStateRegistryOwner {

    private val lifecycleRegistry = LifecycleRegistry(this)
    private val savedStateRegistryController = SavedStateRegistryController.create(this)

    override val lifecycle: Lifecycle get() = lifecycleRegistry
    override val savedStateRegistry: SavedStateRegistry get() = savedStateRegistryController.savedStateRegistry

    private var liveConfig by mutableStateOf(VitroKeyLiveConfig())
    private var currentImeAction by mutableStateOf(EditorInfo.IME_ACTION_NONE)
    private var isPasswordField by mutableStateOf(false)

    override fun onCreate() {
        super.onCreate()
        savedStateRegistryController.performAttach()
        savedStateRegistryController.performRestore(null)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_CREATE)
        liveConfig = VitroKeySettingsStore.load(this)
    }

    override fun onEvaluateFullscreenMode(): Boolean = false

    private fun triggerLocalHaptic() {
        val cfg = liveConfig
        if (!cfg.vibrationEnabled) return
        val vibrator = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            val vm = getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
            vm.defaultVibrator
        } else {
            @Suppress("DEPRECATION")
            getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
        }

        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O && vibrator.hasVibrator()) {
            val amp = if (vibrator.hasAmplitudeControl()) {
                cfg.hapticAmplitude.coerceIn(1, 255)
            } else {
                VibrationEffect.DEFAULT_AMPLITUDE
            }
            vibrator.vibrate(VibrationEffect.createOneShot(cfg.hapticDurationMs.coerceIn(4L, 40L), amp))
        }
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        liveConfig = VitroKeySettingsStore.load(this)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_START)
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_RESUME)
        val variation = (info?.inputType ?: 0) and InputType.TYPE_MASK_VARIATION
        isPasswordField = variation == InputType.TYPE_TEXT_VARIATION_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD ||
            variation == InputType.TYPE_NUMBER_VARIATION_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD
        currentImeAction = (info?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
    }

    override fun onWindowHidden() {
        super.onWindowHidden()
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_PAUSE)
    }

    override fun onDestroy() {
        lifecycleRegistry.handleLifecycleEvent(Lifecycle.Event.ON_DESTROY)
        super.onDestroy()
    }

    private fun handleActionOrEnter() {
        triggerLocalHaptic()
        val ic = currentInputConnection ?: return
        when (currentImeAction) {
            EditorInfo.IME_ACTION_SEARCH,
            EditorInfo.IME_ACTION_GO,
            EditorInfo.IME_ACTION_SEND,
            EditorInfo.IME_ACTION_DONE,
            EditorInfo.IME_ACTION_NEXT -> ic.performEditorAction(currentImeAction)
            else -> ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_ENTER))
        }
    }

    private fun commitWithLanguageComposer(charText: String) {
        val ic = currentInputConnection ?: return
        if (liveConfig.languageId == "ko" && charText.length == 1) {
            val before = ic.getTextBeforeCursor(1, 0)
            val prev = before?.firstOrNull()
            val composed = HangulComposer.tryCompose(prev, charText[0])
            if (composed != null) {
                ic.deleteSurroundingText(1, 0)
                ic.commitText(composed, 1)
                return
            }
        }
        ic.commitText(charText, 1)
    }

    private fun openSettingsApp() {
        val intent = Intent(this, VitroKeySettingsActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(intent)
    }

    override fun onCreateInputView(): View {
        window?.window?.let { win ->
            win.setBackgroundDrawableResource(android.R.color.transparent)
            win.clearFlags(WindowManager.LayoutParams.FLAG_DIM_BEHIND)
            win.decorView.setViewTreeLifecycleOwner(this)
            win.decorView.setViewTreeSavedStateRegistryOwner(this)
        }

        return ComposeView(this).apply {
            setViewTreeLifecycleOwner(this@VitroKeyImeService)
            setViewTreeSavedStateRegistryOwner(this@VitroKeyImeService)
            setViewCompositionStrategy(ViewCompositionStrategy.DisposeOnDetachedFromWindow)
            setContent {
                VitroKeyFloatingDeck(
                    config = liveConfig,
                    isPasswordSecure = isPasswordField,
                    onChangeLanguage = { nextLang ->
                        val updated = liveConfig.copy(languageId = nextLang)
                        liveConfig = updated
                        VitroKeySettingsStore.save(this@VitroKeyImeService, updated)
                    },
                    onOpenSettings = { openSettingsApp() },
                    onHaptic = { triggerLocalHaptic() },
                    onCommitChar = { ch -> commitWithLanguageComposer(ch) },
                    onCommitSuggestion = { word ->
                        triggerLocalHaptic()
                        val ic = currentInputConnection ?: return@VitroKeyFloatingDeck
                        val before = ic.getTextBeforeCursor(24, 0)?.toString() ?: ""
                        val tokenLen = before.takeLastWhile { !it.isWhitespace() }.length
                        if (tokenLen > 0) ic.deleteSurroundingText(tokenLen, 0)
                        ic.commitText("$word ", 1)
                    },
                    onBackspace = {
                        triggerLocalHaptic()
                        currentInputConnection?.deleteSurroundingText(1, 0)
                    },
                    onEnterAction = { handleActionOrEnter() },
                    getCurrentToken = {
                        currentInputConnection?.getTextBeforeCursor(20, 0)
                            ?.toString()
                            ?.takeLastWhile { !it.isWhitespace() } ?: ""
                    }
                )
            }
        }
    }
}

@Composable
fun VitroKeyFloatingDeck(
    config: VitroKeyLiveConfig,
    isPasswordSecure: Boolean,
    onChangeLanguage: (String) -> Unit,
    onOpenSettings: () -> Unit,
    onHaptic: () -> Unit,
    onCommitChar: (String) -> Unit,
    onCommitSuggestion: (String) -> Unit,
    onBackspace: () -> Unit,
    onEnterAction: () -> Unit,
    getCurrentToken: () -> String
) {
    var isShift by remember { mutableStateOf(false) }
    var isSymbolMode by remember { mutableStateOf(false) }
    var showEmojiDrawer by remember { mutableStateOf(false) }
    var activeKeyId by remember { mutableStateOf<String?>(null) }
    var pressedLabel by remember { mutableStateOf<String?>(null) }
    var accentKey by remember { mutableStateOf<NativeKey?>(null) }
    var lastPulse by remember { mutableStateOf<NativePulseEvent?>(null) }
    var trail by remember { mutableStateOf<List<NativePulseEvent>>(emptyList()) }
    var sparks by remember { mutableStateOf<List<SparkBurst>>(emptyList()) }
    var currentToken by remember { mutableStateOf("") }

    val colors = remember(config.paletteId) { config.resolveColors() }
    val rows = remember(config.languageId, isSymbolMode, isShift, config.showNumberRow) {
        VitroKeyLanguages.buildRows(config.languageId, isSymbolMode, isShift, config.showNumberRow)
    }
    val suggestions = remember(config.languageId, currentToken, isPasswordSecure) {
        if (isPasswordSecure) emptyList()
        else VitroKeyLanguages.getSuggestions(config.languageId, currentToken)
    }

    val octagonShape = remember {
        GenericShape { size, _ ->
            val w = size.width
            val h = size.height
            moveTo(w * 0.14f, 0f)
            lineTo(w * 0.86f, 0f)
            lineTo(w, h * 0.22f)
            lineTo(w, h * 0.78f)
            lineTo(w * 0.86f, h)
            lineTo(w * 0.14f, h)
            lineTo(0f, h * 0.78f)
            lineTo(0f, h * 0.22f)
            close()
        }
    }

    val keyCorner = when (config.keyShape) {
        "capsule", "floating-pill", "neon-ring" -> 26f
        "square-cut", "cut-crystal" -> 4f
        else -> config.cornerRadiusDp
    }
    val keyShape = remember(config.keyShape, keyCorner) {
        if (config.keyShape == "prism-hex") octagonShape
        else RoundedCornerShape(keyCorner.dp)
    }

    val containerBg = when {
        config.keyboardForm == "floating-deck" -> Color(0xFF0A0D14).copy(alpha = 0.26f)
        config.floatingMode -> Color.Transparent
        else -> Color(0xFF0A0C12).copy(alpha = (config.keyOpacityAlpha * 0.65f).coerceIn(0.08f, 0.42f))
    }

    val deckWidthFraction = when (config.keyboardForm) {
        "floating-deck" -> config.keyboardWidthFraction.coerceAtMost(0.95f)
        "compact-pill" -> config.keyboardWidthFraction.coerceAtMost(0.88f)
        else -> config.keyboardWidthFraction
    }

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(bottom = if (config.keyboardForm == "floating-deck" || config.keyboardForm == "compact-pill") 8.dp else 4.dp),
        contentAlignment = Alignment.Center
    ) {
        Box(
            modifier = Modifier
                .fillMaxWidth(deckWidthFraction)
                .clip(
                    if (config.keyboardForm == "floating-deck" || config.keyboardForm == "compact-pill")
                        RoundedCornerShape(24.dp)
                    else RoundedCornerShape(topStart = 18.dp, topEnd = 18.dp)
                )
                .background(containerBg)
                .graphicsLayer {
                    compositingStrategy = if (config.ultraFastGpu) {
                        CompositingStrategy.Offscreen
                    } else {
                        CompositingStrategy.Auto
                    }
                }
        ) {
            VitroKeyFxCanvas(
                config = config,
                colors = colors,
                lastPulse = lastPulse,
                trail = trail,
                sparks = sparks,
                modifier = Modifier.matchParentSize()
            )

            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 6.dp, vertical = 6.dp),
                verticalArrangement = Arrangement.spacedBy(config.keyGapDp.dp)
            ) {
                // Franja superior con predicción y acceso directo a Ajustes (ocultable en modo "Solo teclado")
                if (config.showTopStrip) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .height(34.dp)
                            .padding(horizontal = 2.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(30.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(Color.White.copy(alpha = 0.08f))
                                .clickable { onOpenSettings() },
                            contentAlignment = Alignment.Center
                        ) {
                            Text("⚙", color = Color.White.copy(alpha = 0.9f), fontSize = 14.sp)
                        }

                        if (config.showSuggestions && suggestions.isNotEmpty()) {
                            Row(
                                modifier = Modifier.weight(1f),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                suggestions.take(3).forEach { word ->
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .height(28.dp)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(Color.White.copy(alpha = 0.07f))
                                            .clickable {
                                                onCommitSuggestion(word)
                                                currentToken = ""
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = word,
                                            color = Color.White.copy(alpha = 0.94f),
                                            fontSize = 12.sp,
                                            maxLines = 1
                                        )
                                    }
                                }
                            }
                        } else {
                            Spacer(modifier = Modifier.weight(1f))
                        }

                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(10.dp))
                                .background(Color.White.copy(alpha = 0.08f))
                                .clickable { showEmojiDrawer = !showEmojiDrawer }
                                .padding(horizontal = 9.dp, vertical = 5.dp),
                            contentAlignment = Alignment.Center
                        ) {
                            Text(
                                text = if (showEmojiDrawer) "ABC" else "☺",
                                color = Color.White,
                                fontSize = 12.sp
                            )
                        }
                    }
                }

                // Panel rápido de emojis o filas de teclas
                if (showEmojiDrawer) {
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(vertical = 8.dp),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        VitroKeyLanguages.quickEmojis.take(6).forEach { em ->
                            Box(
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color.White.copy(alpha = 0.1f))
                                    .clickable {
                                        onHaptic()
                                        onCommitChar(em)
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(em, fontSize = 22.sp)
                            }
                        }
                    }
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .padding(bottom = 8.dp),
                        horizontalArrangement = Arrangement.SpaceEvenly
                    ) {
                        VitroKeyLanguages.quickEmojis.drop(6).forEach { em ->
                            Box(
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color.White.copy(alpha = 0.1f))
                                    .clickable {
                                        onHaptic()
                                        onCommitChar(em)
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text(em, fontSize = 22.sp)
                            }
                        }
                    }
                }

                // Acento flotante si dejó pulsada una vocal o el punto
                accentKey?.let { ak ->
                    val opts = VitroKeyLanguages.accentOptions(ak.label)
                    if (opts.isNotEmpty()) {
                        Popup(
                            alignment = Alignment.TopCenter,
                            offset = IntOffset(0, -110),
                            onDismissRequest = { accentKey = null }
                        ) {
                            Row(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(0xFF10131C).copy(alpha = 0.94f))
                                    .border(1.dp, colors.first(), RoundedCornerShape(14.dp))
                                    .padding(horizontal = 6.dp, vertical = 4.dp),
                                horizontalArrangement = Arrangement.spacedBy(4.dp)
                            ) {
                                opts.forEach { acc ->
                                    Box(
                                        modifier = Modifier
                                            .size(34.dp)
                                            .clip(RoundedCornerShape(8.dp))
                                            .clickable {
                                                onHaptic()
                                                onCommitChar(acc)
                                                accentKey = null
                                            },
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(acc, color = Color.White, fontSize = 16.sp, fontWeight = FontWeight.SemiBold)
                                    }
                                }
                            }
                        }
                    }
                }

                // Teclas nativas flotantes transparentes
                val isSplit = config.keyboardForm == "split"
                val isArc = config.keyboardForm == "arc"

                rows.forEach { row ->
                    Row(
                        modifier = Modifier.fillMaxWidth(),
                        horizontalArrangement = Arrangement.spacedBy(config.keyGapDp.dp)
                    ) {
                        val mid = row.size / 2
                        row.forEachIndexed { idx, key ->
                            if (isSplit && idx == mid && key.kind != KeyKind.SPACE) {
                                Spacer(modifier = Modifier.width(16.dp))
                            }

                            val isPressed = activeKeyId == key.id
                            val isEnter = key.kind == KeyKind.ENTER
                            val colorA = colors[idx % colors.size]
                            val colorB = colors[(idx + 1) % colors.size]
                            val rimBrush = Brush.linearGradient(listOf(colorA, colorB, colors[(idx + 2) % colors.size]))
                            val arcOffset = if (isArc) (abs(key.gridX - 0.5f) * 14f).dp else 0.dp
                            val fillAlpha = if (isPasswordSecure) 0.08f else config.keyOpacityAlpha.coerceIn(0.02f, 0.65f)
                            val openLineMode = config.keyShape == "l-line" || config.keyShape == "neon-line"

                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .weight(key.weight)
                                    .offset(y = arcOffset)
                                    .height(config.keyHeightDp.dp)
                                    .graphicsLayer {
                                        val s = if (isPressed && config.fxTapPop) config.pressScale else 1f
                                        scaleX = s
                                        scaleY = s
                                    }
                                    .let { mod ->
                                        if (config.floatingMode && config.fxGlowHalos) {
                                            mod.shadow(
                                                elevation = if (isPressed) 12.dp else 7.dp,
                                                shape = keyShape,
                                                ambientColor = colorA,
                                                spotColor = colorB
                                            )
                                        } else mod
                                    }
                                    .clip(keyShape)
                                    .background(
                                        brush = if (isEnter) rimBrush
                                        else Brush.verticalGradient(
                                            listOf(
                                                colorA.copy(alpha = (fillAlpha + if (isPressed) 0.22f else 0.06f).coerceAtMost(0.75f)),
                                                Color.White.copy(alpha = (fillAlpha * 0.55f).coerceAtMost(0.32f)),
                                                colorB.copy(alpha = (fillAlpha * 0.9f).coerceAtMost(0.68f))
                                            )
                                        )
                                    )
                                    .let { mod ->
                                        if (!isEnter && !openLineMode) {
                                            mod.border(config.borderWidthDp.dp, rimBrush, keyShape)
                                        } else mod
                                    }
                                    .pointerInput(key.id, isShift, isSymbolMode, config.languageId) {
                                        detectTapGestures(
                                            onPress = {
                                                activeKeyId = key.id
                                                if (config.showKeyPopup && key.kind == KeyKind.CHAR) {
                                                    pressedLabel = key.label
                                                }
                                                onHaptic()
                                                val now = System.currentTimeMillis()
                                                val ev = NativePulseEvent(key.gridX, key.gridY, now, idx % colors.size)
                                                lastPulse = ev
                                                trail = (trail + ev).takeLast(14)
                                                if (config.fxKeySparks && config.sparkCount > 0) {
                                                    val newSparks = (0 until config.sparkCount).map { sIdx ->
                                                        SparkBurst(
                                                            id = now + sIdx,
                                                            nx = key.gridX,
                                                            ny = key.gridY,
                                                            angleRad = ((2.0 * PI * sIdx) / config.sparkCount).toFloat(),
                                                            distPx = 36f + (sIdx % 3) * 14f,
                                                            radius = 3.5f + (sIdx % 2) * 1.5f,
                                                            colorIndex = (idx + sIdx) % colors.size,
                                                            timeMs = now
                                                        )
                                                    }
                                                    sparks = (sparks.filter { now - it.timeMs < 480L } + newSparks).takeLast(30)
                                                }
                                                tryAwaitRelease()
                                                activeKeyId = null
                                                pressedLabel = null
                                            },
                                            onLongPress = {
                                                val opts = VitroKeyLanguages.accentOptions(key.label)
                                                if (opts.isNotEmpty()) {
                                                    accentKey = key
                                                }
                                            },
                                            onTap = {
                                                when (key.kind) {
                                                    KeyKind.SHIFT -> isShift = !isShift
                                                    KeyKind.MODE -> isSymbolMode = !isSymbolMode
                                                    KeyKind.EMOJI -> showEmojiDrawer = !showEmojiDrawer
                                                    KeyKind.GLOBE -> onChangeLanguage(VitroKeyLanguages.nextLanguage(config.languageId))
                                                    KeyKind.BACKSPACE -> {
                                                        onBackspace()
                                                        currentToken = getCurrentToken()
                                                    }
                                                    KeyKind.ENTER -> {
                                                        onEnterAction()
                                                        currentToken = ""
                                                    }
                                                    KeyKind.SPACE -> {
                                                        onCommitChar(" ")
                                                        currentToken = ""
                                                    }
                                                    KeyKind.CHAR -> {
                                                        onCommitChar(key.value)
                                                        if (isShift) isShift = false
                                                        currentToken = getCurrentToken()
                                                    }
                                                }
                                            }
                                        )
                                    }
                            ) {
                                // Estilos especiales Línea en L / Línea Neón pura / Brillo especular
                                if (!isEnter && (openLineMode || (config.fxSpecularGloss && config.specularHighlight > 0.05f))) {
                                    Canvas(modifier = Modifier.matchParentSize()) {
                                        val bw = config.borderWidthDp.dp.toPx().coerceAtLeast(2f)
                                        if (config.keyShape == "l-line") {
                                            val armW = size.width * 0.42f
                                            val armH = size.height * 0.42f
                                            drawLine(colorA, Offset(0f, 0f), Offset(armW, 0f), strokeWidth = bw)
                                            drawLine(colorA, Offset(0f, 0f), Offset(0f, armH), strokeWidth = bw)
                                            drawLine(colorB, Offset(size.width, size.height), Offset(size.width - armW, size.height), strokeWidth = bw)
                                            drawLine(colorB, Offset(size.width, size.height), Offset(size.width, size.height - armH), strokeWidth = bw)
                                        } else if (config.keyShape == "neon-line") {
                                            drawLine(colorA, Offset(4f, 1f), Offset(size.width - 4f, 1f), strokeWidth = bw)
                                            drawLine(colorB, Offset(4f, size.height - 1f), Offset(size.width - 4f, size.height - 1f), strokeWidth = bw)
                                        }
                                        if (config.fxSpecularGloss && config.specularHighlight > 0.05f) {
                                            drawRect(
                                                brush = Brush.verticalGradient(
                                                    listOf(Color.White.copy(alpha = config.specularHighlight * 0.42f), Color.Transparent)
                                                ),
                                                size = androidx.compose.ui.geometry.Size(size.width, size.height * 0.36f)
                                            )
                                        }
                                    }
                                }

                                // Burbuja de vista previa flotante al pulsar tecla
                                if (isPressed && pressedLabel != null && config.showKeyPopup) {
                                    Popup(
                                        alignment = Alignment.TopCenter,
                                        offset = IntOffset(0, -108)
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .size(44.dp)
                                                .clip(RoundedCornerShape(12.dp))
                                                .background(Color(0xFF0E1320).copy(alpha = 0.92f))
                                                .border(1.5.dp, colorA, RoundedCornerShape(12.dp)),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = pressedLabel ?: "",
                                                color = Color.White,
                                                fontSize = 20.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                    }
                                }

                                Text(
                                    text = key.label,
                                    color = if (isEnter) Color(0xFF09090B)
                                    else if (key.kind == KeyKind.SHIFT && isShift) colorA
                                    else Color.White.copy(alpha = 0.97f),
                                    fontSize = when (key.kind) {
                                        KeyKind.SPACE -> 11.sp
                                        KeyKind.MODE -> 12.sp
                                        else -> 15.sp
                                    },
                                    fontWeight = if (isEnter || isPressed) FontWeight.Bold else FontWeight.Medium,
                                    maxLines = 1
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}`;

  const settingsActivityKt = `package com.vitrokey.keyboard.offline

import android.content.Context
import android.content.Intent
import android.os.Bundle
import android.provider.Settings
import android.view.inputmethod.InputMethodManager
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.BasicTextField
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.SolidColor
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import kotlin.math.roundToInt

/**
 * Pantalla nativa de Ajustes (igual que Gboard).
 * Desde aquí activas VitroKey, personalizas todos sus efectos e interruptores,
 * y luego la cierras: el teclado aparecerá solo cuando toques cualquier cuadro de texto.
 */
class VitroKeySettingsActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            VitroKeySettingsScreen()
        }
    }
}

@Composable
fun VitroKeySettingsScreen() {
    val context = LocalContext.current
    var cfg by remember { mutableStateOf(VitroKeySettingsStore.load(context)) }
    var tab by remember { mutableIntStateOf(0) }
    var testText by remember { mutableStateOf("") }
    var isImeEnabled by remember { mutableStateOf(false) }
    var isImeSelected by remember { mutableStateOf(false) }

    fun refreshSystemStatus() {
        val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
        isImeEnabled = imm.enabledInputMethodList.any { it.packageName == context.packageName }
        val currentDefault = Settings.Secure.getString(context.contentResolver, Settings.Secure.DEFAULT_INPUT_METHOD) ?: ""
        isImeSelected = currentDefault.contains(context.packageName)
    }

    LaunchedEffect(Unit) {
        refreshSystemStatus()
    }

    fun update(next: VitroKeyLiveConfig) {
        cfg = next
        VitroKeySettingsStore.save(context, next)
    }

    val accentColors = remember(cfg.paletteId) { cfg.resolveColors() }
    val primaryAccent = accentColors.first()

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xFF09090B))
            .systemBarsPadding()
            .verticalScroll(rememberScrollState())
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(14.dp)
    ) {
        // Cabecera y estado nativo del sistema
        Text(
            text = "VitroKey · Ajustes del Teclado Nativo",
            color = Color(0xFFFAFAFA),
            fontSize = 22.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Actívalo una vez y cierra esta pantalla. VitroKey aparecerá automáticamente solo cuando escribas en Galería, WhatsApp, Chrome o cualquier aplicación.",
            color = Color(0xFFA1A1AA),
            fontSize = 13.sp,
            lineHeight = 18.sp
        )

        Column(
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFF111218))
                .border(1.dp, Color.White.copy(alpha = 0.1f), RoundedCornerShape(16.dp))
                .padding(14.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp)
        ) {
            Text(
                text = if (isImeSelected) "Estado: Teclado VitroKey activo en todo Android"
                       else if (isImeEnabled) "Estado: Habilitado — falta elegirlo como teclado actual"
                       else "Estado: Falta activar VitroKey en Teclado en pantalla",
                color = if (isImeSelected) Color(0xFF34D399) else Color(0xFF38BDF8),
                fontSize = 13.sp,
                fontWeight = FontWeight.SemiBold
            )

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                Button(
                    onClick = {
                        context.startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS))
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = Color(0xFF27272A)),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("1. Activar en Ajustes", fontSize = 12.sp, color = Color.White)
                }

                Button(
                    onClick = {
                        val imm = context.getSystemService(Context.INPUT_METHOD_SERVICE) as InputMethodManager
                        imm.showInputMethodPicker()
                        refreshSystemStatus()
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = primaryAccent),
                    modifier = Modifier.weight(1f)
                ) {
                    Text("2. Elegir VitroKey", fontSize = 12.sp, color = Color(0xFF09090B), fontWeight = FontWeight.Bold)
                }
            }

            // Caja de prueba inmediata
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF09090B))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
                    .padding(horizontal = 12.dp, vertical = 10.dp)
            ) {
                if (testText.isEmpty()) {
                    Text("Toca aquí para probar tu teclado VitroKey en vivo...", color = Color(0xFF71717A), fontSize = 13.sp)
                }
                BasicTextField(
                    value = testText,
                    onValueChange = { testText = it },
                    textStyle = TextStyle(color = Color.White, fontSize = 14.sp),
                    cursorBrush = SolidColor(primaryAccent),
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }

        // Pestañas de configuración
        val tabNames = listOf("Forma y Teclas", "Luces e Interruptores", "Transparencia y Tamaño", "Idioma y Háptica")
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .horizontalScroll(rememberScrollState()),
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            tabNames.forEachIndexed { idx, label ->
                val selected = tab == idx
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(if (selected) Color.White else Color(0xFF18181B))
                        .clickable { tab = idx }
                        .padding(horizontal = 12.dp, vertical = 8.dp)
                ) {
                    Text(
                        text = label,
                        color = if (selected) Color(0xFF09090B) else Color(0xFFD4D4D8),
                        fontSize = 12.sp,
                        fontWeight = if (selected) FontWeight.Bold else FontWeight.Medium
                    )
                }
            }
        }

        if (tab == 0) {
            SectionLabel("Forma del teclado")
            val forms = listOf(
                "standard" to "Estándar",
                "floating-deck" to "Flotante",
                "split" to "Dividido",
                "arc" to "Arco",
                "compact-pill" to "Compacto"
            )
            ChipGrid(forms, cfg.keyboardForm) { update(cfg.copy(keyboardForm = it)) }

            SectionLabel("Estilo de tecla (16 modos)")
            val shapes = listOf(
                "bevel" to "Bisel Cristal",
                "l-line" to "Línea en L",
                "neon-line" to "Línea Neón",
                "neon-glass" to "Neón Cristal",
                "prism-hex" to "Prisma 3D",
                "capsule" to "Cápsula",
                "droplet" to "Gota",
                "wireframe" to "Contorno Puro",
                "floating-pill" to "Píldora",
                "neon-ring" to "Doble Neón",
                "cut-crystal" to "Diamante",
                "mirror" to "Espejo",
                "suspended" to "Suspendida",
                "faceted" to "Facetada",
                "squircle" to "Squircle",
                "square-cut" to "Geométrica"
            )
            ChipGrid(shapes, cfg.keyShape) { update(cfg.copy(keyShape = it)) }

            SectionLabel("Paleta de color tornasol")
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                VitroKeyThemeConfig.palettes.forEach { pal ->
                    val active = cfg.paletteId == pal.id
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) Color(0xFF1F2430) else Color(0xFF111218))
                            .border(1.dp, if (active) Color(pal.colorLongs.first()) else Color.White.copy(alpha = 0.08f), RoundedCornerShape(12.dp))
                            .clickable { update(cfg.copy(paletteId = pal.id)) }
                            .padding(horizontal = 12.dp, vertical = 9.dp),
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween
                    ) {
                        Text(pal.name, color = Color.White, fontSize = 13.sp)
                        Box(
                            modifier = Modifier
                                .width(64.dp)
                                .height(10.dp)
                                .clip(RoundedCornerShape(5.dp))
                                .background(Brush.horizontalGradient(pal.colorLongs.map { Color(it) }))
                        )
                    }
                }
            }
        }

        if (tab == 1) {
            SectionLabel("Interruptores independientes")
            ToggleRow("Luces ambientales en movimiento", cfg.fxAmbientLight) { update(cfg.copy(fxAmbientLight = it)) }
            ToggleRow("Ondas al pulsar", "ripple" in cfg.activeEffects) { on ->
                val next = if (on) cfg.activeEffects + "ripple" else cfg.activeEffects - "ripple"
                update(cfg.copy(activeEffects = next))
            }
            ToggleRow("Rastro estelar", "trail" in cfg.activeEffects) { on ->
                val next = if (on) cfg.activeEffects + "trail" else cfg.activeEffects - "trail"
                update(cfg.copy(activeEffects = next))
            }
            ToggleRow("Destello bajo cada tecla", cfg.fxTapBloom) { update(cfg.copy(fxTapBloom = it)) }
            ToggleRow("Chispas y partículas", cfg.fxKeySparks) { update(cfg.copy(fxKeySparks = it)) }
            ToggleRow("Halos neón exteriores", cfg.fxGlowHalos) { update(cfg.copy(fxGlowHalos = it)) }
            ToggleRow("Brillo especular de cristal", cfg.fxSpecularGloss) { update(cfg.copy(fxSpecularGloss = it)) }
            ToggleRow("Rebote táctil al pulsar", cfg.fxTapPop) { update(cfg.copy(fxTapPop = it)) }

            SectionLabel("Efectos dinámicos combinables")
            val fxList = listOf(
                "kaleidoscope" to "Caleidoscopio",
                "aurora" to "Aurora boreal",
                "lightning" to "Relámpagos",
                "wave" to "Ola horizontal",
                "breathe" to "Respiración",
                "prism" to "Prisma"
            )
            fxList.forEach { (id, label) ->
                ToggleRow(label, id in cfg.activeEffects) { on ->
                    val next = if (on) cfg.activeEffects + id else cfg.activeEffects - id
                    update(cfg.copy(activeEffects = next))
                }
            }

            SliderRow("Brillo de luces", (cfg.lightBrightness * 100).roundToInt(), 20f..100f, "%") {
                update(cfg.copy(lightBrightness = it / 100f))
            }
            SliderRow("Chispas por tecla", cfg.sparkCount, 0f..10f, "") {
                update(cfg.copy(sparkCount = it.roundToInt()))
            }
        }

        if (tab == 2) {
            SectionLabel("Transparencia y elementos visibles")
            ToggleRow("Teclas flotantes sin fondo", cfg.floatingMode) { update(cfg.copy(floatingMode = it)) }
            ToggleRow("Fusión con la app detrás", cfg.blendWithBackground) { update(cfg.copy(blendWithBackground = it)) }
            ToggleRow("Renderizado GPU ultra rápido", cfg.ultraFastGpu) { update(cfg.copy(ultraFastGpu = it)) }
            ToggleRow("Mostrar barra superior / ajustes", cfg.showTopStrip) { update(cfg.copy(showTopStrip = it)) }
            ToggleRow("Mostrar fila de números", cfg.showNumberRow) { update(cfg.copy(showNumberRow = it)) }
            ToggleRow("Sugerencias de palabras", cfg.showSuggestions) { update(cfg.copy(showSuggestions = it)) }
            ToggleRow("Burbuja de letra al tocar", cfg.showKeyPopup) { update(cfg.copy(showKeyPopup = it)) }

            SliderRow("Opacidad de tecla", (cfg.keyOpacityAlpha * 100).roundToInt(), 0f..65f, "%") {
                update(cfg.copy(keyOpacityAlpha = it / 100f))
            }
            SliderRow("Altura de tecla", cfg.keyHeightDp.roundToInt(), 32f..56f, " dp") {
                update(cfg.copy(keyHeightDp = it))
            }
            SliderRow("Ancho del teclado", (cfg.keyboardWidthFraction * 100).roundToInt(), 76f..100f, "%") {
                update(cfg.copy(keyboardWidthFraction = it / 100f))
            }
            SliderRow("Grosor de borde neón", cfg.borderWidthDp.roundToInt(), 1f..4f, " dp") {
                update(cfg.copy(borderWidthDp = it))
            }
            SliderRow("Curvatura de esquinas", cfg.cornerRadiusDp.roundToInt(), 2f..24f, " dp") {
                update(cfg.copy(cornerRadiusDp = it))
            }
        }

        if (tab == 3) {
            SectionLabel("Idioma predeterminado (7 idiomas)")
            ChipGrid(VitroKeyLanguages.all.map { it.id to it.name }, cfg.languageId) {
                update(cfg.copy(languageId = it))
            }

            SectionLabel("Vibración táctil local")
            ToggleRow("Vibración al teclear", cfg.vibrationEnabled) { update(cfg.copy(vibrationEnabled = it)) }
            SliderRow("Fuerza de vibración", ((cfg.hapticAmplitude / 255f) * 100).roundToInt(), 10f..100f, "%") {
                update(cfg.copy(hapticAmplitude = ((it / 100f) * 255f).roundToInt().coerceIn(1, 255)))
            }
            SliderRow("Duración de pulso", cfg.hapticDurationMs.toInt(), 5f..30f, " ms") {
                update(cfg.copy(hapticDurationMs = it.toLong()))
            }

            Spacer(modifier = Modifier.height(6.dp))
            OutlinedButton(
                onClick = { cfg = VitroKeySettingsStore.resetToStudioDefaults(context) },
                modifier = Modifier.fillMaxWidth()
            ) {
                Text("Restaurar diseño original exportado", color = Color(0xFFE4E4E7), fontSize = 12.sp)
            }
        }
    }
}

@Composable
private fun SectionLabel(text: String) {
    Text(text = text, color = Color(0xFFFAFAFA), fontSize = 14.sp, fontWeight = FontWeight.SemiBold)
}

@Composable
private fun ToggleRow(label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(12.dp))
            .background(Color(0xFF111218))
            .clickable { onChange(!checked) }
            .padding(horizontal = 12.dp, vertical = 10.dp),
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.SpaceBetween
    ) {
        Text(label, color = Color(0xFFE4E4E7), fontSize = 13.sp, modifier = Modifier.weight(1f))
        Switch(checked = checked, onCheckedChange = onChange)
    }
}

@Composable
private fun SliderRow(label: String, displayVal: Int, range: ClosedFloatingPointRange<Float>, unit: String, onChange: (Float) -> Unit) {
    Column(modifier = Modifier.fillMaxWidth()) {
        Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.SpaceBetween) {
            Text(label, color = Color(0xFFD4D4D8), fontSize = 12.sp)
            Text("$displayVal$unit", color = Color(0xFFA1A1AA), fontSize = 12.sp)
        }
        Slider(
            value = displayVal.toFloat().coerceIn(range.start, range.endInclusive),
            onValueChange = onChange,
            valueRange = range
        )
    }
}

@Composable
private fun ChipGrid(options: List<Pair<String, String>>, selectedId: String, onSelect: (String) -> Unit) {
    Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
        options.chunked(2).forEach { pair ->
            Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                pair.forEach { (id, name) ->
                    val active = id == selectedId
                    Box(
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(10.dp))
                            .background(if (active) Color(0xFF1E293B) else Color(0xFF111218))
                            .border(1.dp, if (active) Color(0xFF38BDF8) else Color.White.copy(alpha = 0.08f), RoundedCornerShape(10.dp))
                            .clickable { onSelect(id) }
                            .padding(horizontal = 10.dp, vertical = 9.dp)
                    ) {
                        Text(name, color = Color.White, fontSize = 12.sp, maxLines = 1)
                    }
                }
                if (pair.size == 1) Spacer(modifier = Modifier.weight(1f))
            }
        }
    }
}`;

  const methodXml = `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.vitrokey.keyboard.offline.VitroKeySettingsActivity"
    android:supportsSwitchingToNextInputMethod="true">
    <subtype android:imeSubtypeLocale="es_ES" android:imeSubtypeMode="keyboard" android:label="Español" />
    <subtype android:imeSubtypeLocale="en_US" android:imeSubtypeMode="keyboard" android:label="English" />
    <subtype android:imeSubtypeLocale="zh_CN" android:imeSubtypeMode="keyboard" android:label="简体中文" />
    <subtype android:imeSubtypeLocale="zh_TW" android:imeSubtypeMode="keyboard" android:label="繁體中文 (台灣)" />
    <subtype android:imeSubtypeLocale="ja_JP" android:imeSubtypeMode="keyboard" android:label="日本語" />
    <subtype android:imeSubtypeLocale="ko_KR" android:imeSubtypeMode="keyboard" android:label="한국어" />
    <subtype android:imeSubtypeLocale="th_TH" android:imeSubtypeMode="keyboard" android:label="ภาษาไทย" />
</input-method>`;

  const stringsXml = `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">VitroKey</string>
    <string name="ime_name">VitroKey Transparente</string>
</resources>`;

  const appGradleKts = `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
    id("org.jetbrains.kotlin.plugin.compose")
}

android {
    namespace = "com.vitrokey.keyboard.offline"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.vitrokey.keyboard.offline"
        minSdk = 26
        targetSdk = 35
        versionCode = 1
        versionName = "1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = true
            isShrinkResources = true
        }
    }

    buildFeatures {
        compose = true
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }
    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation(platform("androidx.compose:compose-bom:2025.02.00"))
    implementation("androidx.compose.ui:ui")
    implementation("androidx.compose.foundation:foundation")
    implementation("androidx.compose.material3:material3")
    implementation("androidx.activity:activity-compose:1.10.0")
    implementation("androidx.lifecycle:lifecycle-runtime-ktx:2.8.7")
    implementation("androidx.savedstate:savedstate-ktx:1.2.1")
}`;

  const rootGradleKts = `plugins {
    id("com.android.application") version "8.7.3" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
    id("org.jetbrains.kotlin.plugin.compose") version "2.0.21" apply false
}`;

  const settingsGradleKts = `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}
dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}
rootProject.name = "VitroKey"
include(":app")`;

  const gradleProperties = `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true`;

  const githubWorkflowYml = `name: Compilar VitroKey APK Offline

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Descargar repositorio
        uses: actions/checkout@v4

      - name: Configurar Java 17
        uses: actions/setup-java@v4
        with:
          distribution: 'temurin'
          java-version: '17'

      - name: Configurar Gradle 8.11
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.11.1'

      - name: Compilar APK instalable
        run: gradle assembleDebug --no-daemon

      - name: Subir APK listo para instalar
        uses: actions/upload-artifact@v4
        with:
          name: VitroKey-Teclado-Transparente-APK
          path: app/build/outputs/apk/debug/app-debug.apk`;

  const readmeMd = `# VitroKey · App Nativa Completa de Teclado Transparente (Android)

Aplicación Android 100% nativa y offline (sin permiso \`INTERNET\`) con:
- **Pantalla de Ajustes en el celular (\`VitroKeySettingsActivity\`)** estilo Gboard para configurar forma, 16 estilos de tecla, paletas tornasol, interruptores independientes, tamaño, opacidad, 7 idiomas y vibración sin volver a compilar.
- **Servicio de teclado (\`VitroKeyImeService\`)** que se activa en Android y **solo aparece automáticamente cuando escribes** en Galería, WhatsApp, Chrome, redes sociales o juegos.
- **Motor GPU Compose (\`VitroKeyFxCanvas\`)** con ondas, rastro, luces ambientales, destellos y partículas + compositor Hangul y sugerencias locales.

## Cómo compilar tu APK en GitHub en 3 pasos
1. Sube todo el contenido descomprimido de este ZIP (incluida la carpeta \`.github/\`) a un repositorio en GitHub.
2. En **Actions**, descarga el artefacto **VitroKey-Teclado-Transparente-APK** generado automáticamente.
3. Instala el APK en tu Android, abre **VitroKey**, pulsa **1. Activar en Ajustes** y **2. Elegir VitroKey**. Listo: solo el teclado aparecerá cuando toques cualquier cuadro de texto.
`;

  return [
    {
      id: 'manifest',
      filename: 'app/src/main/AndroidManifest.xml',
      language: 'XML · App + IME Offline',
      description: 'Declara la app nativa de ajustes y el teclado del sistema sin permiso INTERNET.',
      content: androidManifest,
      showTab: true,
    },
    {
      id: 'settingsActivity',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeySettingsActivity.kt',
      language: 'Kotlin · Ajustes en Android',
      description: 'Pantalla nativa para activar VitroKey y modificar todos sus parámetros desde el celular.',
      content: settingsActivityKt,
      showTab: true,
    },
    {
      id: 'service',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyImeService.kt',
      language: 'Kotlin · Teclado del sistema',
      description: 'Servicio IME nativo que solo aparece al escribir en Galería, WhatsApp, Chrome o juegos.',
      content: imeServiceKt,
      showTab: true,
    },
    {
      id: 'fx',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyFxCanvas.kt',
      language: 'Kotlin · Canvas GPU 120Hz',
      description: 'Motor nativo de ondas, luces ambientales, rastro, relámpagos y chispas.',
      content: fxCanvasKt,
      showTab: true,
    },
    {
      id: 'languages',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyLanguages.kt',
      language: 'Kotlin · 7 Idiomas + Hangul',
      description: 'Layouts, compositor silábico coreano, acentos y predicción local offline.',
      content: languagesKt,
      showTab: true,
    },
    {
      id: 'store',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeySettingsStore.kt',
      language: 'Kotlin · SharedPreferences',
      description: 'Guarda y aplica al instante tus cambios locales dentro del teléfono.',
      content: settingsStoreKt,
      showTab: false,
    },
    {
      id: 'theme',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyThemeConfig.kt',
      language: 'Kotlin · Diseño inicial',
      description: 'Valores iniciales tomados de tu diseño actual en el laboratorio.',
      content: themeConfigKt,
      showTab: false,
    },
    {
      id: 'method',
      filename: 'app/src/main/res/xml/method.xml',
      language: 'XML · Subtipos IME',
      description: 'Vincula los Ajustes y los 7 idiomas dentro de Android.',
      content: methodXml,
      showTab: false,
    },
    {
      id: 'gradle',
      filename: 'app/build.gradle.kts',
      language: 'Gradle Kotlin · R8',
      description: 'Dependencias Compose + Lifecycle nativas compilables sin conexión extra.',
      content: appGradleKts,
      showTab: true,
    },
    {
      id: 'github',
      filename: '.github/workflows/build-apk.yml',
      language: 'GitHub Actions',
      description: 'Compila el APK instalable automáticamente en GitHub.',
      content: githubWorkflowYml,
      showTab: true,
    },
    {
      id: 'rootGradle',
      filename: 'build.gradle.kts',
      language: 'Gradle raíz',
      description: 'Versiones AGP 8.7.3 y Kotlin 2.0.21.',
      content: rootGradleKts,
      showTab: false,
    },
    {
      id: 'settings',
      filename: 'settings.gradle.kts',
      language: 'Gradle settings',
      description: 'Repositorios Google y MavenCentral.',
      content: settingsGradleKts,
      showTab: false,
    },
    {
      id: 'properties',
      filename: 'gradle.properties',
      language: 'Propiedades Gradle',
      description: 'Configuración JVM y AndroidX.',
      content: gradleProperties,
      showTab: false,
    },
    {
      id: 'strings',
      filename: 'app/src/main/res/values/strings.xml',
      language: 'XML · Nombres',
      description: 'Nombre de la app y del teclado en Android.',
      content: stringsXml,
      showTab: false,
    },
    {
      id: 'readme',
      filename: 'README.md',
      language: 'Guía',
      description: 'Instrucciones para generar e instalar el APK desde GitHub.',
      content: readmeMd,
      showTab: true,
    },
  ];
}
