package com.enio.verbo.ia

import com.google.mlkit.genai.common.DownloadStatus
import com.google.mlkit.genai.common.FeatureStatus
import com.google.mlkit.genai.prompt.Generation
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** A IA de texto que já vem no aparelho. Se o celular não tiver, tudo aqui responde "nao" e a conversa é a guiada. */
class IaModule : Module() {
  private val modelo by lazy { Generation.getClient() }

  override fun definition() = ModuleDefinition {
    Name("VerboIA")

    AsyncFunction("estado") Coroutine { ->
      withContext(Dispatchers.IO) { estado() }
    }

    // Pede pro sistema baixar o modelo dele, só quando a pessoa toca no botão.
    AsyncFunction("preparar") Coroutine { ->
      withContext(Dispatchers.IO) { preparar() }
    }

    AsyncFunction("gerar") Coroutine { texto: String ->
      withContext(Dispatchers.IO) { modelo.generateContent(texto).candidates.firstOrNull()?.text.orEmpty() }
    }
  }

  private suspend fun estado(): String = try {
    when (modelo.checkStatus()) {
      FeatureStatus.AVAILABLE -> "pronta"
      FeatureStatus.DOWNLOADABLE -> "baixar"
      FeatureStatus.DOWNLOADING -> "baixando"
      else -> "nao"
    }
  } catch (e: CancellationException) {
    throw e
  } catch (e: Throwable) {
    "nao"
  }

  private suspend fun preparar(): Boolean {
    when (estado()) {
      "pronta" -> return true
      "nao" -> return false
    }
    var falhou = false
    modelo.download().collect { if (it is DownloadStatus.DownloadFailed) falhou = true }
    return !falhou && estado() == "pronta"
  }
}
