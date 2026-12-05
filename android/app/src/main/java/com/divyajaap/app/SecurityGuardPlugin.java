package com.divyajaap.app;

import android.content.Context;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.security.MessageDigest;
import java.util.Arrays;
import java.util.List;

@CapacitorPlugin(name = "SecurityGuard")
public class SecurityGuardPlugin extends Plugin {

    private static final String EXPECTED_PACKAGE = "com.divyajaap.app";
    // Official Release Keystore SHA-256 (Add Google Play App Signing SHA-256 here when enrolled)
    private static final List<String> ALLOWED_SHA256 = Arrays.asList(
        "ca956435690a9d1542626aba8ff86e4b9a1537ea0bdc31b7d36fe90d57b47e2f"
    );

    @PluginMethod
    public void verifyIntegrity(PluginCall call) {
        Context ctx = getContext();
        JSObject ret = new JSObject();
        boolean packageValid = EXPECTED_PACKAGE.equals(ctx.getPackageName());
        boolean isDebuggable = (ctx.getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        boolean signatureValid = false;
        boolean hookDetected = hasHookFramework();

        try {
            PackageManager pm = ctx.getPackageManager();
            Signature[] signatures;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                PackageInfo pi = pm.getPackageInfo(ctx.getPackageName(), PackageManager.GET_SIGNING_CERTIFICATES);
                signatures = pi.signingInfo != null
                    ? (pi.signingInfo.hasMultipleSigners() ? pi.signingInfo.getApkContentsSigners() : pi.signingInfo.getSigningCertificateHistory())
                    : new Signature[0];
            } else {
                @SuppressWarnings("deprecation")
                PackageInfo pi = pm.getPackageInfo(ctx.getPackageName(), PackageManager.GET_SIGNATURES);
                signatures = pi.signatures != null ? pi.signatures : new Signature[0];
            }

            if (signatures != null) {
                MessageDigest md = MessageDigest.getInstance("SHA-256");
                for (Signature sig : signatures) {
                    byte[] digest = md.digest(sig.toByteArray());
                    StringBuilder hex = new StringBuilder();
                    for (byte b : digest) {
                        hex.append(String.format("%02x", b));
                    }
                    if (ALLOWED_SHA256.contains(hex.toString())) {
                        signatureValid = true;
                        break;
                    }
                }
            }
        } catch (Exception ignored) {
            signatureValid = false;
        }

        ret.put("packageValid", packageValid);
        ret.put("signatureValid", signatureValid || isDebuggable);
        ret.put("isDebuggable", isDebuggable);
        ret.put("hookDetected", hookDetected);
        ret.put("trusted", packageValid && (signatureValid || isDebuggable) && !hookDetected);
        call.resolve(ret);
    }

    private boolean hasHookFramework() {
        String[] knownHooks = new String[] {
            "de.robv.android.xposed.XposedBridge",
            "com.saurik.substrate.MS"
        };
        for (String cls : knownHooks) {
            try {
                Class.forName(cls);
                return true;
            } catch (ClassNotFoundException ignored) {}
        }
        return false;
    }
}
