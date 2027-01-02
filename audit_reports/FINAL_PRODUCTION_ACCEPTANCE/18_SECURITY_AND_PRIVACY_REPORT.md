# 18 — Security and Privacy Report

**Date:** 2027-01-02
**Scope:** Defensive static inspection of AndroidManifest, WebView/Capacitor config, Cloudflare Worker config, tracked sensitive files, and historical key notes. Zero secrets or tokens printed.

## Android Manifest (`android/app/src/main/AndroidManifest.xml`)
- `android:allowBackup="false"` — prevents automatic Android cloud backup of app data.
- `android:dataExtractionRules="@xml/data_extraction_rules"` — explicitly excludes `root`, `sharedpref`, and `database` from both `cloud-backup` and `device-transfer`.
- `android:networkSecurityConfig="@xml/network_security_config"` — sets `<base-config cleartextTrafficPermitted="false" />` (HTTPS-only).
- **Exported components:**
  - `.MainActivity` (`android:exported="true"`, `launchMode="singleTask"`) — required launcher activity.
  - `.AasthaPanchangWidgetProvider` (`android:exported="true"`) — required Android AppWidget broadcast receiver.
  - `androidx.core.content.FileProvider` (`android:exported="false"`, `grantUriPermissions="true"`) — properly non-exported.
- **Permissions declared:** `INTERNET`, `ACCESS_NETWORK_STATE`, `POST_NOTIFICATIONS`, `VIBRATE`, `RECORD_AUDIO`, `MODIFY_AUDIO_SETTINGS`. Camera & microphone marked `required="false"`.
- **AdMob App ID:** injected via Gradle `manifestPlaceholders` (`${admobAppId}`), defaulting to official TEST App ID.
- **Note (Build Hygiene):** `android/app/build.gradle` enables `minifyEnabled true` and `shrinkResources true` for release builds.

## WebView / Capacitor (`capacitor.config.ts`)
- `appId`: `com.aasthapujajaap.app`
- `webDir`: `dist`
- `server.androidScheme`: `https`
- `android.allowMixedContent`: `false`

## Backend / Worker Configuration (`backend/wrangler.toml`)
- `ALLOWED_PACKAGE = "com.aasthapujajaap.app"`, `APP_VERSION = "2.6.3"`
- `FREE_ONLY_MODE = "true"`, `PLAY_CHECKOUT_ENABLED = "false"`, `ALLOW_PAID_API = "false"`, `ALLOW_PAID_INFERENCE = "false"`, `ALLOW_AUTOMATIC_UPGRADE = "false"`, `ENABLE_WORKERS_AI_INFERENCE = "false"`, `AI_DAILY_MAX_REQUESTS = "0"`.
- Secrets (`RAZORPAY_*`, `APP_HMAC_SECRET`, `ALLOWED_ORIGINS`, `GOOGLE_PLAY_INTEGRITY_ACCESS_TOKEN`) are documented as `wrangler secret put` entries — **none** are stored in `wrangler.toml`.
- `PAYMENT_KV` and `PAYMENT_LOCK_DO` (Durable Object atomic replay lock) are bound.

## Git Tip Secret Hygiene
- Checked `git ls-files` for `*.jks`, `*.keystore`, `*.p12`, `*.pem`, `*.key`, `*.env`: **0 tracked files matched**.
- `npm test` (61/61) verified: `SecureStorage` tamper rejection, PDF HTML XSS blocking, path traversal blocking in `CloudScriptureLoader` and `CloudImageLoader`, exact CORS allowlisting, atomic DO replay locking, and expired token rejection.

## Historical Retired Signing Key Note (`BOOK_SYNC.md`)
- `BOOK_SYNC.md` line 3 explicitly warns: *"Older clones may contain a retired signing key in their history. Never merge that history or force-push it back."*
- Status: **OPEN (Owner Hygiene Action)** — confirm Google Play App Signing upload-key hygiene and ensure old clone histories are never merged or pushed.
