package com.vitrokey.keyboard.offline

import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.Paint
import android.graphics.Path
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
import android.widget.Toast
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.awaitEachGesture
import androidx.compose.foundation.gestures.awaitFirstDown
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.gestures.waitForUpOrCancellation
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.GenericShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.shadow
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.CompositingStrategy
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.graphics.toArgb
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.layout.positionInRoot
import androidx.compose.ui.platform.ComposeView
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.ViewCompositionStrategy
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.window.Popup
import androidx.core.content.FileProvider
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleOwner
import androidx.lifecycle.LifecycleRegistry
import androidx.lifecycle.setViewTreeLifecycleOwner
import androidx.savedstate.SavedStateRegistry
import androidx.savedstate.SavedStateRegistryController
import androidx.savedstate.SavedStateRegistryOwner
import androidx.savedstate.setViewTreeSavedStateRegistryOwner
import kotlinx.coroutines.Job
import kotlinx.coroutines.delay
import kotlinx.coroutines.isActive
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream
import kotlin.math.PI
import kotlin.math.abs
import kotlin.math.hypot

data class DrawStroke(
    val color: Color,
    val points: List<Offset>
)

class VitroKeyImeService : InputMethodService(), LifecycleOwner, SavedStateRegistryOwner {

    private val lifecycleRegistry = LifecycleRegistry(this)
    private val savedStateRegistryController = SavedStateRegistryController.create(this)

    override val lifecycle: Lifecycle get() = lifecycleRegistry
    override val savedStateRegistry: SavedStateRegistry get() = savedStateRegistryController.savedStateRegistry

    private var liveConfig by mutableStateOf(VitroKeyLiveConfig())
    private var currentImeAction by mutableStateOf(EditorInfo.IME_ACTION_NONE)
    private var isPasswordField by mutableStateOf(false)
    private var sessionCounter by mutableIntStateOf(0)
    private var koLiveSeqState by mutableStateOf<HangulComposer.LiveSeqState?>(null)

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

    private fun commitPendingVoiceIfAny() {
        val spoken = VitroKeySettingsStore.consumePendingVoiceText(this)
        if (!spoken.isNullOrEmpty()) {
            currentInputConnection?.commitText("$spoken ", 1)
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
        koLiveSeqState = null
        commitPendingVoiceIfAny()
        sessionCounter++
    }

    override fun onWindowShown() {
        super.onWindowShown()
        commitPendingVoiceIfAny()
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
        koLiveSeqState = null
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
        if (liveConfig.languageId == "ko" && charText.length == 1 && HangulComposer.isJamo(charText[0])) {
            val before = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
            val edit = HangulComposer.applyLiveSequenceKey(before, charText[0], koLiveSeqState, liveConfig.koDialect)
            if (edit != null) {
                if (edit.deleteCount > 0) ic.deleteSurroundingText(edit.deleteCount, 0)
                ic.commitText(edit.insertText, 1)
                koLiveSeqState = edit.nextState
                return
            }
        }
        if (liveConfig.languageId == "zh-cn" && charText.length == 1 && charText[0] in '\u4E00'..'\u9FFF') {
            val before = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
            val edit = VitroKeyLanguages.applyChineseLiveSequenceKey(before, charText[0], koLiveSeqState, "zh-cn")
            if (edit != null) {
                if (edit.deleteCount > 0) ic.deleteSurroundingText(edit.deleteCount, 0)
                ic.commitText(edit.insertText, 1)
                koLiveSeqState = edit.nextState
                return
            }
        }
        if (liveConfig.languageId == "zh-tw" && charText.length == 1 && charText[0] in '\u3105'..'\u3129') {
            val before = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
            val edit = VitroKeyLanguages.applyChineseLiveSequenceKey(before, charText[0], koLiveSeqState, "zh-tw")
            if (edit != null) {
                if (edit.deleteCount > 0) ic.deleteSurroundingText(edit.deleteCount, 0)
                ic.commitText(edit.insertText, 1)
                koLiveSeqState = edit.nextState
                return
            }
        }
        koLiveSeqState = null
        ic.commitText(charText, 1)
    }

    private fun performDelete(count: Int) {
        triggerLocalHaptic()
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            koLiveSeqState = null
            ic.commitText("", 1)
        } else {
            if (count == 1 && (liveConfig.languageId == "ko" || liveConfig.languageId == "zh-cn" || liveConfig.languageId == "zh-tw") && koLiveSeqState?.synthesized == true) {
                val beforeKo = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
                val step = if (liveConfig.languageId == "ko") {
                    HangulComposer.stepBackLiveSequence(beforeKo, koLiveSeqState, liveConfig.koDialect)
                } else {
                    VitroKeyLanguages.stepBackChineseLiveSequence(beforeKo, koLiveSeqState, liveConfig.languageId)
                }
                if (step != null) {
                    if (step.deleteCount > 0) ic.deleteSurroundingText(step.deleteCount, 0)
                    if (step.insertText.isNotEmpty()) ic.commitText(step.insertText, 1)
                    koLiveSeqState = step.nextState
                    return
                }
            }
            koLiveSeqState = null
            val before = ic.getTextBeforeCursor(count, 0)
            if (before.isNullOrEmpty()) {
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, KeyEvent.KEYCODE_DEL))
                ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, KeyEvent.KEYCODE_DEL))
            } else {
                ic.deleteSurroundingText(count, 0)
            }
        }
    }

    private fun performDeleteWord() {
        triggerLocalHaptic()
        koLiveSeqState = null
        val ic = currentInputConnection ?: return
        val selected = ic.getSelectedText(0)
        if (!selected.isNullOrEmpty()) {
            ic.commitText("", 1)
            return
        }
        val before = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
        if (before.isEmpty()) return
        val trimmed = before.trimEnd()
        if (trimmed.isEmpty()) {
            ic.deleteSurroundingText(before.length, 0)
            return
        }
        val lastSpace = trimmed.lastIndexOfAny(charArrayOf(' ', '\n'))
        val delCount = if (lastSpace >= 0) before.length - (lastSpace + 1) else before.length
        if (delCount > 0) {
            ic.deleteSurroundingText(delCount, 0)
        }
    }

    private fun openSettingsApp() {
        val intent = Intent(this, VitroKeySettingsActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(intent)
    }

    private fun launchVoiceDictation() {
        val intent = Intent(this, VitroKeyVoiceActivity::class.java).apply {
            putExtra("langId", liveConfig.languageId)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(intent)
    }

    private fun launchPhotoPicker() {
        val intent = Intent(this, VitroKeyMediaActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        }
        startActivity(intent)
    }

    private fun exportDrawingPngAndShare(strokes: List<DrawStroke>, canvasW: Float, canvasH: Float) {
        if (strokes.isEmpty()) {
            Toast.makeText(this, "Dibuja algo en el lienzo primero", Toast.LENGTH_SHORT).show()
            return
        }
        try {
            val w = 720
            val h = 360
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val c = android.graphics.Canvas(bmp)
            c.drawColor(0xFF0A0C12.toInt())
            val scaleX = w / canvasW.coerceAtLeast(1f)
            val scaleY = h / canvasH.coerceAtLeast(1f)
            val paint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
                style = Paint.Style.STROKE
                strokeWidth = 10f
                strokeCap = Paint.Cap.ROUND
                strokeJoin = Paint.Join.ROUND
            }
            strokes.forEach { stroke ->
                if (stroke.points.size >= 2) {
                    paint.color = stroke.color.toArgb()
                    val path = Path()
                    path.moveTo(stroke.points.first().x * scaleX, stroke.points.first().y * scaleY)
                    stroke.points.drop(1).forEach { pt ->
                        path.lineTo(pt.x * scaleX, pt.y * scaleY)
                    }
                    c.drawPath(path, paint)
                }
            }
            val file = File(cacheDir, "vitrokey_dibujo.png")
            FileOutputStream(file).use { out ->
                bmp.compress(Bitmap.CompressFormat.PNG, 100, out)
            }
            val uri = FileProvider.getUriForFile(this, "$packageName.fileprovider", file)
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "image/png"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            val chooser = Intent.createChooser(shareIntent, "Enviar dibujo VitroKey").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(chooser)
        } catch (_: Exception) {
            Toast.makeText(this, "No se pudo exportar el dibujo", Toast.LENGTH_SHORT).show()
        }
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
                    sessionCounter = sessionCounter,
                    isPasswordSecure = isPasswordField,
                    koActiveSeq = koLiveSeqState,
                    onUpdateConfig = { next ->
                        if (next.languageId != liveConfig.languageId || next.koDialect != liveConfig.koDialect) {
                            koLiveSeqState = null
                        }
                        liveConfig = next
                        VitroKeySettingsStore.save(this@VitroKeyImeService, next)
                    },
                    onOpenSettings = { openSettingsApp() },
                    onVoiceDictation = { launchVoiceDictation() },
                    onPickPhoto = { launchPhotoPicker() },
                    onExportDrawing = { strokes, w, h -> exportDrawingPngAndShare(strokes, w, h) },
                    onHaptic = { triggerLocalHaptic() },
                    onCommitChar = { ch -> commitWithLanguageComposer(ch) },
                    onCommitGlideWord = { word ->
                        triggerLocalHaptic()
                        koLiveSeqState = null
                        currentInputConnection?.commitText(word, 1)
                    },
                    onCommitSuggestion = { word ->
                        triggerLocalHaptic()
                        koLiveSeqState = null
                        val ic = currentInputConnection ?: return@VitroKeyFloatingDeck
                        val before = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
                        val tok = VitroKeyLanguages.extractActiveToken(liveConfig.languageId, before)
                        val tokenLen = VitroKeyLanguages.calcReplacementLen(liveConfig.languageId, before, word)
                        if (tokenLen > 0) ic.deleteSurroundingText(tokenLen, 0)
                        val addSpace = when {
                            VitroKeyLanguages.isSymbolTriggerToken(tok) -> !word.endsWith(" ")
                            liveConfig.languageId == "ko" && word.length == 1 -> false
                            liveConfig.languageId in listOf("zh-cn", "zh-tw", "ja", "th") -> false
                            else -> true
                        }
                        ic.commitText(if (addSpace) "$word " else word, 1)
                    },
                    onTransformJapaneseDakuten = {
                        val ic = currentInputConnection ?: return@VitroKeyFloatingDeck
                        val lastCh = ic.getTextBeforeCursor(1, 0)?.firstOrNull() ?: return@VitroKeyFloatingDeck
                        val cycled = VitroKeyLanguages.cycleJapaneseDakuten(lastCh) ?: return@VitroKeyFloatingDeck
                        ic.deleteSurroundingText(1, 0)
                        ic.commitText(cycled.toString(), 1)
                    },
                    onBackspace = { count -> performDelete(count) },
                    onDeleteWord = { performDeleteWord() },
                    onMoveCursor = { delta ->
                        val ic = currentInputConnection ?: return@VitroKeyFloatingDeck
                        val code = if (delta < 0) KeyEvent.KEYCODE_DPAD_LEFT else KeyEvent.KEYCODE_DPAD_RIGHT
                        ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_DOWN, code))
                        ic.sendKeyEvent(KeyEvent(KeyEvent.ACTION_UP, code))
                    },
                    onDoubleSpacePeriod = {
                        val ic = currentInputConnection ?: return@VitroKeyFloatingDeck false
                        val before = ic.getTextBeforeCursor(2, 0)?.toString() ?: ""
                        if (before.length == 2 && before[1] == ' ' && !before[0].isWhitespace() && before[0] != '.') {
                            ic.deleteSurroundingText(1, 0)
                            ic.commitText(". ", 1)
                            true
                        } else {
                            false
                        }
                    },
                    onEnterAction = { handleActionOrEnter() },
                    getTextBefore = {
                        currentInputConnection?.getTextBeforeCursor(60, 0)?.toString() ?: ""
                    }
                )
            }
        }
    }
}

