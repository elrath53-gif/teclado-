package com.vitrokey.keyboard.offline

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.Intent
import android.os.Bundle
import android.speech.RecognizerIntent
import android.widget.Toast
import androidx.activity.ComponentActivity
import androidx.activity.result.contract.ActivityResultContracts

/**
 * Actividad transparente para invocar el reconocimiento de voz del sistema Android
 * sin agregar permisos de red en VitroKey.
 */
class VitroKeyVoiceActivity : ComponentActivity() {

    private val speechLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        if (result.resultCode == Activity.RESULT_OK) {
            val matches = result.data?.getStringArrayListExtra(RecognizerIntent.EXTRA_RESULTS)
            val spoken = matches?.firstOrNull()?.trim()
            if (!spoken.isNullOrEmpty()) {
                VitroKeySettingsStore.setPendingVoiceText(this, spoken)
            }
        }
        finish()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val langId = intent.getStringExtra("langId") ?: "es"
        val bcp47 = when (langId) {
            "en" -> "en-US"
            "zh-cn" -> "zh-CN"
            "zh-tw" -> "zh-TW"
            "ja" -> "ja-JP"
            "ko" -> "ko-KR"
            "th" -> "th-TH"
            else -> "es-ES"
        }

        val recognizerIntent = Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, bcp47)
            putExtra(RecognizerIntent.EXTRA_PROMPT, "Habla ahora para escribir en VitroKey")
        }

        try {
            speechLauncher.launch(recognizerIntent)
        } catch (_: ActivityNotFoundException) {
            Toast.makeText(
                this,
                "Activa el reconocimiento de voz del sistema en Ajustes de Android",
                Toast.LENGTH_SHORT
            ).show()
            finish()
        }
    }
}

/**
 * Selector nativo de fotos locales para compartir desde el panel multimedia del teclado.
 */
class VitroKeyMediaActivity : ComponentActivity() {

    private val pickPhotoLauncher = registerForActivityResult(
        ActivityResultContracts.GetContent()
    ) { uri ->
        if (uri != null) {
            val shareIntent = Intent(Intent.ACTION_SEND).apply {
                type = "image/*"
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
            try {
                startActivity(Intent.createChooser(shareIntent, "Enviar foto desde VitroKey"))
            } catch (_: Exception) {
                Toast.makeText(this, "No se pudo compartir la imagen seleccionada", Toast.LENGTH_SHORT).show()
            }
        }
        finish()
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        try {
            pickPhotoLauncher.launch("image/*")
        } catch (_: Exception) {
            Toast.makeText(this, "No se encontró selector de galería", Toast.LENGTH_SHORT).show()
            finish()
        }
    }
}
