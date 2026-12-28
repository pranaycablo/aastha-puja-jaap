package com.divyajaap.app;

import android.graphics.Color;
import android.os.Build;
import android.os.Bundle;
import android.view.View;
import android.view.Window;
import android.view.WindowManager;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    private static final int BAR_COLOR = Color.parseColor("#C8460C");

    private void applySystemBarAppearance() {
        try {
            Window window = getWindow();
            WindowInsetsControllerCompat insetsController =
                WindowCompat.getInsetsController(window, window.getDecorView());
            if (insetsController != null) {
                // false = crisp WHITE icons on bright Kesariya-Saffron (#C8460C)
                insetsController.setAppearanceLightStatusBars(false);
                insetsController.setAppearanceLightNavigationBars(false);
            }
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
                window.setStatusBarContrastEnforced(false);
                window.setNavigationBarContrastEnforced(false);
            }
            window.getDecorView().setBackgroundColor(BAR_COLOR);
            if (Build.VERSION.SDK_INT < 35) {
                window.setStatusBarColor(BAR_COLOR);
                window.setNavigationBarColor(BAR_COLOR);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Anti-Clone & Anti-Tamper: Prevent repackaged or cloned execution
        if (!getPackageName().equals("com.aasthapujajaap.app")) {
            finish();
            return;
        }

        // Disable WebView debugging to prevent DevTools code inspection
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
            android.webkit.WebView.setWebContentsDebuggingEnabled(false);
        }

        registerPlugin(WidgetPinPlugin.class);
        registerPlugin(SecurityGuardPlugin.class);
        registerPlugin(PlayBillingPlugin.class);
        registerPlugin(LocalReadingPlugin.class);
        super.onCreate(savedInstanceState);

        // Enforce reliable inset padding for API 24-36 (mandatory edge-to-edge on Android 15/16)
        // Physically bounds the entire WebView between status bar and 3-button/gesture nav bar + IME
        try {
            Window window = getWindow();
            WindowCompat.setDecorFitsSystemWindows(window, false);
            window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_STATUS);
            window.clearFlags(WindowManager.LayoutParams.FLAG_TRANSLUCENT_NAVIGATION);
            window.clearFlags(WindowManager.LayoutParams.FLAG_FULLSCREEN);
            window.addFlags(WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS);

            applySystemBarAppearance();

            View content = window.getDecorView().findViewById(android.R.id.content);
            if (content != null) {
                ViewCompat.setOnApplyWindowInsetsListener(content, (v, insets) -> {
                    Insets bars = insets.getInsets(
                        WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout()
                    );
                    Insets ime = insets.getInsets(WindowInsetsCompat.Type.ime());
                    boolean imeVisible = insets.isVisible(WindowInsetsCompat.Type.ime());
                    int bottom = imeVisible ? Math.max(bars.bottom, ime.bottom) : bars.bottom;
                    v.setPadding(bars.left, bars.top, bars.right, bottom);
                    // Zero out forwarded insets so CSS env(safe-area-inset-*) never double-pads
                    return new WindowInsetsCompat.Builder(insets)
                        .setInsets(
                            WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout(),
                            Insets.of(0, 0, 0, 0)
                        )
                        .setInsets(WindowInsetsCompat.Type.ime(), Insets.of(0, 0, 0, 0))
                        .build();
                });
                ViewCompat.requestApplyInsets(content);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    @Override
    public void onResume() {
        super.onResume();
        applySystemBarAppearance();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) {
            applySystemBarAppearance();
        }
    }
}
