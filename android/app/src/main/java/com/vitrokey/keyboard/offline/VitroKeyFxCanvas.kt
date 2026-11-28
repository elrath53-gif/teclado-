package com.vitrokey.keyboard.offline

import androidx.compose.foundation.Canvas
import androidx.compose.runtime.*
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.Stroke
import kotlinx.coroutines.isActive
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.max
import kotlin.math.min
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

data class GlidePathPoint(
    val x: Float,
    val y: Float,
    val timeMs: Long
)

@Composable
fun VitroKeyFxCanvas(
    config: VitroKeyLiveConfig,
    colors: List<Color>,
    lastPulse: NativePulseEvent?,
    trail: List<NativePulseEvent>,
    sparks: List<SparkBurst>,
    glidePoints: List<GlidePathPoint> = emptyList(),
    modifier: Modifier = Modifier
) {
    var frameNowMs by remember { mutableLongStateOf(System.currentTimeMillis()) }
    val hasAmbient = config.fxAmbientLight && config.activeEffects.any { it != "ripple" && it != "trail" }
    val hasRecentTap = remember(lastPulse, sparks, trail, glidePoints) {
        val now = System.currentTimeMillis()
        (lastPulse != null && now - lastPulse.timeMs < 950L) ||
            sparks.isNotEmpty() ||
            trail.isNotEmpty() ||
            glidePoints.isNotEmpty()
    }

    LaunchedEffect(hasAmbient, hasRecentTap) {
        if (!hasAmbient && !hasRecentTap) return@LaunchedEffect
        while (isActive) {
            withFrameNanos {
                frameNowMs = System.currentTimeMillis()
            }
            if (!hasAmbient &&
                lastPulse != null &&
                frameNowMs - lastPulse.timeMs > 950L &&
                sparks.isEmpty() &&
                glidePoints.isEmpty()
            ) {
                break
            }
        }
    }

    Canvas(modifier = modifier) {
        val w = size.width
        val h = size.height
        if (w <= 0f || h <= 0f || colors.isEmpty()) return@Canvas

        val t = (frameNowMs / 1000f) * (0.4f + config.fxSpeed * 0.16f)
        val modeBoost = when (config.lightBlendMode) {
            "intense-neon" -> 1.28f
            "soft-pastel" -> 0.68f
            else -> 1f
        }
        val bright = (config.lightBrightness * modeBoost).coerceIn(0.2f, 1.4f)
        val sat = config.colorIntensity.coerceIn(0.2f, 1.2f)
        val discoShift = if (config.lightBlendMode == "disco-rgb") ((t * 1.8f).toInt() % colors.size) else 0
        val c0 = colors[(0 + discoShift) % colors.size]
        val c1 = colors[(1 + discoShift) % colors.size]
        val c2 = colors[(2 + discoShift) % colors.size]
        val c3 = colors[(3 + discoShift) % colors.size]

        if (config.fxAmbientLight) {
            if ("kaleidoscope" in config.activeEffects) {
                val cx = w * (0.5f + 0.25f * sin(t * 0.9f))
                val cy = h * (0.5f + 0.18f * cos(t * 0.7f))
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(c0.copy(alpha = (0.24f * bright * sat).coerceAtMost(0.85f)), Color.Transparent),
                        center = Offset(cx, cy),
                        radius = max(w, h) * 0.58f
                    ),
                    radius = max(w, h) * 0.58f,
                    center = Offset(cx, cy)
                )
            }
            if ("aurora" in config.activeEffects) {
                val ax = w * (0.35f + 0.3f * cos(t * 0.55f))
                drawCircle(
                    brush = Brush.radialGradient(
                        colors = listOf(c1.copy(alpha = (0.28f * bright * sat).coerceAtMost(0.85f)), Color.Transparent),
                        center = Offset(ax, h * 0.35f),
                        radius = w * 0.52f
                    ),
                    radius = w * 0.52f,
                    center = Offset(ax, h * 0.35f)
                )
            }
            if ("rain" in config.activeEffects) {
                for (col in 0..7) {
                    val rx = w * (col + 0.5f) / 8f
                    val ry = ((t * (0.45f + (col % 3) * 0.15f) + col * 0.19f) % 1.2f) * h - h * 0.1f
                    drawLine(
                        brush = Brush.verticalGradient(listOf(Color.Transparent, colors[col % colors.size].copy(alpha = 0.45f * bright), Color.Transparent)),
                        start = Offset(rx, ry - 26f),
                        end = Offset(rx, ry + 18f),
                        strokeWidth = 3f
                    )
                }
            }
            if ("scanner" in config.activeEffects) {
                val sweepX = ((t * 0.45f) % 1.3f - 0.15f) * w
                drawLine(
                    brush = Brush.linearGradient(listOf(Color.Transparent, c2.copy(alpha = 0.55f * bright), Color.Transparent)),
                    start = Offset(sweepX, 0f),
                    end = Offset(sweepX, h),
                    strokeWidth = 8f
                )
            }
            if ("pulse" in config.activeEffects) {
                val pulseA = (0.08f + 0.18f * (0.5f + 0.5f * sin(t * 2.4f))) * bright
                drawRect(
                    brush = Brush.horizontalGradient(
                        listOf(c0.copy(alpha = pulseA), c2.copy(alpha = pulseA), c3.copy(alpha = pulseA))
                    )
                )
            }
            if ("fireflies" in config.activeEffects) {
                for (i in 0..9) {
                    val fx = w * (0.1f + 0.8f * ((sin(t * 0.6f + i * 1.3f) + 1f) * 0.5f))
                    val fy = h * (0.15f + 0.7f * ((cos(t * 0.5f + i * 1.7f) + 1f) * 0.5f))
                    val a = (0.25f + 0.45f * max(0f, sin(t * 2.2f + i))) * bright
                    drawCircle(
                        color = colors[i % colors.size].copy(alpha = a.coerceAtMost(0.85f)),
                        radius = 4.2f,
                        center = Offset(fx, fy)
                    )
                }
            }
            if ("orbit" in config.activeEffects) {
                val ox = w * (0.5f + 0.36f * cos(t * 1.4f))
                val oy = h * (0.5f + 0.32f * sin(t * 1.4f))
                drawCircle(
                    brush = Brush.radialGradient(listOf(c0.copy(alpha = 0.4f * bright), Color.Transparent), Offset(ox, oy), 90f),
                    radius = 90f,
                    center = Offset(ox, oy)
                )
            }
            if ("cold-fire" in config.activeEffects) {
                for (i in 0..6) {
                    val prog = ((t * 0.5f + i * 0.18f) % 1f)
                    val cx = w * (0.12f + i * 0.13f + 0.03f * sin(t * 2f + i))
                    val cy = h * (1.05f - prog * 1.1f)
                    drawCircle(
                        brush = Brush.radialGradient(listOf(colors[i % colors.size].copy(alpha = (1f - prog) * 0.42f * bright), Color.Transparent), Offset(cx, cy), 46f),
                        radius = 46f,
                        center = Offset(cx, cy)
                    )
                }
            }
            if ("starfield" in config.activeEffects) {
                for (i in 0..8) {
                    val prog = ((t * (0.35f + (i % 3) * 0.12f) + i * 0.17f) % 1f)
                    val sx = prog * (w + 60f) - 30f
                    val sy = ((i * 0.23f + prog * 0.4f) % 1f) * h
                    val col = colors[i % colors.size]
                    drawLine(
                        color = col.copy(alpha = (0.55f * bright * sat).coerceAtMost(0.9f)),
                        start = Offset(sx - 24f, sy - 8f),
                        end = Offset(sx, sy),
                        strokeWidth = 2.4f
                    )
                    drawCircle(
                        color = Color.White.copy(alpha = (0.72f * bright).coerceAtMost(0.95f)),
                        radius = 2.6f,
                        center = Offset(sx, sy)
                    )
                }
            }
            if ("heartbeat" in config.activeEffects) {
                val ecgPath = Path()
                val cy = h * 0.52f
                val step = (w / 32f).coerceAtLeast(6f)
                var x = 0f
                var first = true
                while (x <= w) {
                    val phase = ((x / w) * 3f - t * 0.9f) % 1f
                    val normP = if (phase < 0f) phase + 1f else phase
                    val spike = when {
                        normP in 0.42f..0.47f -> -h * 0.18f
                        normP in 0.47f..0.52f -> h * 0.24f
                        normP in 0.52f..0.56f -> -h * 0.08f
                        else -> 0f
                    }
                    if (first) {
                        ecgPath.moveTo(x, cy + spike)
                        first = false
                    } else {
                        ecgPath.lineTo(x, cy + spike)
                    }
                    x += step
                }
                drawPath(
                    path = ecgPath,
                    brush = Brush.horizontalGradient(listOf(c0.copy(alpha = (0.45f * bright).coerceAtMost(0.9f)), c2.copy(alpha = (0.55f * bright).coerceAtMost(0.9f)))),
                    style = Stroke(width = 2.8f)
                )
            }
            if ("vortex" in config.activeEffects) {
                val center = Offset(w * 0.5f, h * 0.5f)
                for (arm in 0..3) {
                    val a = t * 1.4f + arm * (PI.toFloat() / 2f)
                    val end = Offset(center.x + cos(a) * w * 0.45f, center.y + sin(a) * h * 0.45f)
                    drawLine(
                        brush = Brush.linearGradient(listOf(colors[arm % colors.size].copy(alpha = 0.42f * bright), Color.Transparent), center, end),
                        start = center,
                        end = end,
                        strokeWidth = 5f
                    )
                }
            }
            if ("confetti" in config.activeEffects) {
                for (i in 0..9) {
                    val cx = ((i * 0.19f + sin(t + i) * 0.05f) % 1f) * w
                    val cy = ((t * 0.28f + i * 0.14f) % 1f) * h
                    drawRect(
                        color = colors[i % colors.size].copy(alpha = (0.45f * bright).coerceAtMost(0.85f)),
                        topLeft = Offset(cx, cy),
                        size = Size(5f, 5f)
                    )
                }
            }
            if ("equalizer" in config.activeEffects) {
                val bars = 12
                val barW = w / bars
                for (b in 0 until bars) {
                    val barH = h * (0.18f + 0.55f * (0.5f + 0.5f * sin(t * 4f + b * 0.8f)))
                    drawRect(
                        color = colors[b % colors.size].copy(alpha = (0.22f * bright).coerceAtMost(0.5f)),
                        topLeft = Offset(b * barW + 3f, h - barH),
                        size = Size((barW - 6f).coerceAtLeast(3f), barH)
                    )
                }
            }
            if ("warp" in config.activeEffects) {
                val cx = w * 0.5f
                val cy = h * 0.5f
                for (i in 0..10) {
                    val ang = i * (2f * PI.toFloat() / 11f) + t * 0.25f
                    val p = ((t * 0.9f + i * 0.13f) % 1f)
                    val r1 = p * max(w, h) * 0.48f
                    val r2 = min(max(w, h) * 0.55f, r1 + 32f)
                    drawLine(
                        color = colors[i % colors.size].copy(alpha = (1f - p) * 0.55f * bright),
                        start = Offset(cx + cos(ang) * r1, cy + sin(ang) * r1),
                        end = Offset(cx + cos(ang) * r2, cy + sin(ang) * r2),
                        strokeWidth = 2.4f
                    )
                }
            }
            if ("halo-orbit" in config.activeEffects) {
                val o1x = w * (0.5f + 0.4f * cos(t * 1.5f))
                val o1y = h * (0.5f + 0.36f * sin(t * 1.5f))
                val o2x = w * (0.5f + 0.4f * cos(-t * 1.5f))
                val o2y = h * (0.5f + 0.36f * sin(-t * 1.5f))
                drawCircle(color = c0.copy(alpha = 0.65f * bright), radius = 10f, center = Offset(o1x, o1y))
                drawCircle(color = c2.copy(alpha = 0.65f * bright), radius = 10f, center = Offset(o2x, o2y))
            }
            if ("prism-wave" in config.activeEffects) {
                val wavePath = Path()
                val step = (w / 28f).coerceAtLeast(6f)
                var x = 0f
                var first = true
                while (x <= w) {
                    val y = h * 0.5f + sin(x / 38f + t * 2.4f) * (h * 0.24f)
                    if (first) {
                        wavePath.moveTo(x, y)
                        first = false
                    } else {
                        wavePath.lineTo(x, y)
                    }
                    x += step
                }
                drawPath(
                    path = wavePath,
                    brush = Brush.horizontalGradient(listOf(c0.copy(alpha = 0.45f * bright), c1.copy(alpha = 0.45f * bright), c2.copy(alpha = 0.45f * bright))),
                    style = Stroke(width = 3.2f)
                )
            }
            if ("magic-runes" in config.activeEffects) {
                for (i in 0..4) {
                    val cx = w * (0.14f + i * 0.18f)
                    val cy = h * (0.5f + 0.18f * sin(t * 1.1f + i * 1.4f))
                    val rot = t * 0.8f + i * 0.9f
                    val col = colors[i % colors.size]
                    val rad = 20f + 5f * sin(t * 1.8f + i)
                    drawCircle(
                        color = col.copy(alpha = (0.42f * bright * sat).coerceAtMost(0.88f)),
                        radius = rad,
                        center = Offset(cx, cy),
                        style = Stroke(width = 1.8f)
                    )
                    val dx = cos(rot) * rad * 0.85f
                    val dy = sin(rot) * rad * 0.85f
                    drawLine(
                        color = Color.White.copy(alpha = (0.46f * bright).coerceAtMost(0.9f)),
                        start = Offset(cx - dx, cy - dy),
                        end = Offset(cx + dx, cy + dy),
                        strokeWidth = 1.4f
                    )
                    drawCircle(
                        color = Color.White.copy(alpha = (0.75f * bright).coerceAtMost(0.95f)),
                        radius = 2.6f,
                        center = Offset(cx + cos(-rot) * (rad + 5f), cy + sin(-rot) * (rad + 5f))
                    )
                }
            }
            if ("enchanted-spores" in config.activeEffects) {
                for (i in 0..11) {
                    val prog = ((t * (0.22f + (i % 3) * 0.08f) + i * 0.13f) % 1f)
                    val sx = w * (0.06f + ((i * 0.19f) % 0.88f)) + sin(t * 1.3f + i) * 16f
                    val sy = h * (1.05f - prog * 1.12f)
                    val col = colors[i % colors.size]
                    val pulseA = (0.35f + 0.5f * (0.5f + 0.5f * sin(t * 2.5f + i))) * bright * (1f - prog * 0.35f)
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(col.copy(alpha = pulseA.coerceAtMost(0.92f)), Color.Transparent),
                            center = Offset(sx, sy),
                            radius = 16f
                        ),
                        radius = 16f,
                        center = Offset(sx, sy)
                    )
                    drawCircle(
                        color = Color.White.copy(alpha = (pulseA * 1.1f).coerceAtMost(0.95f)),
                        radius = 2.3f,
                        center = Offset(sx, sy)
                    )
                }
            }
            if ("cosmos-nebula" in config.activeEffects) {
                for (i in 0..2) {
                    val nx = w * (0.24f + i * 0.26f + 0.08f * sin(t * 0.45f + i))
                    val ny = h * (0.42f + 0.2f * cos(t * 0.38f + i * 1.7f))
                    val col = colors[i % colors.size]
                    val rad = max(w, h) * (0.28f + 0.06f * sin(t * 0.9f + i))
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(col.copy(alpha = (0.28f * bright * sat).coerceAtMost(0.75f)), Color.Transparent),
                            center = Offset(nx, ny),
                            radius = rad
                        ),
                        radius = rad,
                        center = Offset(nx, ny)
                    )
                }
                for (s in 0..10) {
                    val stx = ((s * 0.27f + 0.07f) % 0.94f + 0.03f) * w
                    val sty = ((s * 0.41f + 0.11f) % 0.86f + 0.07f) * h
                    val tw = (0.28f + 0.72f * max(0f, sin(t * 2.6f + s * 1.4f))) * bright
                    drawCircle(
                        color = Color.White.copy(alpha = tw.coerceAtMost(0.96f)),
                        radius = if (s % 3 == 0) 2.8f else 1.8f,
                        center = Offset(stx, sty)
                    )
                }
            }
            if ("caustic-glass" in config.activeEffects) {
                for (band in 0..2) {
                    val bx = ((t * 0.32f + band * 0.36f) % 1.4f - 0.2f) * w
                    drawLine(
                        brush = Brush.linearGradient(
                            listOf(Color.Transparent, Color.White.copy(alpha = (0.34f * bright).coerceAtMost(0.68f)), colors[band % colors.size].copy(alpha = (0.28f * bright).coerceAtMost(0.6f)), Color.Transparent),
                            start = Offset(bx - 36f, 0f),
                            end = Offset(bx + 54f, h)
                        ),
                        start = Offset(bx - 36f, 0f),
                        end = Offset(bx + 54f, h),
                        strokeWidth = 22f
                    )
                }
                for (p in 0..5) {
                    val px = w * (0.1f + ((p * 0.17f + sin(t * 0.8f + p) * 0.04f) % 0.84f))
                    val py = h * (0.22f + ((p * 0.29f + cos(t * 0.7f + p) * 0.06f) % 0.65f))
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(Color.White.copy(alpha = (0.36f * bright).coerceAtMost(0.75f)), Color.Transparent),
                            center = Offset(px, py),
                            radius = 34f
                        ),
                        radius = 34f,
                        center = Offset(px, py)
                    )
                }
            }
        }

        // Glide Typing neon trail
        if (glidePoints.size >= 2) {
            val glidePath = Path().apply {
                moveTo(glidePoints.first().x, glidePoints.first().y)
                glidePoints.drop(1).forEach { lineTo(it.x, it.y) }
            }
            drawPath(
                path = glidePath,
                brush = Brush.linearGradient(colors.map { it.copy(alpha = (0.85f * bright).coerceAtMost(1f)) }),
                style = Stroke(width = 8f, cap = StrokeCap.Round, join = StrokeJoin.Round)
            )
            drawPath(
                path = glidePath,
                color = Color.White.copy(alpha = 0.72f),
                style = Stroke(width = 2.6f, cap = StrokeCap.Round, join = StrokeJoin.Round)
            )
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
                            listOf(col.copy(alpha = ((1f - age) * 0.38f * bright).coerceAtMost(0.85f)), Color.Transparent),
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
                    val rBloom = (64f + config.glowRadiusDp) + age * 45f
                    drawCircle(
                        brush = Brush.radialGradient(
                            listOf(col.copy(alpha = ((1f - age) * 0.48f * bright).coerceAtMost(0.9f)), Color.Transparent),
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
                        color = col.copy(alpha = ((1f - age) * 0.72f * bright).coerceAtMost(0.95f)),
                        radius = r1,
                        center = center,
                        style = Stroke(width = 3.2f)
                    )
                }

                if ("spark" in config.activeEffects) {
                    val rSpark = 10f + age * 42f
                    drawCircle(
                        color = Color.White.copy(alpha = ((1f - age) * 0.75f * bright).coerceAtMost(0.95f)),
                        radius = rSpark,
                        center = center,
                        style = Stroke(width = 2.2f)
                    )
                }

                if ("lightning" in config.activeEffects && age < 0.35f) {
                    val beamAlpha = ((1f - age / 0.35f) * 0.65f * bright).coerceAtMost(0.95f)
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
                        color = col.copy(alpha = ((1f - age) * bright).coerceAtMost(0.98f)),
                        radius = sp.radius * (1f - age * 0.4f),
                        center = Offset(sx, sy)
                    )
                }
            }
        }
    }
}
