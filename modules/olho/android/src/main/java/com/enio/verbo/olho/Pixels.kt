package com.enio.verbo.olho

import kotlin.math.floor
import kotlin.math.min

/** Contas com pixels, sem nada de Android, para poder testar fora do celular. Cor em inteiro ARGB. */
object Pixels {
  /** Reduz o quadrado que começa em (x0, y0) para lado x lado pela média da área que cada ponto cobre. */
  fun reduzir(origem: IntArray, largura: Int, x0: Int, y0: Int, tam: Int, lado: Int): IntArray {
    val passo = tam.toDouble() / lado
    val inicio = IntArray(lado)
    val pesos = Array(lado) { i ->
      val a = i * passo
      val b = min(tam.toDouble(), a + passo)
      inicio[i] = floor(a).toInt()
      val fim = min(tam, kotlin.math.ceil(b - 1e-9).toInt())
      FloatArray(fim - inicio[i]) { k -> (min(b, inicio[i] + k + 1.0) - maxOf(a, (inicio[i] + k).toDouble())).toFloat() }
    }
    // primeiro na horizontal, depois na vertical
    val meio = FloatArray(tam * lado * 3)
    for (y in 0 until tam) {
      val linha = (y0 + y) * largura + x0
      for (i in 0 until lado) {
        var r = 0f; var g = 0f; var b = 0f; var s = 0f
        val p = pesos[i]
        for (k in p.indices) {
          val c = origem[linha + inicio[i] + k]
          val w = p[k]
          r += w * (c shr 16 and 255); g += w * (c shr 8 and 255); b += w * (c and 255); s += w
        }
        val o = (y * lado + i) * 3
        meio[o] = r / s; meio[o + 1] = g / s; meio[o + 2] = b / s
      }
    }
    val saida = IntArray(lado * lado)
    for (j in 0 until lado) {
      val p = pesos[j]
      for (i in 0 until lado) {
        var r = 0f; var g = 0f; var b = 0f; var s = 0f
        for (k in p.indices) {
          val o = ((inicio[j] + k) * lado + i) * 3
          val w = p[k]
          r += w * meio[o]; g += w * meio[o + 1]; b += w * meio[o + 2]; s += w
        }
        saida[j * lado + i] = (255 shl 24) or (arredonda(r / s) shl 16) or (arredonda(g / s) shl 8) or arredonda(b / s)
      }
    }
    return saida
  }

  private fun arredonda(v: Float) = (v + 0.5f).toInt().coerceIn(0, 255)

  /** Do jeito que o modelo espera: vermelho, verde e azul separados, cada ponto de -1 a 1. */
  fun paraModelo(quadro: IntArray): FloatArray {
    val n = quadro.size
    val f = FloatArray(n * 3)
    for (i in 0 until n) {
      val c = quadro[i]
      f[i] = (c shr 16 and 255) / 127.5f - 1f
      f[n + i] = (c shr 8 and 255) / 127.5f - 1f
      f[2 * n + i] = (c and 255) / 127.5f - 1f
    }
    return f
  }

  /** Onde começa o quadrado de lado tam com centro em (x, y), sem sair da foto. */
  fun canto(centro: Double, tam: Int, total: Int): Int = (centro * total - tam / 2.0).toInt().coerceIn(0, total - tam)
}
