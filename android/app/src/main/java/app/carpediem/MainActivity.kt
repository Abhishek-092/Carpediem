package app.carpediem

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.app.NotificationChannel
import android.app.NotificationManager
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.BitmapFactory
import android.graphics.Color
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.Environment
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.view.View
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.view.ViewCompat
import androidx.core.view.WindowInsetsCompat
import java.io.ByteArrayInputStream
import java.io.File

class MainActivity : AppCompatActivity() {

    private lateinit var webView: WebView
    private var filePathCallback: ValueCallback<Array<Uri>>? = null

    private val localHost = "appassets.carpediem.local"
    private val localOrigin = "https://$localHost/"
    private val stateFileName = "carpediem-state.json"
    private val channelId = "carpediem_reminders"

    private val fileChooserLauncher = registerForActivityResult(
        ActivityResultContracts.StartActivityForResult()
    ) { result ->
        val callback = filePathCallback ?: return@registerForActivityResult
        filePathCallback = null
        if (result.resultCode == Activity.RESULT_OK) {
            val data = result.data
            val uris = when {
                data?.clipData != null -> Array(data.clipData!!.itemCount) { i ->
                    data.clipData!!.getItemAt(i).uri
                }
                data?.data != null -> arrayOf(data.data!!)
                else -> emptyArray()
            }
            callback.onReceiveValue(uris)
        } else {
            callback.onReceiveValue(null)
        }
    }

    private val notifPermissionLauncher = registerForActivityResult(
        ActivityResultContracts.RequestPermission()
    ) { /* Result handled gracefully on next permission check */ }

    @SuppressLint("SetJavaScriptEnabled")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        window.decorView.setBackgroundColor(Color.parseColor("#131417"))
        createNotificationChannel()

        webView = WebView(this).apply {
            setBackgroundColor(Color.parseColor("#131417"))
            overScrollMode = View.OVER_SCROLL_NEVER
            isVerticalScrollBarEnabled = false
            isHorizontalScrollBarEnabled = false
            setLayerType(View.LAYER_TYPE_HARDWARE, null)

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                databaseEnabled = true
                allowFileAccess = false
                allowContentAccess = false
                @Suppress("DEPRECATION")
                allowFileAccessFromFileURLs = false
                @Suppress("DEPRECATION")
                allowUniversalAccessFromFileURLs = false
                mediaPlaybackRequiresUserGesture = false
                mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
                cacheMode = WebSettings.LOAD_DEFAULT
                textZoom = 100
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
            }

