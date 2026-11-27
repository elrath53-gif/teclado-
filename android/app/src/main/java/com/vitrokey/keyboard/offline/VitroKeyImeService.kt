package com.vitrokey.keyboard.offline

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
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.graphicsLayer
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

    val currentConfig by rememberUpdatedState(config)
    val currentShift by rememberUpdatedState(isShift)
    val currentSymbol by rememberUpdatedState(isSymbolMode)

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
                                    .pointerInput(key.id, key.value) {
                                        detectTapGestures(
                                            onPress = {
                                                val cfg = currentConfig
                                                activeKeyId = key.id
                                                if (cfg.showKeyPopup && key.kind == KeyKind.CHAR) {
                                                    pressedLabel = key.label
                                                }
                                                onHaptic()
                                                val now = System.currentTimeMillis()
                                                val ev = NativePulseEvent(key.gridX, key.gridY, now, idx % colors.size)
                                                lastPulse = ev
                                                trail = (trail + ev).takeLast(14)
                                                if (cfg.fxKeySparks && cfg.sparkCount > 0) {
                                                    val newSparks = (0 until cfg.sparkCount).map { sIdx ->
                                                        SparkBurst(
                                                            id = now + sIdx,
                                                            nx = key.gridX,
                                                            ny = key.gridY,
                                                            angleRad = ((2.0 * PI * sIdx) / cfg.sparkCount).toFloat(),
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
                                                val cfg = currentConfig
                                                when (key.kind) {
                                                    KeyKind.SHIFT -> isShift = !currentShift
                                                    KeyKind.MODE -> isSymbolMode = !currentSymbol
                                                    KeyKind.EMOJI -> showEmojiDrawer = !showEmojiDrawer
                                                    KeyKind.GLOBE -> onChangeLanguage(VitroKeyLanguages.nextLanguage(cfg.languageId))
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
                                                        if (currentShift) isShift = false
                                                        currentToken = getCurrentToken()
                                                    }
                                                }
                                            }
                                        )
                                    }
                            ) {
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
                                                size = Size(size.width, size.height * 0.36f)
                                            )
                                        }
                                    }
                                }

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
}
