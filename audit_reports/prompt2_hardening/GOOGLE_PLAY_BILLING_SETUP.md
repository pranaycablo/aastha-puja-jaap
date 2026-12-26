# Google Play Billing Setup — Aastha : Puja Jaap

- **Application ID:** `com.aasthapujajaap.app`
- **Active Billing Library:** `com.android.billingclient:billing:8.0.0` (verified in `android/app/build.gradle`)
- **Native Capacitor Plugin:** `android/app/src/main/java/com/divyajaap/app/PlayBillingPlugin.java` (registered in `MainActivity.java`)
- **Single Source of Truth Config:** [playBillingConfig.ts](file:///d:/Hindu%20Zaap%20App/src/config/playBillingConfig.ts)
- **Service Adapter:** [playBillingService.ts](file:///d:/Hindu%20Zaap%20App/src/services/payment/playBillingService.ts)

## Play Store Channel Payment Policy
When built with `VITE_BUILD_CHANNEL=playstore` (default for `npm run build:test` / `npm run build:live` / `npm run build:playstore`):
1. **Google Play Billing is the ONLY active payment system.**
2. Razorpay, PayPal, direct UPI QR codes, and `RazorpayDemoModal` are gated OFF (`!isPlayStoreChannel()`).
3. All purchase attempts route through `src/config/playBillingConfig.ts` -> `src/services/payment/playBillingService.ts` -> native `PlayBillingPlugin.java`.
4. Voluntary **Dakshina** SKUs are **policy-gated OFF** (`PLAY_DAKSHINA_POLICY_ENABLED = false`) pending explicit owner confirmation of Google Play Payments policy eligibility (charitable donations must not be disguised as in-app digital goods).

## Server-Side Verification Status (Honest Report)
- Live Cloudflare Worker deployed at `https://aastha-puja-jaap-edge.nitya-jaap-app.workers.dev`.
- Currently `[ai]` binding is active; **`PAYMENT_KV` and `PAYMENT_LOCK_DO` bindings remain commented out in `backend/wrangler.toml`**.
- Before enabling live real-money purchases, configure:
  1. Google Play Developer API service account & `GOOGLE_PLAY_PACKAGE_NAME=com.aasthapujajaap.app`.
  2. Cloudflare KV / Durable Object bindings for replay protection and purchase token audit trail.
  3. Real-Time Developer Notifications (RTDN) Pub/Sub webhook for refund/revocation sync.

## Owner Setup Steps in Google Play Console
1. Upload an internal testing AAB (once owner approves final release build).
2. Create the 3 active non-consumable PDF report products listed in [PLAY_CONSOLE_PRODUCT_IDS.md](file:///d:/Hindu%20Zaap%20App/audit_reports/prompt2_hardening/PLAY_CONSOLE_PRODUCT_IDS.md).
3. Add License Testers under **Play Console → Setup → License testing**.
4. Test purchase, cancellation, pending transaction, already-owned recovery, and refund revocation on an internal test track without charging real money.
