package com.aistudio.mbbsqbank.aycxvd

import android.app.Activity
import android.os.Bundle
import android.webkit.*
import android.view.ViewGroup
import android.graphics.Color
import android.net.Uri
import com.google.android.play.core.assetpacks.*
import com.google.android.play.core.assetpacks.model.AssetPackStatus
import java.io.File
import java.io.InputStream
import java.io.ByteArrayInputStream

/** Local HTTPS origin with no network fallback or JavaScript bridge. */
class ArcadeActivity : Activity() {
  private val origin = "https://arcade.orbit.invalid"
  private val games = listOf("pulse","night","net","blood","links","wars","dive","guard","clover")
  private val manager by lazy { AssetPackManagerFactory.getInstance(this) }
  private lateinit var web: WebView
  @Volatile private var selected = -1
  private var pending = -1
  private var practice = false
  private var confirming = false
  private fun packs(i:Int) = listOf("orbitcore", "orbit"+games[i]) +
    if(i in 6..7) listOf("orbitengine") else emptyList()

  private fun local(name:String):Boolean = runCatching {
    assets.open("orbit/$name/ready.txt").use { true }
  }.getOrDefault(false)

  private fun installed(name:String) = local(name) || manager.getPackLocation(name)?.assetsPath() != null

  private fun status(message:String) {
    if (!isFinishing && !isDestroyed) web.evaluateJavascript("progress("+org.json.JSONObject.quote(message)+")",null)
  }

  private fun library(tutorial:Boolean=false) {
    pending = -1
    selected = -1
    val ready = games.indices.filter { packs(it).all(::installed) }.joinToString(",")
    web.loadUrl("$origin/library.html?ready=$ready&lesson=" + if(tutorial) "1" else "0")
  }

  private fun fail() {
    pending = -1
    status("Download interrupted. Check your Play connection and tap again.")
  }

  private fun openIfReady() {
    val i = pending
    if(i < 0 || !packs(i).all(::installed) || isDestroyed || isFinishing) return
    selected = i
    pending = -1
    web.loadUrl("$origin/game.html?id=$i&lesson=" + if(practice) "1" else "0")
  }

  private val listener = AssetPackStateUpdateListener { state ->
    if(pending >= 0 && state.name() in packs(pending)) {
      when(state.status()) {
        AssetPackStatus.COMPLETED -> openIfReady()
        AssetPackStatus.CANCELED, AssetPackStatus.FAILED -> fail()
        AssetPackStatus.WAITING_FOR_WIFI, AssetPackStatus.REQUIRES_USER_CONFIRMATION -> {
          status("Google Play needs approval to continue.")
          if(!confirming) {
            confirming=true
            manager.showConfirmationDialog(this).addOnCompleteListener {
              confirming=false
              if(!it.isSuccessful || it.result != RESULT_OK) fail()
            }
          }
        }
        AssetPackStatus.DOWNLOADING -> status("Downloading " + state.name().removePrefix("orbit") +
          " · " + state.bytesDownloaded()*100/state.totalBytesToDownload().coerceAtLeast(1L) + "%")
        AssetPackStatus.TRANSFERRING -> status("Installing game…")
        else -> status("Waiting for Google Play…")
      }
    }
  }

  private fun request(i:Int, lesson:Boolean) {
    if(i !in games.indices || pending >= 0) return
    pending=i
    practice=lesson
    val missing=packs(i).filterNot(::installed)
    if(missing.isEmpty()) return openIfReady()
    status("Connecting to Google Play…")
    manager.fetch(missing).addOnSuccessListener { openIfReady() }.addOnFailureListener { fail() }
  }

  private fun stream(pack:String, path:String): InputStream {
    val key="orbit/$pack/$path"
    val dir=manager.getPackLocation(pack)?.assetsPath()
    return if(dir==null) assets.open(key) else File(dir,key).inputStream()
  }

  private fun serve(url:Uri): WebResourceResponse {
    val path=url.path.orEmpty().removePrefix("/")
    val i=selected
    val input = runCatching {
      require(url.scheme=="https" && url.authority=="arcade.orbit.invalid")
      when {
        path=="library.html" -> assets.open(path)
        i !in games.indices -> error("No active game")
        path=="game.html" -> stream("orbitcore",path)
        path=="selected.js" -> stream("orbit"+games[i],"game.js")
        i in 6..7 && Regex("3d/[a-zA-Z0-9._-]+").matches(path) -> stream("orbitengine",path)
        else -> error("Unknown path")
      }
    }.getOrNull() ?: return WebResourceResponse("text/plain","UTF-8",404,"Missing",emptyMap(),ByteArrayInputStream(byteArrayOf()))
    val mime=when(path.substringAfterLast('.')) {
      "html" -> "text/html"
      "js" -> "application/javascript"
      "wasm" -> "application/wasm"
      "webp" -> "image/webp"
      "png" -> "image/png"
      else -> "application/octet-stream"
    }
    return WebResourceResponse(mime,null,200,"OK",mapOf("Cache-Control" to "no-store"),input)
  }

  override fun onCreate(savedInstanceState:Bundle?) {
    super.onCreate(savedInstanceState)
    web=WebView(this)
    web.setBackgroundColor(Color.rgb(8,11,25))
    web.settings.apply {
      javaScriptEnabled=true
      domStorageEnabled=true
      allowFileAccess=false
      allowContentAccess=false
      mixedContentMode=WebSettings.MIXED_CONTENT_NEVER_ALLOW
    }
    web.webViewClient=object:WebViewClient() {
      override fun shouldInterceptRequest(view:WebView, request:WebResourceRequest) = serve(request.url)
      override fun shouldOverrideUrlLoading(view:WebView, request:WebResourceRequest):Boolean {
        val u=request.url
        if(u.scheme!="https" || u.authority!="arcade.orbit.invalid") return true
        if(!request.isForMainFrame) return !u.path.orEmpty().startsWith("/3d/")
        when(u.path) {
          "/open" -> this@ArcadeActivity.request(u.getQueryParameter("id")?.toIntOrNull() ?: -1,u.getQueryParameter("lesson")=="1")
          "/library" -> library(u.getQueryParameter("lesson")=="1")
          "/exit" -> finish()
        }
        return true
      }
    }
    setContentView(web)
    web.setOnApplyWindowInsetsListener { v,w ->
      v.setPadding(w.systemWindowInsetLeft,w.systemWindowInsetTop,w.systemWindowInsetRight,w.systemWindowInsetBottom)
      w
    }
    web.requestApplyInsets()
    manager.registerListener(listener)
    library()
  }
  override fun onBackPressed() {
    if(selected>=0) library() else finish()
  }
  override fun onPause() { web.onPause(); super.onPause() }
  override fun onResume() { super.onResume(); web.onResume(); openIfReady() }
  override fun onDestroy() {
    manager.unregisterListener(listener)
    (web.parent as? ViewGroup)?.removeView(web)
    web.destroy()
    super.onDestroy()
  }
}
