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

            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF090B10))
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
}
