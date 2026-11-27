package com.vitrokey.keyboard.offline

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.Stroke
import kotlinx.coroutines.isActive
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.sin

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
    var frameNowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }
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
}
