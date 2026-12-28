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

    private static final String EXPECTED_PACKAGE = "com.aasthapujajaap.app";
    // Play distribution certificates only. Direct QA installs use a separate trust list.
    private static final List<String> ALLOWED_SHA256 = BuildConfig.LOCAL_SIGNING_QA
        ? Arrays.asList("88afd0ec267b0f4dcf568c57f73d597c2375e4aba7c3f84afdc4a09d377836bf")
        : Arrays.asList(
            "37a587e53d3dcbe557270bc03e97fb333dc0c4fddcbdb78391d4825cb7c0cf9d",
            "e61e5f667bdec8a5a0d494e78fe425689857d4c5c5ee9446ecb3d589e0bac94c",
            "543de261cc157de12e1efb01a6c39f2d1b0d8455e41cee20b273a234ed552c6b"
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
        ret.put("signatureValid", signatureValid);
        ret.put("isDebuggable", isDebuggable);
        ret.put("hookDetected", hookDetected);
        ret.put("trusted", packageValid && signatureValid && !isDebuggable && !hookDetected);
        call.resolve(ret);
    }

    private boolean hasHookFramework() {
        String[] knownHooks = new String[] {
            "de.robv.android.xposed.XposedBridge",
            "com.saurik.substrate.MS",
            "org.lsposed.lspd.core.Startup",
            "re.frida.Server"
        };
        for (String cls : knownHooks) {
            try {
                Class.forName(cls);
                return true;
            } catch (ClassNotFoundException ignored) {}
        }
        try (java.io.BufferedReader br = new java.io.BufferedReader(new java.io.FileReader("/proc/self/maps"))) {
            String line;
            while ((line = br.readLine()) != null) {
                String lower = line.toLowerCase();
                if (lower.contains("frida") || lower.contains("xposed") || lower.contains("lsposed") || lower.contains("magisk")) {
                    return true;
                }
            }
        } catch (Exception ignored) {}
        return false;
    }
}
