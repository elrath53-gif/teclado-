import { IRIDESCENT_PALETTES, KeyboardConfig } from '../types/keyboard';
import androidManifestRaw from '../../android/app/src/main/AndroidManifest.xml?raw';
import filePathsXmlRaw from '../../android/app/src/main/res/xml/file_paths.xml?raw';
import methodXmlRaw from '../../android/app/src/main/res/xml/method.xml?raw';
import stringsXmlRaw from '../../android/app/src/main/res/values/strings.xml?raw';
import appGradleRaw from '../../android/app/build.gradle.kts?raw';
import rootGradleRaw from '../../android/build.gradle.kts?raw';
import settingsGradleRaw from '../../android/settings.gradle.kts?raw';
import gradlePropertiesRaw from '../../android/gradle.properties?raw';
import settingsStoreKtRaw from '../../android/app/src/main/java/com/vitrokey/keyboard/offline/VitroKeySettingsStore.kt?raw';
import languagesKtRaw from '../../android/app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyLanguages.kt?raw';
import fxCanvasKtRaw from '../../android/app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyFxCanvas.kt?raw';
import activitiesKtRaw from '../../android/app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyActivities.kt?raw';
import imeServiceKtRaw from '../../android/app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyImeService.kt?raw';
import settingsActivityKtRaw from '../../android/app/src/main/java/com/vitrokey/keyboard/offline/VitroKeySettingsActivity.kt?raw';

export interface AndroidFileArtifact {
  id:
    | 'manifest'
    | 'theme'
    | 'store'
    | 'languages'
    | 'fx'
    | 'activities'
    | 'service'
    | 'settingsActivity'
    | 'method'
    | 'filePaths'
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

