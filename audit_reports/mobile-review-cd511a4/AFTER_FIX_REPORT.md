# Mobile Review Fix Report (`cd511a4` → current)

- **Date:** 2026-12-26
- **Scope:** Executed applicable fixes from [AUDIT.md](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/AUDIT.md) and [ANTIGRAVITY.md](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/ANTIGRAVITY.md).
- **Constraints honored:** Google Play Billing only in Play Store / Android channel, AdMob TEST mode only, NO final release APK/AAB generated.

## Fixes Applied & Verified
| Issue from Codex Audit | Fix Applied | File(s) |
|---|---|---|
| Update popup fired for `v2.6.3` on `v2.6.3` (`updateConfig` was `2.6.2/8`) | Aligned `APP_CURRENT_VERSION` & `DEFAULT_ONLINE_MANIFEST` to **`2.6.3` / `versionCode: 9`** matching `package.json` & Gradle | `src/config/updateConfig.ts` |
| First-run logo clipped under Header (`review-start.png`) & tabs clickable through modals (`review-tab.png`) | Added `z-[10050]` / `z-[10060]`, `role="dialog"`, `aria-modal="true"`, **`data-fullscreen-overlay="true"`** (bypasses `index.css` chrome clamp), body scroll lock, and Escape handling | `src/components/SankalpOnboarding.tsx`, `src/components/AutoUpdateModal.tsx` |
| DOB label `(DD/MM/YYYY)` conflicted with browser `mm/dd/yyyy` (`review-next.png`) | Removed misleading hardcoded `(DD/MM/YYYY)` from label | `src/components/SankalpOnboarding.tsx` |
| Tamil/320px promo cards clipped right-edge action pills (`auditSmall.png`) | Added `min-w-0 flex-1`, `flex-wrap`, and `break-words` to both promo cards and Selected Mantras row | `src/components/MantraSelectionPage.tsx` |
| Empty user name produced incomplete `" का साधना विवरण"` heading (`audit3.png`) | Added neutral fallback `"साधक का साधना विवरण"` / `"Sadhana Record"` | `src/components/SiddhiStatsPage.tsx` |
| Narrow Tamil Header truncated brand (`auditReload.png`) | Tightened mobile padding/gap and responsive title size (`text-[16px] sm:text-[19px]`) | `src/components/Header.tsx` |
| `buildChannel` defaulted to `direct` when unset | Enforced `'playstore'` automatically on native Android even when `VITE_BUILD_CHANNEL` is unset | `src/config/buildChannel.ts` |
| `admobConfig` had embedded live defaults & legacy `false` could override `TEST` | Removed all embedded live defaults; explicit `VITE_ADMOB_MODE=TEST` now always wins; `LIVE` fails closed without owner-supplied env vars | `src/config/admobConfig.ts` |
| Regression coverage | Added Test #49 locking version alignment, modal fullscreen layering, DOB label, Siddhi fallback, AdMob fail-closed, and Dakshina policy gate | `scripts/run-tests.mjs` |

## Actual Verification Runs
- `npm run ads:check` (`mode=TEST`): **PASS** (7 Official Google Test IDs)
- `node scripts/check-admob-config.mjs --mode=LIVE` (no env vars): **PASS (properly failed closed, exit 1)**
- `npx tsc --noEmit`: **PASS (`exit 0`)**
- `npm test`: **PASS (`ALL 49 TESTS PASSED`)**
- `npm run build:test`: **PASS (`2,166` modules, `24.12s`)**

## Before vs After Screenshots
- **Before (Codex):** [review-start.png](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/review-start.png) (logo clipped under orange Header)
- **After (Chrome headless on fresh `dist/`):** [after-onboarding-fixed-412x915.png](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/after/after-onboarding-fixed-412x915.png) (full-screen blurred overlay covers Header & BottomNavBar; logo 100% visible & centered)
- **Intermediate verification (before `data-fullscreen-overlay` fix):** [after-onboarding-360x780.png](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/after/after-onboarding-360x780.png), [after-onboarding-320x640.png](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/after/after-onboarding-320x640.png)

> Note: On Windows desktop headless Chrome, minimum window width clamping crops the right edge slightly in `--window-size=412,915` static captures; device/DevTools mobile emulation should still verify 320/360/390/412px Tamil promo cards and Jaap counter.

## Remaining Release Blockers (Honest Status)
1. **Play Billing server verification (`/api/verify-purchase`) & `restorePlayPurchases` UI caller:** `backend/src/worker.js` still needs live `PAYMENT_KV` / `PAYMENT_LOCK_DO` + Google Play Developer API credentials; UI restore button & Play test track verification remain open.
2. **Translator endpoint contract:** `aasthaTranslationClient.ts` expects `/v1/translate/page` while Worker exposes `/api/translate` (separate adapter/mapping needed).
3. **16-language reviewed UI catalogs:** Replacing remaining transliterated UI strings with reviewed human-quality locale strings across all 16 languages remains an ongoing content task.
4. **Device-only checks:** ADB device lifecycle, real AdMob test impressions, audio, notifications, PDF save/share, and Play Billing purchase flows are **NOT TESTED** until the final APK/AAB build is authorized.
