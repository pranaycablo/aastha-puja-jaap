package com.divyajaap.app;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Anti-Clone & Anti-Tamper: Prevent repackaged or cloned execution
        if (!getPackageName().equals("com.divyajaap.app")) {
            finish();
            return;
        }

        // Disable WebView debugging to prevent DevTools code inspection
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            android.webkit.WebView.setWebContentsDebuggingEnabled(false);
        }

        registerPlugin(WidgetPinPlugin.class);
        registerPlugin(SecurityGuardPlugin.class);
        super.onCreate(savedInstanceState);

        // Ensure status bar & navigation bar are permanently visible, solid colored, and icons are white
        try {
            Window window = getWindow();
            window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
            window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
            window.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

            // Match Royal Header Maroon (#7C2D12)
            int headerColor = Color.parseColor("#7C2D12");
            window.setStatusBarColor(headerColor);
            window.setNavigationBarColor(headerColor);

            WindowInsetsControllerCompat insetsController = 
                WindowCompat.getInsetsController(window, window.getDecorView());
            if (insetsController != null) {
                // false = WHITE icons (battery, wifi, signal, time) on dark background
                insetsController.setAppearanceLightStatusBars(false);
                insetsController.setAppearanceLightNavigationBars(false);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
}