            addJavascriptInterface(CarpeDiemBridge(this@MainActivity), "CarpeDiemNative")

            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    val uri = request?.url ?: return null
                    if (uri.host != localHost) {
                        // Return instant empty response offline for external font CSS so page never stalls
                        if (uri.host == "fonts.googleapis.com" || uri.host == "fonts.gstatic.com") {
                            return WebResourceResponse("text/css", "utf-8", ByteArrayInputStream(ByteArray(0)))
                        }
                        return null
                    }
                    return serveLocalAsset(uri.path ?: "/")
                }

                override fun shouldOverrideUrlLoading(
                    view: WebView?,
                    request: WebResourceRequest?
                ): Boolean {
                    val uri = request?.url ?: return false
                    if (uri.host == localHost) return false
                    val scheme = uri.scheme?.lowercase()
                    if (scheme != "https" && scheme != "http" && scheme != "mailto") {
                        return true
                    }
                    return try {
                        startActivity(Intent(Intent.ACTION_VIEW, uri))
                        true
                    } catch (_: Exception) {
                        true
                    }
                }
            }

            webChromeClient = object : WebChromeClient() {
                override fun onShowFileChooser(
                    webView: WebView?,
                    callback: ValueCallback<Array<Uri>>?,
                    params: FileChooserParams?
                ): Boolean {
                    filePathCallback?.onReceiveValue(null)
                    filePathCallback = callback
                    return try {
                        val intent = params?.createIntent() ?: Intent(Intent.ACTION_GET_CONTENT).apply {
                            type = "application/json"
                            addCategory(Intent.CATEGORY_OPENABLE)
                        }
                        fileChooserLauncher.launch(intent)
                        true
                    } catch (_: Exception) {
                        filePathCallback = null
                        false
                    }
                }
            }
        }

        // Respect Android system bar insets cleanly (no clipped header or bottom dock)
        ViewCompat.setOnApplyWindowInsetsListener(webView) { v, insets ->
            val bars = insets.getInsets(WindowInsetsCompat.Type.systemBars() or WindowInsetsCompat.Type.ime())
            v.setPadding(bars.left, bars.top, bars.right, bars.bottom)
            WindowInsetsCompat.CONSUMED
        }

        setContentView(webView)

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                if (webView.canGoBack()) {
                    webView.goBack()
                } else {
                    isEnabled = false
                    onBackPressedDispatcher.onBackPressed()
                }
            }
        })

        if (savedInstanceState != null) {
            webView.restoreState(savedInstanceState)
        } else {
            webView.loadUrl(localOrigin)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    override fun onDestroy() {
        webView.destroy()
        super.onDestroy()
    }

    private fun serveLocalAsset(rawPath: String): WebResourceResponse? {
        val decoded = try {
            Uri.decode(rawPath.substringBefore("?").substringBefore("#"))
        } catch (_: Exception) {
            return null
        }
        if (decoded.contains('\u0000') || decoded.contains('\\')) {
            return null
        }
        val cleanPath = decoded.trimStart('/')
        if (cleanPath.split('/').any { it == ".." }) {
            return null
        }
        val candidates = buildList {
            if (cleanPath.isEmpty()) {
                add("www/index.html")
            } else {
                add("www/$cleanPath")
                if (!cleanPath.contains('.')) {
                    val trimmed = cleanPath.trimEnd('/')
                    add("www/$trimmed/index.html")
                    add("www/$trimmed.html")
                }
            }
        }

        for (assetPath in candidates) {
            if (!assetPath.startsWith("www/")) continue
            try {
                val stream = assets.open(assetPath)
                return WebResourceResponse(
                    guessMimeType(assetPath),
                    "utf-8",
                    stream
                ).apply {
                    responseHeaders = mapOf(
                        "Cache-Control" to "public, max-age=31536000, immutable",
                        "Access-Control-Allow-Origin" to "https://$localHost",
                        "X-Content-Type-Options" to "nosniff"
                    )
                }
            } catch (_: Exception) {
                // Try next candidate
            }
        }

        return try {
            WebResourceResponse("text/html", "utf-8", assets.open("www/index.html"))
        } catch (_: Exception) {
            null
        }
    }

    private fun guessMimeType(path: String): String {
        return when (path.substringAfterLast('.', "").lowercase()) {
            "html" -> "text/html"
            "js", "mjs" -> "text/javascript"
            "css" -> "text/css"
            "json" -> "application/json"
            "webmanifest" -> "application/manifest+json"
            "svg" -> "image/svg+xml"
            "png" -> "image/png"
            "jpg", "jpeg" -> "image/jpeg"
            "webp" -> "image/webp"
            "ico" -> "image/x-icon"
            "woff2" -> "font/woff2"
            "woff" -> "font/woff"
            "ttf" -> "font/ttf"
            "txt" -> "text/plain"
            else -> "application/octet-stream"
        }
    }

    private fun createNotificationChannel() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            val channel = NotificationChannel(
                channelId,
                "CarpeDiem Reminders",
                NotificationManager.IMPORTANCE_DEFAULT
            ).apply {
                description = "Gentle daily reminders and focus timer alerts from CheezWhiz."
            }
            val nm = getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            nm.createNotificationChannel(channel)
        }
    }

    inner class CarpeDiemBridge(private val context: Context) {

        @JavascriptInterface
        fun saveState(json: String): Boolean {
            if (json.length > 20 * 1024 * 1024) return false
            return try {
                val target = File(context.filesDir, stateFileName)
                val temp = File(context.filesDir, "$stateFileName.tmp")
                temp.writeText(json, Charsets.UTF_8)
                val renamed = temp.exists() && temp.renameTo(target)
                if (!renamed) {
                    temp.copyTo(target, overwrite = true)
                    temp.delete()
                }
                target.exists()
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun loadState(): String {
            return try {
                val file = File(context.filesDir, stateFileName)
                if (file.exists()) file.readText(Charsets.UTF_8) else ""
            } catch (_: Exception) {
                ""
            }
        }

        @JavascriptInterface
        fun saveBackupFile(filename: String, json: String): Boolean {
            if (json.length > 20 * 1024 * 1024) return false
            return try {
                val cleaned = filename.replace(Regex("[^a-zA-Z0-9._-]"), "_").trimStart('.')
                val safeName = if (cleaned.isEmpty()) "carpediem-backup.json" else cleaned.take(120)
                val dir = context.getExternalFilesDir(Environment.DIRECTORY_DOWNLOADS) ?: return false
                if (!dir.exists()) dir.mkdirs()
                val file = File(dir, safeName)
                val dirCanonical = dir.canonicalPath + File.separator
                if (!file.canonicalPath.startsWith(dirCanonical)) return false
                file.writeText(json, Charsets.UTF_8)

                runOnUiThread {
                    try {
                        val uri = FileProvider.getUriForFile(
                            context,
                            "${context.packageName}.fileprovider",
                            file
                        )
                        val shareIntent = Intent(Intent.ACTION_SEND).apply {
                            type = "application/json"
                            putExtra(Intent.EXTRA_STREAM, uri)
                            addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
                        }
                        context.startActivity(Intent.createChooser(shareIntent, "Save or share backup"))
                    } catch (_: Exception) {
                        // File is still saved cleanly to app storage
                    }
                }
                true
            } catch (_: Exception) {
                false
            }
        }

        @JavascriptInterface
        fun vibrate(durationMs: Long) {
            try {
                val ms = durationMs.coerceIn(8L, 120L)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                    val vm = context.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as VibratorManager
                    vm.defaultVibrator.vibrate(
                        VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE)
                    )
                } else {
                    @Suppress("DEPRECATION")
                    val v = context.getSystemService(Context.VIBRATOR_SERVICE) as Vibrator
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                        v.vibrate(VibrationEffect.createOneShot(ms, VibrationEffect.DEFAULT_AMPLITUDE))
                    } else {
                        @Suppress("DEPRECATION")
                        v.vibrate(ms)
                    }
                }
            } catch (_: Exception) {
            }
        }

        @JavascriptInterface
        fun hasNotificationPermission(): Boolean {
            return if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                ContextCompat.checkSelfPermission(
                    context,
                    Manifest.permission.POST_NOTIFICATIONS
                ) == PackageManager.PERMISSION_GRANTED
            } else {
                true
            }
        }

        @JavascriptInterface
        fun requestNotificationPermission(): Boolean {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
                if (!hasNotificationPermission()) {
                    runOnUiThread {
                        notifPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
                    }
                    return false
                }
            }
            return true
        }

        @JavascriptInterface
        fun showNotification(title: String, body: String) {
            if (!hasNotificationPermission()) return
            try {
                val nm = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
                val largeIcon = BitmapFactory.decodeResource(context.resources, R.mipmap.ic_launcher)
                val notif = NotificationCompat.Builder(context, channelId)
                    .setSmallIcon(R.drawable.ic_notification)
                    .setLargeIcon(largeIcon)
                    .setContentTitle(title)
                    .setContentText(body)
                    .setAutoCancel(true)
                    .setPriority(NotificationCompat.PRIORITY_DEFAULT)
                    .build()
                nm.notify((System.currentTimeMillis() and 0x7fffffff).toInt(), notif)
            } catch (_: Exception) {
            }
        }
    }
}