  const customHexLong = `0xFF${config.customAccentHex.replace('#', '').toUpperCase()}L`;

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
    const val ONE_HANDED_MODE = "${config.oneHandedMode}"
    const val KEY_HEIGHT_DP = ${config.keyHeightPx}f
    const val KEYBOARD_WIDTH_FRACTION = ${(config.keyboardWidthPct / 100).toFixed(2)}f
    const val KEYBOARD_BOTTOM_OFFSET_DP = ${config.keyboardBottomOffsetPx}f
    const val KEYBOARD_ALIGN = "${config.keyboardAlign}"
    const val KEY_SHAPE = "${config.keyShape}"
    const val DEFAULT_LANGUAGE = "${config.languageId}"
    const val KO_DIALECT = "${config.koDialect}"
    const val PALETTE_ID = "${config.paletteId}"
    const val USE_CUSTOM_COLOR = ${config.useCustomColor}
    const val CUSTOM_ACCENT_HEX = ${customHexLong}
    const val LIGHT_BLEND_MODE = "${config.lightBlendMode}"
    const val GRADIENT_DIRECTION = "${config.gradientDirection}"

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
    const val SHOW_NUMBER_HINTS = ${config.showNumberHints}
    const val SHOW_SUGGESTIONS = ${config.showSuggestions}
    const val SHOW_KEY_POPUP = ${config.showKeyPopup}
    const val AUTO_CAPITALIZE = ${config.autoCapitalize}
    const val DOUBLE_SPACE_PERIOD = ${config.doubleSpacePeriod}
    const val GLIDE_TYPING = ${config.glideTyping}
    const val SWIPE_DELETE_WORDS = ${config.swipeDeleteWords}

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
        Color(0xFF${colors[0].replace('#', '').toUpperCase()}),
        Color(0xFF${colors[1].replace('#', '').toUpperCase()}),
        Color(0xFF${colors[2].replace('#', '').toUpperCase()}),
        Color(0xFF${colors[3].replace('#', '').toUpperCase()}),
    )
}`;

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
- **Pantalla de Ajustes en el celular (\`VitroKeySettingsActivity\`)** estilo Gboard para configurar forma, temas rápidos (Magia Arcana, Cristal Luz Pura, Naturaleza Mágica, Cosmos Nebulosa), 28 estilos de tecla, 28 paletas tornasol, 24 FX y texturas de luz, 4 modos de mezcla, dirección de degradado, altura/ancho/posición vertical/alineación (lugar), gestos avanzados e interruptores independientes, tamaño compacto (XS–XL), modo una mano, ocultación de barra y fila numérica, 7 idiomas y vibración sin volver a compilar.
- **Servicio de teclado (\`VitroKeyImeService\`)** con escritura deslizando el dedo (Glide Typing), deslizamiento desde ⌫ para borrar palabras completas, borrado continuo al mantener pulsado ⌫, pulsación larga en Q–P (1–0) y punto (¿?¡!…), deslizamiento rápido en Shift/Símbolos, dictado por voz nativo (🎤), portapapeles local fijable (📋), menú discreto \`⊞\` cuando activas el modo limpio sin barra, cambio rápido de idioma (🌐), barra espaciadora deslizable para mover el cursor, auto-mayúscula, doble espacio para punto y panel integrado de Emojis, Kaomoji, Lienzo Neón PNG y Fotos.
- **Motor GPU Compose (\`VitroKeyFxCanvas\`)** con 24 efectos y texturas de luz + compositor Hangul 2-BulSik completo (vocales compuestas y consonantes dobles) con predicción local por secuencia de pulsaciones (incluyendo Jamos separados como \`ㅇ ㅇ\` -> \`이\`, \`용\`, \`응\`, Batchim, palabras y oraciones completas) y dialectos coreanos integrados offline (Seúl, Busan y Jeju), además de sugerencias en tiempo real para los 7 idiomas.

## Cómo compilar tu APK en GitHub en 3 pasos
1. Si guardaste este proyecto directamente desde AI Studio a GitHub, la carpeta \`android/\` y \`.github/workflows/build-apk.yml\` ya están listas; si descargaste el ZIP, sube su contenido descomprimido a un repo en GitHub.
2. En **Actions**, descarga el artefacto **VitroKey-Teclado-Transparente-APK** generado automáticamente.
3. Instala el APK en tu Android, abre **VitroKey**, pulsa **1. Activar en Ajustes** y **2. Elegir VitroKey**. Listo: solo el teclado aparecerá cuando toques cualquier cuadro de texto.
`;

  return [
    {
      id: 'manifest',
      filename: 'app/src/main/AndroidManifest.xml',
      language: 'XML · App + IME Offline',
      description: 'Declara la app de ajustes, dictado por voz, selector de fotos, FileProvider y teclado IME sin permiso INTERNET.',
      content: androidManifestRaw,
      showTab: true,
    },
    {
      id: 'settingsActivity',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeySettingsActivity.kt',
      language: 'Kotlin · Ajustes en Android',
      description: 'Pantalla nativa para activar VitroKey y modificar los temas mágicos/cosmos, 28 diseños, 28 paletas, 24 FX, posición/tamaño y gestos Gboard desde el celular.',
      content: settingsActivityKtRaw,
      showTab: true,
    },
    {
      id: 'service',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyImeService.kt',
      language: 'Kotlin · Teclado del sistema',
      description: 'IME nativo con Glide Typing, borrar palabras deslizando ⌫, portapapeles fijable, menú oculto ⊞, voz, barra deslizable y 28 estilos.',
      content: imeServiceKtRaw,
      showTab: true,
    },
    {
      id: 'fx',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyFxCanvas.kt',
      language: 'Kotlin · Canvas GPU 120Hz',
      description: 'Motor nativo con los 24 efectos y texturas de luz combinables, estela luminosa Glide Typing y mezcla de luz.',
      content: fxCanvasKtRaw,
      showTab: true,
    },
    {
      id: 'languages',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyLanguages.kt',
      language: 'Kotlin · 7 Idiomas + Hangul',
      description: 'Motor predictivo local por secuencia de pulsaciones para español, inglés, chino, japonés, coreano (Hangul/Jamo/Batchim y oraciones) y tailandés.',
      content: languagesKtRaw,
      showTab: true,
    },
    {
      id: 'activities',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeyActivities.kt',
      language: 'Kotlin · Voz y Galería',
      description: 'Actividades transparentes para dictado por voz del sistema y envío local de fotos.',
      content: activitiesKtRaw,
      showTab: true,
    },
    {
      id: 'store',
      filename: 'app/src/main/java/com/vitrokey/keyboard/offline/VitroKeySettingsStore.kt',
      language: 'Kotlin · SharedPreferences',
      description: 'Guarda y aplica al instante tus cambios locales dentro del teléfono.',
      content: settingsStoreKtRaw,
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
      content: methodXmlRaw,
      showTab: false,
    },
    {
      id: 'filePaths',
      filename: 'app/src/main/res/xml/file_paths.xml',
      language: 'XML · FileProvider',
      description: 'Ruta de caché local para compartir dibujos neón PNG sin pedir permisos de almacenamiento.',
      content: filePathsXmlRaw,
      showTab: false,
    },
    {
      id: 'gradle',
      filename: 'app/build.gradle.kts',
      language: 'Gradle Kotlin · R8',
      description: 'Dependencias Compose + Core + Lifecycle nativas compilables en GitHub Actions.',
      content: appGradleRaw,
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
      content: rootGradleRaw,
      showTab: false,
    },
    {
      id: 'settings',
      filename: 'settings.gradle.kts',
      language: 'Gradle settings',
      description: 'Repositorios Google y MavenCentral.',
      content: settingsGradleRaw,
      showTab: false,
    },
    {
      id: 'properties',
      filename: 'gradle.properties',
      language: 'Propiedades Gradle',
      description: 'Configuración JVM y AndroidX.',
      content: gradlePropertiesRaw,
      showTab: false,
    },
    {
      id: 'strings',
      filename: 'app/src/main/res/values/strings.xml',
      language: 'XML · Nombres',
      description: 'Nombre de la app y del teclado en Android.',
      content: stringsXmlRaw,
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
