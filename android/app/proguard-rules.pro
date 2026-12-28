# ========================================================
# DIVYA JAAP ANTI-REVERSE-ENGINEERING & CODE HARDENING
# ========================================================

# 1. Strip all source file names, line numbers, and debugging tags
-renamesourcefileattribute ''
-keepattributes *Annotation*,Signature,InnerClasses,EnclosingMethod

# 2. Obfuscate all internal classes and methods
-repackageclasses 'com.divyajaap.app.internal'
-allowaccessmodification
-overloadaggressively

# 3. Strip all Android logging calls in release APK
-assumenosideeffects class android.util.Log {
    public static boolean isLoggable(java.lang.String, int);
    public static int v(...);
    public static int d(...);
    public static int i(...);
    public static int w(...);
    public static int e(...);
}

# 4. Preserve Capacitor bridge native interfaces
-keep public class com.getcapacitor.** { *; }
-keep public class * extends com.getcapacitor.Plugin { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.PluginMethod public *;
}
-keep public class * extends com.getcapacitor.BridgeActivity { *; }

# 5. Preserve Google Play Services & AdMob
-keep class com.google.android.gms.ads.** { *; }
-keep interface com.google.android.gms.ads.** { *; }
-keep public class com.google.android.gms.common.** { *; }

# 6. Preserve JavaScript interfaces
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# 7. Preserve Local Custom Widget & Security Guard
-keep class com.divyajaap.app.AasthaPanchangWidgetProvider { *; }
-keep class com.divyajaap.app.WidgetPinPlugin { *; }
-keep class com.divyajaap.app.SecurityGuardPlugin { *; }
-keep class com.divyajaap.app.PlayBillingPlugin { *; }
