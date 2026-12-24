package com.enio.verbo.olho

import ai.onnxruntime.OnnxTensor
import ai.onnxruntime.OrtEnvironment
import ai.onnxruntime.OrtSession
import java.nio.FloatBuffer
import kotlin.math.sqrt

/** Transforma um quadro de 224 x 224 em 768 números. A comparação com as palavras acontece no app. */
class Reconhecedor(caminho: String) : AutoCloseable {
  private val ambiente: OrtEnvironment = OrtEnvironment.getEnvironment()
  private val sessao: OrtSession = OrtSession.SessionOptions().use { op ->
    op.setIntraOpNumThreads((Runtime.getRuntime().availableProcessors() - 2).coerceIn(1, 4))
    ambiente.createSession(caminho, op)
  }
  private val entrada: String = sessao.inputNames.first()

  fun olhar(quadro: IntArray): FloatArray {
    val formato = longArrayOf(1, 3, LADO.toLong(), LADO.toLong())
    OnnxTensor.createTensor(ambiente, FloatBuffer.wrap(Pixels.paraModelo(quadro)), formato).use { t ->
      sessao.run(mapOf(entrada to t), setOf(SAIDA)).use { r ->
        @Suppress("UNCHECKED_CAST")
        val v = (r.get(0).value as Array<FloatArray>)[0]
        var s = 0.0
        for (x in v) s += x * x
        val n = sqrt(s).toFloat()
        return FloatArray(v.size) { v[it] / n }
      }
    }
  }

  override fun close() = sessao.close()

  companion object {
    const val LADO = 224
    private const val SAIDA = "pooler_output"
  }
}
