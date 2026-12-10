package com.hinch

import android.content.pm.ApplicationInfo
import android.os.Bundle
import android.util.Log
import android.webkit.WebView
import androidx.activity.enableEdgeToEdge
import com.getcapacitor.BridgeActivity

class MainActivity : BridgeActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    Log.i("HinchMartLifecycle", "MainActivity onCreate")
    if ((applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0) {
      WebView.setWebContentsDebuggingEnabled(true)
    }
    enableEdgeToEdge()
  }

  override fun onPause() {
    Log.i("HinchMartLifecycle", "MainActivity onPause")
    super.onPause()
  }

  override fun onResume() {
    super.onResume()
    Log.i("HinchMartLifecycle", "MainActivity onResume")
  }

  override fun onDestroy() {
    Log.i("HinchMartLifecycle", "MainActivity onDestroy")
    super.onDestroy()
  }
}