@Composable
fun VitroKeyFloatingDeck(
    config: VitroKeyLiveConfig,
    sessionCounter: Int,
    isPasswordSecure: Boolean,
    koActiveSeq: HangulComposer.LiveSeqState?,
    onUpdateConfig: (VitroKeyLiveConfig) -> Unit,
    onOpenSettings: () -> Unit,
    onVoiceDictation: () -> Unit,
    onPickPhoto: () -> Unit,
    onExportDrawing: (List<DrawStroke>, Float, Float) -> Unit,
    onHaptic: () -> Unit,
    onCommitChar: (String) -> Unit,
    onCommitGlideWord: (String) -> Unit,
    onCommitSuggestion: (String) -> Unit,
    onTransformJapaneseDakuten: () -> Unit,
    onBackspace: (Int) -> Unit,
    onDeleteWord: () -> Unit,
    onMoveCursor: (Int) -> Unit,
    onDoubleSpacePeriod: () -> Boolean,
    onEnterAction: () -> Unit,
    getTextBefore: () -> String
) {
    val context = LocalContext.current
    val scope = rememberCoroutineScope()

    var isShift by remember { mutableStateOf(config.autoCapitalize) }
    var isSymbolMode by remember { mutableStateOf(false) }
    var showMediaPanel by remember { mutableStateOf(false) }
    var showClipboardPanel by remember { mutableStateOf(false) }
    var cleanQuickMenuOpen by remember { mutableStateOf(false) }
    var mediaTab by remember { mutableIntStateOf(0) }
    var emojiCatIdx by remember { mutableIntStateOf(0) }
    var showLangMenu by remember { mutableStateOf(false) }

    var activeKeyId by remember { mutableStateOf<String?>(null) }
    var pressedLabel by remember { mutableStateOf<String?>(null) }
    var accentKey by remember { mutableStateOf<NativeKey?>(null) }
    var lastPulse by remember { mutableStateOf<NativePulseEvent?>(null) }
    var trail by remember { mutableStateOf<List<NativePulseEvent>>(emptyList()) }
    var sparks by remember { mutableStateOf<List<SparkBurst>>(emptyList()) }
    var glidePoints by remember { mutableStateOf<List<GlidePathPoint>>(emptyList()) }
    var glidePreviewWord by remember { mutableStateOf<String?>(null) }

    var clipItems by remember { mutableStateOf(VitroKeySettingsStore.loadClipboardItems(context)) }
    var pinnedClips by remember { mutableStateOf(VitroKeySettingsStore.loadPinnedClips(context)) }

    var currentToken by remember { mutableStateOf("") }
    var prevWord by remember { mutableStateOf("") }
    var lastSpaceTimeMs by remember { mutableLongStateOf(0L) }

    val drawStrokes = remember { mutableStateListOf<DrawStroke>() }
    var activeStrokePoints by remember { mutableStateOf<List<Offset>>(emptyList()) }
    var activeBrushIdx by remember { mutableIntStateOf(0) }
    var canvasWidthPx by remember { mutableFloatStateOf(600f) }
    var canvasHeightPx by remember { mutableFloatStateOf(300f) }

    val keyBounds = remember { mutableStateMapOf<String, Pair<Rect, NativeKey>>() }
    var deckOriginInRoot by remember { mutableStateOf(Offset.Zero) }
    var gridOriginInRoot by remember { mutableStateOf(Offset.Zero) }

    fun syncInputContext() {
        val before = getTextBefore()
        val tok = VitroKeyLanguages.extractActiveToken(config.languageId, before)
        val rawLen = VitroKeyLanguages.extractActiveRawLength(config.languageId, before)
        currentToken = tok
        val trimmed = before.dropLast(rawLen).trimEnd()
        prevWord = trimmed.takeLastWhile { !it.isWhitespace() }
        if (config.autoCapitalize && !isPasswordSecure && config.languageId in listOf("es", "en")) {
            val cleanEnd = before.trimEnd()
            if (before.isEmpty() || cleanEnd.endsWith(".") || cleanEnd.endsWith("!") || cleanEnd.endsWith("?")) {
                isShift = true
            }
        }
    }

    LaunchedEffect(config.languageId) {
        isShift = config.autoCapitalize && config.languageId in listOf("es", "en") && !isPasswordSecure
        isSymbolMode = false
    }

    LaunchedEffect(sessionCounter) {
        syncInputContext()
    }

    val currentConfig by rememberUpdatedState(config)
    val currentShift by rememberUpdatedState(isShift)
    val currentSymbol by rememberUpdatedState(isSymbolMode)

    val colors = remember(config.paletteId, config.useCustomColor, config.customAccentHex) { config.resolveColors() }

    val transition = rememberInfiniteTransition(label = "tornasol")
    val colorOffset by transition.animateFloat(
        initialValue = 0f,
        targetValue = 4f,
        animationSpec = infiniteRepeatable(
            animation = tween(durationMillis = ((14 - config.fxSpeed.coerceIn(1f, 12f)) * 900).toInt().coerceAtLeast(1800), easing = LinearEasing),
            repeatMode = RepeatMode.Restart
        ),
        label = "shift"
    )
    val shiftIdx = if (config.fxIridescentMotion) colorOffset.toInt() % colors.size else 0

    val rows = remember(config.languageId, isSymbolMode, isShift, config.showNumberRow) {
        VitroKeyLanguages.buildRows(config.languageId, isSymbolMode, isShift, config.showNumberRow)
    }
    val suggestions = remember(config.languageId, config.koDialect, currentToken, prevWord, isPasswordSecure, koActiveSeq) {
        if (isPasswordSecure) emptyList()
        else {
            val queryTok = if ((config.languageId == "ko" || config.languageId == "zh-cn") && koActiveSeq?.synthesized == true) {
                koActiveSeq.rawJamoSeq
            } else currentToken
            VitroKeyLanguages.getSuggestions(config.languageId, queryTok, prevWord, config.koDialect)
        }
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

    val chamferShape = remember {
        GenericShape { size, _ ->
            val w = size.width
            val h = size.height
            moveTo(0f, h * 0.18f)
            lineTo(w * 0.16f, 0f)
            lineTo(w, 0f)
            lineTo(w, h * 0.82f)
            lineTo(w * 0.84f, h)
            lineTo(0f, h)
            close()
        }
    }

    val keyCorner = when (config.keyShape) {
        "capsule", "floating-pill", "neon-ring", "plasma-core", "cosmos-nebula" -> 26f
        "square-cut", "cut-crystal", "laser-edge", "monolith" -> 4f
        "pixel-neon" -> 3f
        "droplet", "nature-dew" -> 18f
        "pure-lumen" -> 14f
        else -> config.cornerRadiusDp
    }
    val keyShape = remember(config.keyShape, keyCorner) {
        when (config.keyShape) {
            "prism-hex" -> octagonShape
            "cyber-chamfer" -> chamferShape
            else -> RoundedCornerShape(keyCorner.dp)
        }
    }

    val containerBg = when {
        config.keyboardForm == "floating-deck" -> Color(0xFF0A0D14).copy(alpha = 0.26f)
        config.floatingMode -> Color.Transparent
        else -> Color(0xFF0A0C12).copy(alpha = (config.keyOpacityAlpha * 0.65f).coerceIn(0.08f, 0.42f))
    }

    val sizeWidthMult = when (config.keyboardSize) {
        "xs" -> 0.88f
        "sm" -> 0.94f
        else -> 1f
    }
    val effectiveHeightDp = when (config.keyboardSize) {
        "xs" -> config.keyHeightDp.coerceAtMost(36f)
        "sm" -> config.keyHeightDp.coerceAtMost(40f)
        "lg" -> config.keyHeightDp.coerceAtLeast(48f)
        "xl" -> config.keyHeightDp.coerceAtLeast(52f)
        else -> config.keyHeightDp
    }

    val baseWidth = when (config.keyboardForm) {
        "floating-deck" -> config.keyboardWidthFraction.coerceAtMost(0.95f)
        "compact-pill" -> config.keyboardWidthFraction.coerceAtMost(0.88f)
        else -> config.keyboardWidthFraction
    } * sizeWidthMult

    val deckWidthFraction = if (config.oneHandedMode == "off") baseWidth else (baseWidth * 0.85f).coerceAtMost(0.85f)
    val alignArrangement = when {
        config.oneHandedMode == "left" -> Arrangement.Start
        config.oneHandedMode == "right" -> Arrangement.End
        config.keyboardAlign == "left" -> Arrangement.Start
        config.keyboardAlign == "right" -> Arrangement.End
        else -> Arrangement.Center
    }

    fun emitKeyTapFx(key: NativeKey, cIdx: Int) {
        val now = System.currentTimeMillis()
        val ev = NativePulseEvent(key.gridX, key.gridY, now, cIdx)
        lastPulse = ev
        trail = (trail + ev).takeLast(14)
        val cfg = currentConfig
        if (cfg.fxKeySparks && cfg.sparkCount > 0) {
            val newSparks = (0 until cfg.sparkCount).map { sIdx ->
                SparkBurst(
                    id = now + sIdx,
                    nx = key.gridX,
                    ny = key.gridY,
                    angleRad = ((2.0 * PI * sIdx) / cfg.sparkCount).toFloat(),
                    distPx = 36f + (sIdx % 3) * 14f,
                    radius = 3.5f + (sIdx % 2) * 1.5f,
                    colorIndex = (cIdx + sIdx) % colors.size,
                    timeMs = now
                )
            }
            sparks = (sparks.filter { now - it.timeMs < 480L } + newSparks).takeLast(30)
        }
    }

    fun executeCharCommit(charVal: String) {
        val cfg = currentConfig
        onCommitChar(charVal)
        if (currentShift && cfg.languageId !in listOf("zh-cn", "zh-tw")) isShift = false
        syncInputContext()
        if (cfg.doubleSpacePeriod && charVal == " ") {
            // handled in spacebar
        }
    }

    Box(
        modifier = Modifier
            .fillMaxWidth()
            .navigationBarsPadding()
            .padding(
                start = 4.dp,
                end = 4.dp,
                top = if (config.keyboardForm == "floating-deck" || config.keyboardForm == "compact-pill") 8.dp else 4.dp,
                bottom = (4f + config.keyboardBottomOffsetDp.coerceIn(0f, 72f)).dp
            )
    ) {
        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = alignArrangement,
            verticalAlignment = Alignment.CenterVertically
        ) {
            if (config.oneHandedMode == "right") {
                OneHandedSidebar(
                    onExpand = { onUpdateConfig(config.copy(oneHandedMode = "off")) },
                    onFlip = { onUpdateConfig(config.copy(oneHandedMode = "left")) }
                )
            }

            Box(
                modifier = Modifier
                    .fillMaxWidth(deckWidthFraction)
                    .onGloballyPositioned { coords ->
                        deckOriginInRoot = coords.positionInRoot()
                    }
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
                    glidePoints = glidePoints,
                    modifier = Modifier.matchParentSize()
                )

                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 6.dp, vertical = 6.dp),
                    verticalArrangement = Arrangement.spacedBy(config.keyGapDp.dp)
                ) {
                    // MODO LIMPIO / OCULTO: Solo muestra un micro-botón discreto en la esquina
                    if (!config.showTopStrip && !showMediaPanel && !showClipboardPanel) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .padding(horizontal = 2.dp),
                            horizontalArrangement = Arrangement.End,
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            if (glidePreviewWord != null) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color(0xFF0E121C).copy(alpha = 0.78f))
                                        .border(1.dp, colors[0].copy(alpha = 0.6f), RoundedCornerShape(10.dp))
                                        .padding(horizontal = 10.dp, vertical = 3.dp)
                                ) {
                                    Text(glidePreviewWord ?: "", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                }
                                Spacer(modifier = Modifier.weight(1f))
                            }
                            if (cleanQuickMenuOpen) {
                                Row(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0xFF0E121C).copy(alpha = 0.88f))
                                        .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(12.dp))
                                        .padding(horizontal = 6.dp, vertical = 3.dp),
                                    horizontalArrangement = Arrangement.spacedBy(8.dp),
                                    verticalAlignment = Alignment.CenterVertically
                                ) {
                                    Text("☺", color = Color.White, fontSize = 14.sp, modifier = Modifier.clickable {
                                        showMediaPanel = true
                                        cleanQuickMenuOpen = false
                                    })
                                    Text("📋", color = Color.White, fontSize = 13.sp, modifier = Modifier.clickable {
                                        showClipboardPanel = true
                                        cleanQuickMenuOpen = false
                                    })
                                    Text("🎤", color = Color.White, fontSize = 13.sp, modifier = Modifier.clickable {
                                        onVoiceDictation()
                                        cleanQuickMenuOpen = false
                                    })
                                    Text("#", color = Color.White, fontSize = 13.sp, fontWeight = FontWeight.Bold, modifier = Modifier.clickable {
                                        onUpdateConfig(config.copy(showNumberRow = !config.showNumberRow))
                                    })
                                    Text("⚙", color = Color.White, fontSize = 13.sp, modifier = Modifier.clickable {
                                        onOpenSettings()
                                    })
                                    Text("Barra", color = colors[0], fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.clickable {
                                        onUpdateConfig(config.copy(showTopStrip = true))
                                        cleanQuickMenuOpen = false
                                    })
                                }
                                Spacer(modifier = Modifier.width(6.dp))
                            }
                            Box(
                                modifier = Modifier
                                    .size(22.dp)
                                    .clip(RoundedCornerShape(7.dp))
                                    .background(Color.White.copy(alpha = 0.10f))
                                    .clickable { cleanQuickMenuOpen = !cleanQuickMenuOpen },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("⊞", color = Color.White.copy(alpha = 0.72f), fontSize = 11.sp)
                            }
                        }
                    }

                    if (config.showTopStrip || showMediaPanel || showClipboardPanel) {
                        Row(
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(36.dp)
                                .padding(horizontal = 2.dp),
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                        ) {
                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color.White.copy(alpha = 0.09f))
                                    .clickable { onOpenSettings() },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("⚙", color = Color.White.copy(alpha = 0.92f), fontSize = 14.sp)
                            }

                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color.White.copy(alpha = 0.09f))
                                    .clickable {
                                        onHaptic()
                                        onVoiceDictation()
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("🎤", color = Color.White.copy(alpha = 0.95f), fontSize = 13.sp)
                            }

                            Box(
                                modifier = Modifier
                                    .size(30.dp)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (showClipboardPanel) colors[0].copy(alpha = 0.34f) else Color.White.copy(alpha = 0.09f))
                                    .clickable {
                                        onHaptic()
                                        showClipboardPanel = !showClipboardPanel
                                        if (showClipboardPanel) showMediaPanel = false
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("📋", color = Color.White, fontSize = 13.sp)
                            }

                            val displaySuggestions = remember(suggestions, glidePreviewWord) {
                                if (glidePreviewWord != null) {
                                    (listOf(glidePreviewWord!!) + suggestions.filter { it != glidePreviewWord }).take(6)
                                } else suggestions.take(6)
                            }

                            if (config.showSuggestions && displaySuggestions.isNotEmpty() && !showMediaPanel && !showClipboardPanel) {
                                Row(
                                    modifier = Modifier
                                        .weight(1f)
                                        .horizontalScroll(rememberScrollState()),
                                    horizontalArrangement = Arrangement.spacedBy(5.dp)
                                ) {
                                    displaySuggestions.forEachIndexed { idx, word ->
                                        Box(
                                            modifier = Modifier
                                                .height(28.dp)
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(
                                                    if (glidePreviewWord != null && idx == 0) colors[0].copy(alpha = 0.32f)
                                                    else Color.White.copy(alpha = 0.09f)
                                                )
                                                .clickable {
                                                    onCommitSuggestion(word)
                                                    syncInputContext()
                                                }
                                                .padding(horizontal = 10.dp),
                                            contentAlignment = Alignment.Center
                                        ) {
                                            Text(
                                                text = word,
                                                color = Color.White.copy(alpha = 0.95f),
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.Medium,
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
                                    .size(28.dp)
                                    .clip(RoundedCornerShape(9.dp))
                                    .background(if (config.showNumberRow) colors[0].copy(alpha = 0.28f) else Color.White.copy(alpha = 0.08f))
                                    .clickable {
                                        onHaptic()
                                        onUpdateConfig(config.copy(showNumberRow = !config.showNumberRow))
                                    },
                                contentAlignment = Alignment.Center
                            ) {
                                Text("#", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                            }

                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(if (showMediaPanel) colors[1].copy(alpha = 0.34f) else Color.White.copy(alpha = 0.09f))
                                    .clickable {
                                        onHaptic()
                                        showMediaPanel = !showMediaPanel
                                        if (showMediaPanel) showClipboardPanel = false
                                    }
                                    .padding(horizontal = 9.dp, vertical = 5.dp),
                                contentAlignment = Alignment.Center
                            ) {
                                Text(
                                    text = if (showMediaPanel || showClipboardPanel) "ABC" else "☺",
                                    color = Color.White,
                                    fontSize = 12.sp,
                                    fontWeight = FontWeight.SemiBold
                                )
                            }
                        }
                    }

                    // Selector emergente de los 7 idiomas + dialectos coreanos (al dejar presionado 🌐)
                    if (showLangMenu) {
                        Popup(
                            alignment = Alignment.TopCenter,
                            offset = IntOffset(0, if (config.languageId == "ko") -175 else -135),
                            onDismissRequest = { showLangMenu = false }
                        ) {
                            Column(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(14.dp))
                                    .background(Color(0xFF0E121C).copy(alpha = 0.96f))
                                    .border(1.5.dp, colors[0], RoundedCornerShape(14.dp))
                                    .padding(horizontal = 8.dp, vertical = 6.dp),
                                verticalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Row(
                                    modifier = Modifier.horizontalScroll(rememberScrollState()),
                                    horizontalArrangement = Arrangement.spacedBy(6.dp)
                                ) {
                                    VitroKeyLanguages.all.forEach { lang ->
                                        val selected = lang.id == config.languageId
                                        Box(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(10.dp))
                                                .background(if (selected) colors[0] else Color.White.copy(alpha = 0.08f))
                                                .clickable {
                                                    onHaptic()
                                                    onUpdateConfig(config.copy(languageId = lang.id))
                                                    if (lang.id != "ko") showLangMenu = false
                                                    syncInputContext()
                                                }
                                                .padding(horizontal = 10.dp, vertical = 6.dp)
                                        ) {
                                            Text(
                                                text = lang.name,
                                                color = if (selected) Color(0xFF09090B) else Color.White,
                                                fontSize = 12.sp,
                                                fontWeight = FontWeight.SemiBold
                                            )
                                        }
                                    }
                                }
                                if (config.languageId == "ko") {
                                    Row(
                                        modifier = Modifier.horizontalScroll(rememberScrollState()),
                                        horizontalArrangement = Arrangement.spacedBy(6.dp)
                                    ) {
                                        VitroKeyLanguages.koDialects.forEach { (dId, dLabel) ->
                                            val dSel = dId == config.koDialect
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(if (dSel) colors[1] else Color.White.copy(alpha = 0.08f))
                                                    .clickable {
                                                        onHaptic()
                                                        onUpdateConfig(config.copy(koDialect = dId))
                                                        showLangMenu = false
                                                        syncInputContext()
                                                    }
                                                    .padding(horizontal = 9.dp, vertical = 4.dp)
                                            ) {
                                                Text(
                                                    text = dLabel,
                                                    color = if (dSel) Color(0xFF09090B) else Color.White.copy(alpha = 0.9f),
                                                    fontSize = 11.sp,
                                                    fontWeight = FontWeight.SemiBold
                                                )
                                            }
                                        }
                                    }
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
                                                    syncInputContext()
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

                    if (showClipboardPanel) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFF0A0D16).copy(alpha = 0.72f))
                                .padding(10.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.SpaceBetween,
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Text("Portapapeles local (fija textos frecuentes)", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                                Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(colors[0])
                                            .clickable {
                                                val txt = getTextBefore().trim()
                                                if (txt.isNotEmpty()) {
                                                    clipItems = listOf(txt) + clipItems.filter { it != txt }
                                                    VitroKeySettingsStore.saveClipboardState(context, clipItems, pinnedClips)
                                                }
                                            }
                                            .padding(horizontal = 8.dp, vertical = 4.dp)
                                    ) {
                                        Text("+ Guardar", color = Color(0xFF09090B), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                    }
                                    Box(
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color.White.copy(alpha = 0.12f))
                                            .clickable { showClipboardPanel = false }
                                            .padding(horizontal = 8.dp, vertical = 4.dp)
                                    ) {
                                        Text("Teclas", color = Color.White, fontSize = 11.sp)
                                    }
                                }
                            }

                            val orderedClips = remember(clipItems, pinnedClips) {
                                pinnedClips.toList() + clipItems.filter { it !in pinnedClips }
                            }
                            orderedClips.take(6).forEach { item ->
                                val isPinned = item in pinnedClips
                                Row(
                                    modifier = Modifier
                                        .fillMaxWidth()
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(if (isPinned) colors[0].copy(alpha = 0.16f) else Color.White.copy(alpha = 0.08f))
                                        .border(1.dp, if (isPinned) colors[0].copy(alpha = 0.5f) else Color.White.copy(alpha = 0.12f), RoundedCornerShape(10.dp))
                                        .padding(horizontal = 10.dp, vertical = 8.dp),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.spacedBy(8.dp)
                                ) {
                                    Text(
                                        text = item,
                                        color = Color.White,
                                        fontSize = 12.sp,
                                        maxLines = 1,
                                        modifier = Modifier
                                            .weight(1f)
                                            .clickable {
                                                onHaptic()
                                                onCommitChar(item)
                                                showClipboardPanel = false
                                            }
                                    )
                                    Text(
                                        text = if (isPinned) "📌" else "📍",
                                        fontSize = 13.sp,
                                        modifier = Modifier.clickable {
                                            pinnedClips = if (isPinned) pinnedClips - item else pinnedClips + item
                                            VitroKeySettingsStore.saveClipboardState(context, clipItems, pinnedClips)
                                        }
                                    )
                                    Text(
                                        text = "✕",
                                        color = Color(0xFFFCA5A5),
                                        fontSize = 13.sp,
                                        modifier = Modifier.clickable {
                                            pinnedClips = pinnedClips - item
                                            clipItems = clipItems.filter { it != item }
                                            VitroKeySettingsStore.saveClipboardState(context, clipItems, pinnedClips)
                                        }
                                    )
                                }
                            }
                        }
                    } else if (showMediaPanel) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xFF0A0D16).copy(alpha = 0.62f))
                                .padding(8.dp),
                            verticalArrangement = Arrangement.spacedBy(8.dp)
                        ) {
                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                listOf("Emojis", "Dibujos", "Pintar", "Fotos").forEachIndexed { idx, title ->
                                    val selected = mediaTab == idx
                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .clip(RoundedCornerShape(10.dp))
                                            .background(if (selected) colors[0] else Color.White.copy(alpha = 0.08f))
                                            .clickable {
                                                onHaptic()
                                                mediaTab = idx
                                            }
                                            .padding(vertical = 7.dp),
                                        contentAlignment = Alignment.Center
                                    ) {
                                        Text(
                                            text = title,
                                            color = if (selected) Color(0xFF09090B) else Color.White,
                                            fontSize = 11.sp,
                                            fontWeight = FontWeight.Bold
                                        )
                                    }
                                }
                            }

                            when (mediaTab) {
                                0 -> {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.spacedBy(5.dp)
                                    ) {
                                        VitroKeyLanguages.emojiCategories.forEachIndexed { cIdx, cat ->
                                            val sel = emojiCatIdx == cIdx
                                            Box(
                                                modifier = Modifier
                                                    .weight(1f)
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(if (sel) Color.White.copy(alpha = 0.18f) else Color.Transparent)
                                                    .clickable { emojiCatIdx = cIdx }
                                                    .padding(vertical = 4.dp),
                                                contentAlignment = Alignment.Center
                                            ) {
                                                Text(cat.label, color = Color.White, fontSize = 11.sp)
                                            }
                                        }
                                    }
                                    val emojis = VitroKeyLanguages.emojiCategories[emojiCatIdx].emojis
                                    emojis.chunked(6).forEach { rowEmojis ->
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.spacedBy(5.dp)
                                        ) {
                                            rowEmojis.forEach { em ->
                                                Box(
                                                    modifier = Modifier
                                                        .weight(1f)
                                                        .height(42.dp)
                                                        .clip(RoundedCornerShape(10.dp))
                                                        .background(Color.White.copy(alpha = 0.07f))
                                                        .clickable {
                                                            onHaptic()
                                                            onCommitChar(em)
                                                        },
                                                    contentAlignment = Alignment.Center
                                                ) {
                                                    Text(em, fontSize = 21.sp)
                                                }
                                            }
                                        }
                                    }
                                }
                                1 -> {
                                    VitroKeyLanguages.kaomojiDrawings.chunked(2).forEach { pair ->
                                        Row(
                                            modifier = Modifier.fillMaxWidth(),
                                            horizontalArrangement = Arrangement.spacedBy(6.dp)
                                        ) {
                                            pair.forEach { kao ->
                                                Box(
                                                    modifier = Modifier
                                                        .weight(1f)
                                                        .height(38.dp)
                                                        .clip(RoundedCornerShape(10.dp))
                                                        .background(Color.White.copy(alpha = 0.08f))
                                                        .clickable {
                                                            onHaptic()
                                                            onCommitChar(kao)
                                                        },
                                                    contentAlignment = Alignment.Center
                                                ) {
                                                    Text(kao, color = Color.White, fontSize = 12.sp, maxLines = 1)
                                                }
                                            }
                                        }
                                    }
                                }
                                2 -> {
                                    Row(
                                        modifier = Modifier.fillMaxWidth(),
                                        horizontalArrangement = Arrangement.SpaceBetween,
                                        verticalAlignment = Alignment.CenterVertically
                                    ) {
                                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            colors.forEachIndexed { idx, col ->
                                                Box(
                                                    modifier = Modifier
                                                        .size(22.dp)
                                                        .clip(RoundedCornerShape(11.dp))
                                                        .background(col)
                                                        .border(
                                                            width = if (activeBrushIdx == idx) 2.dp else 0.dp,
                                                            color = Color.White,
                                                            shape = RoundedCornerShape(11.dp)
                                                        )
                                                        .clickable { activeBrushIdx = idx }
                                                )
                                            }
                                        }
                                        Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(Color.White.copy(alpha = 0.1f))
                                                    .clickable { drawStrokes.clear() }
                                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                                            ) {
                                                Text("Limpiar", color = Color.White, fontSize = 11.sp)
                                            }
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(8.dp))
                                                    .background(colors[0])
                                                    .clickable {
                                                        onHaptic()
                                                        onExportDrawing(drawStrokes.toList(), canvasWidthPx, canvasHeightPx)
                                                    }
                                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                                            ) {
                                                Text("Exportar PNG", color = Color(0xFF09090B), fontSize = 11.sp, fontWeight = FontWeight.Bold)
                                            }
                                        }
                                    }
                                    Canvas(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(132.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Color(0xFF070910))
                                            .border(1.dp, Color.White.copy(alpha = 0.14f), RoundedCornerShape(12.dp))
                                            .pointerInput(activeBrushIdx, colors) {
                                                detectDragGestures(
                                                    onDragStart = { start ->
                                                        canvasWidthPx = size.width.toFloat()
                                                        canvasHeightPx = size.height.toFloat()
                                                        activeStrokePoints = listOf(start)
                                                    },
                                                    onDrag = { change, _ ->
                                                        change.consume()
                                                        activeStrokePoints = activeStrokePoints + change.position
                                                    },
                                                    onDragEnd = {
                                                        if (activeStrokePoints.size >= 2) {
                                                            drawStrokes.add(DrawStroke(colors[activeBrushIdx % colors.size], activeStrokePoints))
                                                        }
                                                        activeStrokePoints = emptyList()
                                                    },
                                                    onDragCancel = {
                                                        activeStrokePoints = emptyList()
                                                    }
                                                )
                                            }
                                    ) {
                                        canvasWidthPx = size.width
                                        canvasHeightPx = size.height
                                        fun drawPolyline(pts: List<Offset>, col: Color) {
                                            if (pts.size < 2) return
                                            val path = androidx.compose.ui.graphics.Path().apply {
                                                moveTo(pts.first().x, pts.first().y)
                                                pts.drop(1).forEach { lineTo(it.x, it.y) }
                                            }
                                            drawPath(
                                                path = path,
                                                color = col,
                                                style = Stroke(width = 6f, cap = StrokeCap.Round, join = StrokeJoin.Round)
                                            )
                                        }
                                        drawStrokes.forEach { drawPolyline(it.points, it.color) }
                                        drawPolyline(activeStrokePoints, colors[activeBrushIdx % colors.size])
                                    }
                                }
                                else -> {
                                    Column(
                                        modifier = Modifier
                                            .fillMaxWidth()
                                            .height(155.dp),
                                        horizontalAlignment = Alignment.CenterHorizontally,
                                        verticalArrangement = Arrangement.Center
                                    ) {
                                        Box(
                                            modifier = Modifier
                                                .clip(RoundedCornerShape(14.dp))
                                                .background(colors[0])
                                                .clickable {
                                                    onHaptic()
                                                    onPickPhoto()
                                                }
                                                .padding(horizontal = 18.dp, vertical = 12.dp)
                                        ) {
                                            Text(
                                                text = "Elegir y enviar foto de tu galería",
                                                color = Color(0xFF09090B),
                                                fontSize = 13.sp,
                                                fontWeight = FontWeight.Bold
                                            )
                                        }
                                        Spacer(modifier = Modifier.height(8.dp))
                                        Text(
                                            text = "100% local sin internet · Comparte directo a WhatsApp o mensajes",
                                            color = Color.White.copy(alpha = 0.7f),
                                            fontSize = 11.sp
                                        )
                                    }
                                }
                            }

                            Row(
                                modifier = Modifier.fillMaxWidth(),
                                horizontalArrangement = Arrangement.spacedBy(6.dp)
                            ) {
                                Box(
                                    modifier = Modifier
                                        .weight(1.3f)
                                        .height(38.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color.White.copy(alpha = 0.1f))
                                        .clickable { showMediaPanel = false },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("ABC", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                                }
                                Box(
                                    modifier = Modifier
                                        .weight(2.4f)
                                        .height(38.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color.White.copy(alpha = 0.08f))
                                        .clickable {
                                            onHaptic()
                                            onCommitChar(" ")
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("Espacio", color = Color.White.copy(alpha = 0.85f), fontSize = 12.sp)
                                }
                                Box(
                                    modifier = Modifier
                                        .weight(1.3f)
                                        .height(38.dp)
                                        .clip(RoundedCornerShape(10.dp))
                                        .background(Color.White.copy(alpha = 0.1f))
                                        .pointerInput(Unit) {
                                            awaitEachGesture {
                                                awaitFirstDown(requireUnconsumed = false)
                                                onBackspace(1)
                                                syncInputContext()
                                                var job: Job? = scope.launch {
                                                    delay(340)
                                                    var step = 0
                                                    while (isActive) {
                                                        step++
                                                        onBackspace(if (step > 16) 2 else 1)
                                                        syncInputContext()
                                                        delay(52)
                                                    }
                                                }
                                                waitForUpOrCancellation()
                                                job?.cancel()
                                                job = null
                                            }
                                        },
                                    contentAlignment = Alignment.Center
                                ) {
                                    Text("⌫", color = Color.White, fontSize = 16.sp)
                                }
                            }
                        }
                    } else {
                        // FILAS NATIVAS DE TECLAS TRANSPARENTES + GESTOS COMPLETOS GBOARD
                        val isSplit = config.keyboardForm == "split"
                        val isArc = config.keyboardForm == "arc"

                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .onGloballyPositioned { coords ->
                                    gridOriginInRoot = coords.positionInRoot()
                                }
                                .pointerInput(rows, config.languageId, config.glideTyping, config.swipeDeleteWords) {
                                    awaitEachGesture {
                                        val down = awaitFirstDown(requireUnconsumed = false)
                                        val startRoot = gridOriginInRoot + down.position
                                        val startEntry = keyBounds.values.firstOrNull { it.first.contains(startRoot) }?.second
                                            ?: return@awaitEachGesture

                                        activeKeyId = startEntry.id
                                        val cfg = currentConfig
                                        if (cfg.showKeyPopup && startEntry.kind == KeyKind.CHAR) {
                                            pressedLabel = startEntry.label
                                        }
                                        onHaptic()
                                        emitKeyTapFx(startEntry, 0)

                                        var longPressJob: Job? = null
                                        var repeatJob: Job? = null
                                        var longPressedFired = false
                                        var glideMoved = false
                                        val glideChars = mutableListOf<String>()
                                        var lastGlideId = startEntry.id

                                        var quickMod: KeyKind? = null
                                        if (startEntry.kind == KeyKind.SHIFT) {
                                            if (cfg.languageId == "ja" && !currentSymbol) {
                                                onTransformJapaneseDakuten()
                                                syncInputContext()
                                            } else {
                                                isShift = !currentShift
                                                quickMod = KeyKind.SHIFT
                                            }
                                        } else if (startEntry.kind == KeyKind.MODE) {
                                            isSymbolMode = !currentSymbol
                                            quickMod = KeyKind.MODE
                                        }

                                        if (startEntry.kind == KeyKind.BACKSPACE) {
                                            onBackspace(1)
                                            syncInputContext()
                                            repeatJob = scope.launch {
                                                delay(340)
                                                var ticks = 0
                                                while (isActive) {
                                                    ticks++
                                                    onBackspace(if (ticks > 16) 2 else 1)
                                                    syncInputContext()
                                                    delay(52)
                                                }
                                            }
                                        } else if (startEntry.kind == KeyKind.GLOBE) {
                                            longPressJob = scope.launch {
                                                delay(360)
                                                longPressedFired = true
                                                showLangMenu = true
                                            }
                                        } else if (startEntry.kind == KeyKind.CHAR) {
                                            if (cfg.glideTyping && !currentSymbol && startEntry.id != "DOT") {
                                                glideChars.add(startEntry.value)
                                                val deckLocal = (gridOriginInRoot - deckOriginInRoot) + down.position
                                                glidePoints = listOf(GlidePathPoint(deckLocal.x, deckLocal.y, System.currentTimeMillis()))
                                            }
                                            val opts = VitroKeyLanguages.accentOptions(startEntry.label)
                                            val hintNum = if (!currentSymbol && !cfg.showNumberRow && startEntry.id != "DOT") startEntry.hint else ""
                                            if (opts.isNotEmpty() || hintNum.isNotEmpty()) {
                                                longPressJob = scope.launch {
                                                    delay(350)
                                                    longPressedFired = true
                                                    pressedLabel = null
                                                    glidePoints = emptyList()
                                                    if (opts.isNotEmpty()) {
                                                        accentKey = startEntry
                                                    } else if (hintNum.isNotEmpty()) {
                                                        onHaptic()
                                                        onCommitChar(hintNum)
                                                        syncInputContext()
                                                    }
                                                }
                                            }
                                        }

                                        var lastPos = down.position
                                        var wordSwipeStepX = down.position.x
                                        var wordSwipeMode = false
                                        var spaceAccDx = 0f
                                        var spaceMoved = false

                                        while (true) {
                                            val ev = awaitPointerEvent()
                                            val change = ev.changes.firstOrNull { it.id == down.id } ?: break
                                            if (!change.pressed) {
                                                change.consume()
                                                break
                                            }
                                            val dx = change.position.x - lastPos.x
                                            lastPos = change.position

                                            if (startEntry.kind == KeyKind.BACKSPACE && cfg.swipeDeleteWords) {
                                                val totalLeft = change.position.x - down.position.x
                                                if (totalLeft <= -48f) {
                                                    if (!wordSwipeMode) {
                                                        wordSwipeMode = true
                                                        repeatJob?.cancel()
                                                        onDeleteWord()
                                                        syncInputContext()
                                                        wordSwipeStepX = change.position.x
                                                    } else if (change.position.x - wordSwipeStepX <= -54f) {
                                                        onDeleteWord()
                                                        syncInputContext()
                                                        wordSwipeStepX = change.position.x
                                                    }
                                                }
                                            } else if (startEntry.kind == KeyKind.SPACE) {
                                                spaceAccDx += dx
                                                if (abs(spaceAccDx) >= 24f) {
                                                    onMoveCursor(if (spaceAccDx > 0f) 1 else -1)
                                                    spaceAccDx = 0f
                                                    spaceMoved = true
                                                }
                                            } else if (startEntry.kind == KeyKind.CHAR && cfg.glideTyping && !currentSymbol && startEntry.id != "DOT") {
                                                val dist = hypot(change.position.x - down.position.x, change.position.y - down.position.y)
                                                if (!glideMoved && dist > 26f && !longPressedFired) {
                                                    glideMoved = true
                                                    longPressJob?.cancel()
                                                    pressedLabel = null
                                                }
                                                if (glideMoved) {
                                                    val deckLocal = (gridOriginInRoot - deckOriginInRoot) + change.position
                                                    glidePoints = (glidePoints + GlidePathPoint(deckLocal.x, deckLocal.y, System.currentTimeMillis())).takeLast(48)
                                                    val currRoot = gridOriginInRoot + change.position
                                                    val hit = keyBounds.values.firstOrNull { it.first.contains(currRoot) }?.second
                                                    if (hit != null && hit.id != lastGlideId && hit.kind == KeyKind.CHAR && hit.id != "DOT") {
                                                        lastGlideId = hit.id
                                                        glideChars.add(hit.value)
                                                        activeKeyId = hit.id
                                                        glidePreviewWord = VitroKeyLanguages.matchGlideWord(cfg.languageId, glideChars)
                                                    }
                                                }
                                            }
                                            change.consume()
                                        }

                                        longPressJob?.cancel()
                                        repeatJob?.cancel()
                                        activeKeyId = null
                                        pressedLabel = null

                                        val upRoot = gridOriginInRoot + lastPos
                                        val releaseEntry = keyBounds.values.firstOrNull { it.first.contains(upRoot) }?.second

                                        if (quickMod != null && releaseEntry != null && releaseEntry.kind == KeyKind.CHAR) {
                                            executeCharCommit(releaseEntry.value)
                                            if (quickMod == KeyKind.SHIFT) isShift = false
                                            if (quickMod == KeyKind.MODE) isSymbolMode = false
                                        } else if (glideMoved && glideChars.size >= 2) {
                                            val predicted = glidePreviewWord ?: VitroKeyLanguages.matchGlideWord(cfg.languageId, glideChars)
                                            if (predicted.isNotEmpty()) {
                                                val suffix = if (cfg.languageId in listOf("ko", "ja", "zh-cn", "zh-tw")) "" else " "
                                                val formatted = if (currentShift && cfg.languageId in listOf("es", "en")) {
                                                    predicted.replaceFirstChar { it.uppercase() }
                                                } else predicted
                                                onCommitGlideWord(formatted + suffix)
                                                if (currentShift) isShift = false
                                                syncInputContext()
                                            }
                                            glidePreviewWord = null
                                            scope.launch {
                                                delay(220)
                                                glidePoints = emptyList()
                                            }
                                        } else {
                                            glidePoints = emptyList()
                                            glidePreviewWord = null
                                            if (!longPressedFired && !wordSwipeMode) {
                                                when (startEntry.kind) {
                                                    KeyKind.EMOJI -> showMediaPanel = true
                                                    KeyKind.GLOBE -> {
                                                        val nextLang = VitroKeyLanguages.nextLanguage(cfg.languageId)
                                                        onUpdateConfig(cfg.copy(languageId = nextLang))
                                                        val langName = VitroKeyLanguages.all.find { it.id == nextLang }?.name ?: nextLang
                                                        Toast.makeText(context, langName, Toast.LENGTH_SHORT).show()
                                                        syncInputContext()
                                                    }
                                                    KeyKind.ENTER -> {
                                                        onEnterAction()
                                                        currentToken = ""
                                                        prevWord = ""
                                                        if (cfg.autoCapitalize && cfg.languageId in listOf("es", "en")) isShift = true
                                                    }
                                                    KeyKind.SPACE -> {
                                                        if (!spaceMoved) {
                                                            val now = System.currentTimeMillis()
                                                            val didPeriod = cfg.doubleSpacePeriod && (now - lastSpaceTimeMs < 350L) && onDoubleSpacePeriod()
                                                            lastSpaceTimeMs = if (didPeriod) 0L else now
                                                            if (!didPeriod) onCommitChar(" ")
                                                            else if (cfg.autoCapitalize && cfg.languageId in listOf("es", "en")) isShift = true
                                                        }
                                                        syncInputContext()
                                                    }
                                                    KeyKind.CHAR -> {
                                                        executeCharCommit(startEntry.value)
                                                    }
                                                    else -> {}
                                                }
                                            }
                                        }
                                    }
                                },
                            verticalArrangement = Arrangement.spacedBy(config.keyGapDp.dp)
                        ) {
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
                                        val colorA = colors[(idx + shiftIdx) % colors.size]
                                        val colorB = colors[(idx + shiftIdx + 1) % colors.size]
                                        val colorC = colors[(idx + shiftIdx + 2) % colors.size]
                                        val rimBrush = Brush.linearGradient(listOf(colorA, colorB, colorC))
                                        val arcOffset = if (isArc) (abs(key.gridX - 0.5f) * 14f).dp else 0.dp
                                        val modeBoost = when (config.lightBlendMode) {
                                            "intense-neon" -> 1.25f
                                            "soft-pastel" -> 0.72f
                                            else -> 1f
                                        }
                                        val fillAlpha = if (isPasswordSecure) 0.08f else (config.keyOpacityAlpha * modeBoost).coerceIn(0.02f, 0.72f)
                                        val openLineMode = config.keyShape == "l-line" || config.keyShape == "neon-line" || config.keyShape == "laser-edge"
                                        val borderThick = if (config.keyShape == "neon-ring" || config.keyShape == "pixel-neon") (config.borderWidthDp * 1.5f) else config.borderWidthDp

                                        val keyBgBrush = when {
                                            isEnter -> rimBrush
                                            config.keyShape == "wireframe" -> Brush.verticalGradient(listOf(Color.Transparent, Color.Transparent))
                                            config.keyShape == "pure-lumen" -> Brush.verticalGradient(
                                                listOf(
                                                    Color.White.copy(alpha = (fillAlpha * 0.72f + 0.08f).coerceAtMost(0.45f)),
                                                    colorA.copy(alpha = (fillAlpha * 0.25f).coerceAtMost(0.22f)),
                                                    Color.White.copy(alpha = (fillAlpha * 0.52f).coerceAtMost(0.32f))
                                                )
                                            )
                                            config.keyShape == "arcane-rune" -> Brush.radialGradient(
                                                listOf(colorA.copy(alpha = (fillAlpha + 0.14f).coerceAtMost(0.72f)), colorC.copy(alpha = fillAlpha * 0.6f), Color.Transparent)
                                            )
                                            config.keyShape == "nature-dew" -> Brush.verticalGradient(
                                                listOf(colorA.copy(alpha = (fillAlpha + 0.10f).coerceAtMost(0.65f)), colorB.copy(alpha = fillAlpha * 0.58f), Color.White.copy(alpha = fillAlpha * 0.45f))
                                            )
                                            config.keyShape == "cosmos-nebula" -> Brush.radialGradient(
                                                listOf(colorB.copy(alpha = (fillAlpha + 0.16f).coerceAtMost(0.72f)), colorA.copy(alpha = fillAlpha * 0.62f), colorC.copy(alpha = fillAlpha * 0.35f))
                                            )
                                            config.keyShape == "plasma-core" || config.gradientDirection == "radial" -> Brush.radialGradient(
                                                listOf(colorA.copy(alpha = (fillAlpha + 0.16f).coerceAtMost(0.75f)), colorB.copy(alpha = fillAlpha * 0.4f))
                                            )
                                            config.keyShape == "aurora-veil" -> Brush.horizontalGradient(
                                                listOf(colorA.copy(alpha = fillAlpha * 0.85f), colorC.copy(alpha = fillAlpha * 0.7f), colorB.copy(alpha = fillAlpha * 0.85f))
                                            )
                                            config.keyShape == "liquid-chrome" -> Brush.verticalGradient(
                                                listOf(Color.White.copy(alpha = (fillAlpha + 0.24f).coerceAtMost(0.6f)), colorA.copy(alpha = fillAlpha * 0.75f), colorB.copy(alpha = fillAlpha))
                                            )
                                            config.keyShape == "frosted-ice" -> Brush.verticalGradient(
                                                listOf(Color.White.copy(alpha = (fillAlpha + 0.14f).coerceAtMost(0.55f)), colorA.copy(alpha = fillAlpha * 0.5f))
                                            )
                                            config.gradientDirection == "horizontal" -> Brush.horizontalGradient(
                                                listOf(colorA.copy(alpha = fillAlpha), colorB.copy(alpha = fillAlpha * 0.9f))
                                            )
                                            else -> Brush.verticalGradient(
                                                listOf(
                                                    colorA.copy(alpha = (fillAlpha + if (isPressed) 0.22f else 0.06f).coerceAtMost(0.75f)),
                                                    Color.White.copy(alpha = (fillAlpha * 0.55f).coerceAtMost(0.32f)),
                                                    colorB.copy(alpha = (fillAlpha * 0.9f).coerceAtMost(0.68f))
                                                )
                                            )
                                        }

                                        Box(
                                            contentAlignment = Alignment.Center,
                                            modifier = Modifier
                                                .weight(key.weight)
                                                .offset(y = arcOffset)
                                                .height(effectiveHeightDp.dp)
                                                .onGloballyPositioned { coords ->
                                                    keyBounds[key.id] = coords.boundsInRoot() to key
                                                }
                                                .graphicsLayer {
                                                    val s = if (isPressed && config.fxTapPop) config.pressScale else 1f
                                                    scaleX = s
                                                    scaleY = s
                                                }
                                                .let { mod ->
                                                    if (config.floatingMode && config.fxGlowHalos) {
                                                        mod.shadow(
                                                            elevation = if (isPressed) 12.dp else (config.glowRadiusDp * 0.35f).dp,
                                                            shape = keyShape,
                                                            ambientColor = colorA,
                                                            spotColor = colorB
                                                        )
                                                    } else mod
                                                }
                                                .clip(keyShape)
                                                .background(brush = keyBgBrush)
                                                .let { mod ->
                                                    if (!isEnter && !openLineMode) {
                                                        mod.border(borderThick.dp, rimBrush, keyShape)
                                                    } else mod
                                                }
                                        ) {
                                            if (!isEnter && (openLineMode || config.keyShape in listOf("holo-grid", "arcane-rune", "cosmos-nebula", "pure-lumen") || (config.fxSpecularGloss && config.specularHighlight > 0.05f))) {
                                                Canvas(modifier = Modifier.matchParentSize()) {
                                                    val bw = config.borderWidthDp.dp.toPx().coerceAtLeast(2f)
                                                    when (config.keyShape) {
                                                        "l-line" -> {
                                                            val armW = size.width * 0.42f
                                                            val armH = size.height * 0.42f
                                                            drawLine(colorA, Offset(0f, 0f), Offset(armW, 0f), strokeWidth = bw)
                                                            drawLine(colorA, Offset(0f, 0f), Offset(0f, armH), strokeWidth = bw)
                                                            drawLine(colorB, Offset(size.width, size.height), Offset(size.width - armW, size.height), strokeWidth = bw)
                                                            drawLine(colorB, Offset(size.width, size.height), Offset(size.width, size.height - armH), strokeWidth = bw)
                                                        }
                                                        "neon-line" -> {
                                                            drawLine(colorA, Offset(4f, 1f), Offset(size.width - 4f, 1f), strokeWidth = bw)
                                                            drawLine(colorB, Offset(4f, size.height - 1f), Offset(size.width - 4f, size.height - 1f), strokeWidth = bw)
                                                        }
                                                        "laser-edge" -> {
                                                            drawLine(colorA, Offset(0f, size.height - 2f), Offset(size.width, size.height - 2f), strokeWidth = bw * 1.4f)
                                                            drawLine(colorB, Offset(size.width * 0.25f, 1f), Offset(size.width * 0.75f, 1f), strokeWidth = bw)
                                                        }
                                                        "holo-grid" -> {
                                                            drawLine(Color.White.copy(alpha = 0.14f), Offset(0f, size.height * 0.5f), Offset(size.width, size.height * 0.5f), strokeWidth = 1f)
                                                            drawLine(Color.White.copy(alpha = 0.14f), Offset(size.width * 0.5f, 0f), Offset(size.width * 0.5f, size.height), strokeWidth = 1f)
                                                        }
                                                        "arcane-rune" -> {
                                                            drawCircle(color = colorA.copy(alpha = 0.32f), radius = minOf(size.width, size.height) * 0.34f, style = Stroke(width = 1.2f))
                                                            drawCircle(color = Color.White.copy(alpha = 0.55f), radius = 1.6f, center = Offset(size.width * 0.8f, size.height * 0.22f))
                                                        }
                                                        "cosmos-nebula" -> {
                                                            drawCircle(color = Color.White.copy(alpha = 0.62f), radius = 1.6f, center = Offset(size.width * 0.2f, size.height * 0.24f))
                                                            drawCircle(color = colorB.copy(alpha = 0.6f), radius = 1.8f, center = Offset(size.width * 0.82f, size.height * 0.74f))
                                                        }
                                                        "pure-lumen" -> {
                                                            drawLine(
                                                                brush = Brush.horizontalGradient(listOf(Color.Transparent, Color.White.copy(alpha = 0.75f), Color.Transparent)),
                                                                start = Offset(4f, 2f),
                                                                end = Offset(size.width - 4f, 2f),
                                                                strokeWidth = 2f
                                                            )
                                                        }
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

                                            if (key.hint.isNotEmpty() && !isSymbolMode && config.showNumberHints && (!config.showNumberRow || key.id == "DOT")) {
                                                Text(
                                                    text = key.hint,
                                                    color = Color.White.copy(alpha = 0.52f),
                                                    fontSize = 8.sp,
                                                    modifier = Modifier
                                                        .align(Alignment.TopEnd)
                                                        .padding(top = 2.dp, end = 4.dp)
                                                )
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

            if (config.oneHandedMode == "left") {
                OneHandedSidebar(
                    onExpand = { onUpdateConfig(config.copy(oneHandedMode = "off")) },
                    onFlip = { onUpdateConfig(config.copy(oneHandedMode = "right")) }
                )
            }
        }
    }
}

@Composable
private fun OneHandedSidebar(
    onExpand: () -> Unit,
    onFlip: () -> Unit
) {
    Column(
        modifier = Modifier.padding(horizontal = 4.dp),
        verticalArrangement = Arrangement.spacedBy(8.dp),
        horizontalAlignment = Alignment.CenterHorizontally
    ) {
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(Color(0xFF141822).copy(alpha = 0.8f))
                .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(10.dp))
                .clickable { onExpand() },
            contentAlignment = Alignment.Center
        ) {
            Text("⤢", color = Color.White, fontSize = 16.sp)
        }
        Box(
            modifier = Modifier
                .size(36.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(Color(0xFF141822).copy(alpha = 0.8f))
                .border(1.dp, Color.White.copy(alpha = 0.16f), RoundedCornerShape(10.dp))
                .clickable { onFlip() },
            contentAlignment = Alignment.Center
        ) {
            Text("⇄", color = Color.White, fontSize = 15.sp)
        }
    }
}
