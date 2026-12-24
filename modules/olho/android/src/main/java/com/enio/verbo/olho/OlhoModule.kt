package com.enio.verbo.olho

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Matrix
import android.media.ExifInterface
import android.net.Uri
import expo.modules.kotlin.exception.Exceptions
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import java.io.File
import java.io.IOException
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.sync.Mutex
import kotlinx.coroutines.sync.withLock
import kotlinx.coroutines.withContext

/** O olho do Verbo: a foto é lida e reconhecida aqui dentro e nunca sai do celular. */
class OlhoModule : Module() {
  private val trava = Mutex()
  private var olho: Reconhecedor? = null

  private val contexto: Context
    get() = appContext.reactContext ?: throw Exceptions.ReactContextLost()

  override fun definition() = ModuleDefinition {
    Name("VerboOlho")

    // Deixa o modelo pronto enquanto a pessoa ainda está mirando.
    AsyncFunction("preparar") Coroutine { ->
      withContext(Dispatchers.Default) { trava.withLock { abrir() } }
      true
    }

    // x e y: centro do que interessa, de 0 a 1. parte: tamanho do quadrado em relação ao lado menor da foto.
    AsyncFunction("olhar") Coroutine { endereco: String, x: Double, y: Double, parte: Double ->
      withContext(Dispatchers.Default) { trava.withLock { ver(endereco, x, y, parte) } }
    }

    AsyncFunction("soltar") Coroutine { ->
      withContext(Dispatchers.Default) { trava.withLock { fechar() } }
      true
    }

    OnDestroy {
      if (trava.tryLock()) try { fechar() } finally { trava.unlock() }
    }
  }

  private fun abrir(): Reconhecedor = olho ?: Reconhecedor(modelo(contexto).path).also { olho = it }

  private fun fechar() {
    olho?.close()
    olho = null
  }

  private fun ver(endereco: String, x: Double, y: Double, parte: Double): Map<String, Any> {
    val caminho = Uri.parse(endereco).path ?: throw IOException("foto sem caminho")
    val foto = lerEmPe(caminho)
    val menor = minOf(foto.width, foto.height)
    val tam = (menor * parte).toInt().coerceIn(minOf(menor, Reconhecedor.LADO), menor)
    val cx = Pixels.canto(x, tam, foto.width)
    val cy = Pixels.canto(y, tam, foto.height)
    val pontos = IntArray(tam * tam)
    foto.getPixels(pontos, 0, tam, cx, cy, tam, tam)
    val numeros = abrir().olhar(Pixels.reduzir(pontos, tam, 0, 0, tam, Reconhecedor.LADO))
    return mapOf(
      "numeros" to numeros,
      "cores" to Pixels.reduzir(pontos, tam, 0, 0, tam, GRADE).map { it and 0xFFFFFF },
      "foto" to guardar(foto, cx, cy, tam)
    )
  }

  /** Lê a foto já reduzida e de pé, seguindo o lado marcado pela câmera. */
  private fun lerEmPe(caminho: String): Bitmap {
    val medida = BitmapFactory.Options().apply { inJustDecodeBounds = true }
    BitmapFactory.decodeFile(caminho, medida)
    val op = BitmapFactory.Options().apply {
      inSampleSize = 1
      while (minOf(medida.outWidth, medida.outHeight) / (inSampleSize * 2) >= 900) inSampleSize *= 2
      inPreferredConfig = Bitmap.Config.ARGB_8888
    }
    val b = BitmapFactory.decodeFile(caminho, op) ?: throw IOException("a foto não abriu")
    val graus = when (ExifInterface(caminho).getAttributeInt(ExifInterface.TAG_ORIENTATION, ExifInterface.ORIENTATION_NORMAL)) {
      ExifInterface.ORIENTATION_ROTATE_90 -> 90f
      ExifInterface.ORIENTATION_ROTATE_180 -> 180f
      ExifInterface.ORIENTATION_ROTATE_270 -> 270f
      else -> 0f
    }
    return if (graus == 0f) b else Bitmap.createBitmap(b, 0, 0, b.width, b.height, Matrix().apply { postRotate(graus) }, true)
  }

  /** Recorte pequeno da coisa, para o álbum da pessoa. */
  private fun guardar(foto: Bitmap, x: Int, y: Int, tam: Int): String {
    val m = Matrix().apply { val e = FOTO.toFloat() / tam; if (e < 1f) postScale(e, e) }
    val pequena = Bitmap.createBitmap(foto, x, y, tam, tam, m, true)
    val pasta = File(contexto.cacheDir, "olho").apply { mkdirs() }
    pasta.listFiles()?.filter { System.currentTimeMillis() - it.lastModified() > 3_600_000 }?.forEach { it.delete() }
    val f = File(pasta, "${System.currentTimeMillis()}.jpg")
    f.outputStream().use { pequena.compress(Bitmap.CompressFormat.JPEG, 82, it) }
    return Uri.fromFile(f).toString()
  }

  companion object {
    private const val GRADE = 24
    private const val FOTO = 480
    private const val MODELO = "olho-siglip-b16-1.onnx"
    private const val TAMANHO = 94_098_316L

    /** O modelo sai do APK uma vez e fica num arquivo, porque o motor abre arquivo sem gastar memória do app. */
    @Synchronized
    fun modelo(contexto: Context): File {
      val f = File(contexto.noBackupFilesDir, MODELO)
      if (f.length() == TAMANHO) return f
      contexto.noBackupFilesDir.listFiles()?.filter { it.name.startsWith("olho-") }?.forEach { it.delete() }
      val parte = File(contexto.noBackupFilesDir, "olho-parte")
      contexto.assets.open("olho.onnx").use { e -> parte.outputStream().use { s -> e.copyTo(s, 1 shl 16) } }
      if (parte.length() != TAMANHO || !parte.renameTo(f)) throw IOException("o reconhecedor não coube no aparelho")
      return f
    }
  }
}
