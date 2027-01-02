# 16 — Google Play Billing Verification (Status Only)

**Date:** 2027-01-02
**Scope:** Read-only status audit. No payment, billing, Worker, or Play Console files were modified.

## Automated Checks (Live Executed 2027-01-02)
- `node scripts/check-play-worker.mjs` → **PASS** (exit 0: `PASS offline Publisher API verification fixtures`)
- `node scripts/check-play-billing.mjs` → **PASS** (exit 0: `PASS Play Billing mocked purchase and restore guards`)

## Source Configuration Observed (`src/config/playBillingConfig.ts`)
- Play Store channel rule: Google Play Billing is the only active payment system when `VITE_BUILD_CHANNEL=playstore`.
- `PLAY_DAKSHINA_POLICY_ENABLED = false` — voluntary Dakshina SKUs remain disabled pending owner policy confirmation.
- Eligible digital PDF SKUs configured:
  - `aastha_pdf_basic_19` (`non_consumable`, `inapp`, `₹19` ref)
  - `aastha_pdf_detailed_54` (`non_consumable`, `inapp`, `₹54` ref)
  - `aastha_pdf_complete_94` (`non_consumable`, `inapp`, `₹94` ref)
- Backend `backend/wrangler.toml`: `PLAY_VERIFICATION_ENABLED = "true"`, `PLAY_CHECKOUT_ENABLED = "false"`, `FREE_ONLY_MODE = "true"`.

## External Blocker (Open)
- **Case `2-6487000042223`:** Live Android Publisher API verification returns upstream `401 permissionDenied` (classified by Worker as `502 PLAY_PUBLISHER_ACCESS_DENIED`).
- Real Play Billing end-to-end purchase/acknowledge/restore verification is **BLOCKED** until Google Play Support / owner resolves service-account access in Play Console.
- Live checkout remains safely disabled (`PLAY_CHECKOUT_ENABLED = "false"`).
