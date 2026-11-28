package com.vitrokey.keyboard.offline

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
import androidx.compose.foundation.shape.CircleShape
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

class VitroKeySettingsActivity : ComponentActivity() {
    private var resumeCounter by mutableIntStateOf(0)

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            VitroKeySettingsScreen(resumeCounter = resumeCounter)
        }
    }

    override fun onResume() {
        super.onResume()
        resumeCounter++
    }
}

@Composable
fun VitroKeySettingsScreen(resumeCounter: Int) {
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

    LaunchedEffect(resumeCounter) {
        refreshSystemStatus()
    }

    fun update(next: VitroKeyLiveConfig) {
        cfg = next
        VitroKeySettingsStore.save(context, next)
    }

    val accentColors = remember(cfg.paletteId, cfg.useCustomColor, cfg.customAccentHex) { cfg.resolveColors() }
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
        Text(
            text = "VitroKey · Ajustes del Teclado Nativo",
            color = Color(0xFFFAFAFA),
            fontSize = 22.sp,
            fontWeight = FontWeight.Bold
        )
        Text(
            text = "Actívalo una vez y cierra esta app. VitroKey aparecerá automáticamente solo cuando escribas en Galería, WhatsApp, Chrome o juegos.",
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

            ToggleRow("Ocultar barra de números", !cfg.showNumberRow) { hide ->
                update(cfg.copy(showNumberRow = !hide))
            }
            ToggleRow("Modo solo teclado limpio (oculta herramientas tras ⊞)", !cfg.showTopStrip) { solo ->
                update(cfg.copy(showTopStrip = !solo))
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF090B10))
                    .border(1.dp, Color.White.copy(alpha = 0.12f), RoundedCornerShape(12.dp))
                    .padding(horizontal = 12.dp, vertical = 10.dp)
            ) {
                if (testText.isEmpty()) {
                    Text("Toca aquí para probar deslizar (Glide), borrar palabras y predicción...", color = Color(0xFF71717A), fontSize = 13.sp)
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

        val tabNames = listOf("Temas y 28 Teclas", "24 Luces y Texturas", "Lugar y Transparencia", "Idiomas y Gestos Gboard")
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

            SectionLabel("Temas mágicos y luz transparente")
            val themeCards = listOf(
                Triple("Magia Arcana", "magia-arcana", "arcane-rune") to listOf("magic-runes", "aurora", "spark", "trail"),
                Triple("Cristal Luz Pura", "luz-cristal-pura", "pure-lumen") to listOf("caustic-glass", "ripple", "prism-wave", "trail"),
                Triple("Naturaleza Mágica", "naturaleza-magica", "nature-dew") to listOf("enchanted-spores", "fireflies", "aurora", "ripple"),
                Triple("Cosmos Nebulosa", "cosmos-nebulosa", "cosmos-nebula") to listOf("cosmos-nebula", "starfield", "orbit", "trail")
            )
            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                themeCards.chunked(2).forEach { pair ->
                    Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        pair.forEach { (meta, fx) ->
                            val (label, palId, shapeId) = meta
                            val active = cfg.paletteId == palId && cfg.keyShape == shapeId
                            val pal = VitroKeyThemeConfig.palettes.find { it.id == palId }
                            val c0 = Color(pal?.colorLongs?.firstOrNull() ?: 0xFFFFFFFFL)
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (active) Color(0xFF1E293B) else Color(0xFF111218))
                                    .border(1.dp, if (active) c0 else Color.White.copy(alpha = 0.1f), RoundedCornerShape(12.dp))
                                    .clickable {
                                        update(
                                            cfg.copy(
                                                paletteId = palId,
                                                keyShape = shapeId,
                                                activeEffects = fx,
                                                useCustomColor = false,
                                                keyOpacityAlpha = if (shapeId == "pure-lumen") 0.08f else 0.15f,
                                                fxAmbientLight = true,
                                                fxGlowHalos = true,
                                                fxSpecularGloss = true
                                            )
                                        )
                                    }
                                    .padding(horizontal = 10.dp, vertical = 10.dp)
                            ) {
                                Text(label, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold, maxLines = 1)
                            }
                        }
                    }
                }
            }

            SectionLabel("Estilo de tecla (28 diseños)")
            val shapes = listOf(
                "bevel" to "Prisma Biselado",
                "wireframe" to "Borde Micro-LED",
                "pillow" to "Ópalo Almohada",
                "faceted" to "Cristal Facetado",
                "capsule" to "Cápsula Flotante",
                "monolith" to "Monolito Recto",
                "droplet" to "Gota Líquida",
                "neon-ring" to "Doble Anillo Neón",
                "cut-crystal" to "Corte Diamante",
                "suspended" to "Placa Suspendida",
                "silk" to "Seda Translúcida",
                "mirror" to "Espejo Dicróico",
                "l-line" to "Línea en L",
                "neon-line" to "Línea Neón Pura",
                "neon-glass" to "Neón Cristal",
                "prism-hex" to "Prisma Octagonal",
                "holo-grid" to "Rejilla Holo",
                "frosted-ice" to "Hielo Polar",
                "laser-edge" to "Borde Láser",
                "plasma-core" to "Núcleo Plasma",
                "aurora-veil" to "Velo Aurora",
                "cyber-chamfer" to "Chaflán Cyber",
                "liquid-chrome" to "Cromo Líquido",
                "pixel-neon" to "Píxel Neón",
                "arcane-rune" to "Runa Arcana",
                "nature-dew" to "Rocío Mágico",
                "cosmos-nebula" to "Nebulosa Astral",
                "pure-lumen" to "Luz Cristalina"
            )
            ChipGrid(shapes, cfg.keyShape) { update(cfg.copy(keyShape = it)) }

            SectionLabel("Color personalizado o 28 paletas tornasol")
            ToggleRow("Usar color principal propio", cfg.useCustomColor) { update(cfg.copy(useCustomColor = it)) }
            if (cfg.useCustomColor) {
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    VitroKeyThemeConfig.customSwatches.forEach { hex ->
                        val active = cfg.customAccentHex == hex
                        Box(
                            modifier = Modifier
                                .size(32.dp)
                                .clip(CircleShape)
                                .background(Color(hex))
                                .border(if (active) 2.5.dp else 1.dp, if (active) Color.White else Color.Transparent, CircleShape)
                                .clickable { update(cfg.copy(customAccentHex = hex)) }
                        )
                    }
                }
            }

            Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
                VitroKeyThemeConfig.palettes.forEach { pal ->
                    val active = cfg.paletteId == pal.id
                    Row(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(12.dp))
                            .background(if (active) Color(0xFF1F2430) else Color(0xFF111218))
                            .border(1.dp, if (active) Color(pal.colorLongs.first()) else Color.White.copy(alpha = 0.08f), RoundedCornerShape(12.dp))
                            .clickable { update(cfg.copy(paletteId = pal.id, useCustomColor = false)) }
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
            SectionLabel("Modo de iluminación y degradado")
            ChipGrid(
                listOf(
                    "normal" to "Normal",
                    "intense-neon" to "Neón Intenso",
                    "soft-pastel" to "Pastel Suave",
                    "disco-rgb" to "Disco RGB"
                ),
                cfg.lightBlendMode
            ) { update(cfg.copy(lightBlendMode = it)) }

            ChipGrid(
                listOf(
                    "diagonal" to "Diagonal",
                    "horizontal" to "Horizontal",
                    "vertical" to "Vertical",
                    "radial" to "Radial"
                ),
                cfg.gradientDirection
            ) { update(cfg.copy(gradientDirection = it)) }

            SectionLabel("9 interruptores independientes")
            ToggleRow("Luces ambientales en movimiento", cfg.fxAmbientLight) { update(cfg.copy(fxAmbientLight = it)) }
            ToggleRow("Rotación tornasol de bordes", cfg.fxIridescentMotion) { update(cfg.copy(fxIridescentMotion = it)) }
            ToggleRow("Ondas al pulsar", "ripple" in cfg.activeEffects) { on ->
                update(cfg.copy(activeEffects = if (on) cfg.activeEffects + "ripple" else cfg.activeEffects - "ripple"))
            }
            ToggleRow("Rastro estelar al escribir", "trail" in cfg.activeEffects) { on ->
                update(cfg.copy(activeEffects = if (on) cfg.activeEffects + "trail" else cfg.activeEffects - "trail"))
            }
            ToggleRow("Destello bajo cada tecla", cfg.fxTapBloom) { update(cfg.copy(fxTapBloom = it)) }
            ToggleRow("Chispas y partículas", cfg.fxKeySparks) { update(cfg.copy(fxKeySparks = it)) }
            ToggleRow("Halos neón exteriores", cfg.fxGlowHalos) { update(cfg.copy(fxGlowHalos = it)) }
            ToggleRow("Brillo especular de cristal", cfg.fxSpecularGloss) { update(cfg.copy(fxSpecularGloss = it)) }
            ToggleRow("Rebote táctil al pulsar", cfg.fxTapPop) { update(cfg.copy(fxTapPop = it)) }

            SectionLabel("24 efectos y texturas de luz combinables")
            val fxList = listOf(
                "kaleidoscope" to "Caleidoscopio tornasol",
                "ripple" to "Onda expansiva",
                "rain" to "Lluvia de fotones",
                "trail" to "Rastro prismático",
                "aurora" to "Respiración aurora",
                "spark" to "Destello estelar",
                "pulse" to "Latido neón",
                "scanner" to "Escáner láser",
                "fireflies" to "Luciérnagas de luz",
                "orbit" to "Órbita prismática",
                "lightning" to "Chispa eléctrica",
                "cold-fire" to "Fuego frío ascendente",
                "starfield" to "Lluvia estelar",
                "heartbeat" to "Onda cardíaca ECG",
                "vortex" to "Vórtice espiral",
                "confetti" to "Diamantes prisma",
                "equalizer" to "Ecualizador neón",
                "warp" to "Salto hiperespacial",
                "halo-orbit" to "Órbita doble",
                "prism-wave" to "Onda sinusoidal",
                "magic-runes" to "Textura runas arcanas",
                "enchanted-spores" to "Esporas bosque mágico",
                "cosmos-nebula" to "Polvo cósmico nebulosa",
                "caustic-glass" to "Cáusticas luz transparente"
            )
            fxList.forEach { (id, label) ->
                ToggleRow(label, id in cfg.activeEffects) { on ->
                    update(cfg.copy(activeEffects = if (on) cfg.activeEffects + id else cfg.activeEffects - id))
                }
            }

            SectionLabel("Control de luces, brillo y velocidad")
            SliderRow("Brillo de luces", (cfg.lightBrightness * 100).roundToInt(), 20f..120f, "%") {
                update(cfg.copy(lightBrightness = it / 100f))
            }
            SliderRow("Saturación de color", (cfg.colorIntensity * 100).roundToInt(), 20f..120f, "%") {
                update(cfg.copy(colorIntensity = it / 100f))
            }
            SliderRow("Radio de halo neón", cfg.glowRadiusDp.roundToInt(), 0f..40f, " dp") {
                update(cfg.copy(glowRadiusDp = it))
            }
            SliderRow("Velocidad de efectos", cfg.fxSpeed.roundToInt(), 1f..12f, "x") {
                update(cfg.copy(fxSpeed = it))
            }
            SliderRow("Chispas por tecla", cfg.sparkCount, 0f..10f, "") {
                update(cfg.copy(sparkCount = it.roundToInt()))
            }
        }

        if (tab == 2) {
            SectionLabel("Tamaño, Altura, Ancho y Lugar en pantalla")
            val sizes = listOf(
                "xs" to "XS Compacto",
                "sm" to "SM Ágil",
                "md" to "MD Estándar",
                "lg" to "LG Amplio",
                "xl" to "XL Grande"
            )
            ChipGrid(sizes, cfg.keyboardSize) { s ->
                val (h, w) = when (s) {
                    "xs" -> 34f to 0.88f
                    "sm" -> 38f to 0.94f
                    "lg" -> 48f to 1.00f
                    "xl" -> 53f to 1.00f
                    else -> 43f to 1.00f
                }
                update(cfg.copy(keyboardSize = s, keyHeightDp = h, keyboardWidthFraction = w))
            }

            ChipGrid(
                listOf("left" to "Alinear Izquierda", "center" to "Alinear Centro", "right" to "Alinear Derecha"),
                cfg.keyboardAlign
            ) { update(cfg.copy(keyboardAlign = it)) }

            val hands = listOf(
                "off" to "Ancho completo",
                "left" to "Una mano (Izquierda)",
                "right" to "Una mano (Derecha)"
            )
            ChipGrid(hands, cfg.oneHandedMode) { update(cfg.copy(oneHandedMode = it)) }

            SliderRow("Altura de tecla", cfg.keyHeightDp.roundToInt(), 32f..56f, " dp") {
                update(cfg.copy(keyHeightDp = it))
            }
            SliderRow("Ancho del teclado", (cfg.keyboardWidthFraction * 100).roundToInt(), 76f..100f, "%") {
                update(cfg.copy(keyboardWidthFraction = it / 100f))
            }
            SliderRow("Posición vertical (Lugar)", cfg.keyboardBottomOffsetDp.roundToInt(), 0f..72f, " dp") {
                update(cfg.copy(keyboardBottomOffsetDp = it))
            }

            SectionLabel("Transparencia y elementos visibles")
            ToggleRow("Teclas flotantes sin fondo", cfg.floatingMode) { update(cfg.copy(floatingMode = it)) }
            ToggleRow("Fusión con la app detrás", cfg.blendWithBackground) { update(cfg.copy(blendWithBackground = it)) }
            ToggleRow("Renderizado GPU ultra rápido", cfg.ultraFastGpu) { update(cfg.copy(ultraFastGpu = it)) }
            ToggleRow("Mostrar barra de herramientas superior", cfg.showTopStrip) { update(cfg.copy(showTopStrip = it)) }
            ToggleRow("Mostrar fila de números", cfg.showNumberRow) { update(cfg.copy(showNumberRow = it)) }

            SliderRow("Opacidad de tecla", (cfg.keyOpacityAlpha * 100).roundToInt(), 0f..65f, "%") {
                update(cfg.copy(keyOpacityAlpha = it / 100f))
            }
            SliderRow("Separación entre teclas", cfg.keyGapDp.roundToInt(), 2f..10f, " dp") {
                update(cfg.copy(keyGapDp = it))
            }
            SliderRow("Grosor de borde neón", cfg.borderWidthDp.roundToInt(), 1f..4f, " dp") {
                update(cfg.copy(borderWidthDp = it))
            }
            SliderRow("Curvatura de esquinas", cfg.cornerRadiusDp.roundToInt(), 2f..24f, " dp") {
                update(cfg.copy(cornerRadiusDp = it))
            }
        }

        if (tab == 3) {
            SectionLabel("Idioma predeterminado (7 idiomas offline)")
            ChipGrid(VitroKeyLanguages.all.map { it.id to it.name }, cfg.languageId) {
                update(cfg.copy(languageId = it))
            }

            SectionLabel("Dialecto coreano (integrado offline)")
            ChipGrid(VitroKeyLanguages.koDialects, cfg.koDialect) {
                update(cfg.copy(languageId = "ko", koDialect = it))
            }

            SectionLabel("Gestos y escritura inteligente estilo Gboard")
            ToggleRow("Escritura deslizando el dedo (Glide Typing)", cfg.glideTyping) { update(cfg.copy(glideTyping = it)) }
            ToggleRow("Deslizar ⌫ hacia la izquierda borra palabras", cfg.swipeDeleteWords) { update(cfg.copy(swipeDeleteWords = it)) }
            ToggleRow("Pistas 1-0 en Q-P al ocultar fila numérica", cfg.showNumberHints) { update(cfg.copy(showNumberHints = it)) }
            ToggleRow("Sugerencias predictivas en tiempo real", cfg.showSuggestions) { update(cfg.copy(showSuggestions = it)) }
            ToggleRow("Auto-mayúscula al iniciar oración", cfg.autoCapitalize) { update(cfg.copy(autoCapitalize = it)) }
            ToggleRow("Doble espacio inserta punto (. )", cfg.doubleSpacePeriod) { update(cfg.copy(doubleSpacePeriod = it)) }
            ToggleRow("Burbuja de letra al tocar", cfg.showKeyPopup) { update(cfg.copy(showKeyPopup = it)) }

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
}
