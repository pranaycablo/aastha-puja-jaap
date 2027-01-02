# 21 — External Blockers (Owner / Third-Party Action Required)

**Date:** 2027-01-02

Only genuinely external or owner-side blockers are listed below:

1. **Google Play Billing Publisher Access (`BLOCKED` — P0)**
   - Support case **`2-6487000042223`**: live Android Publisher API calls return `401 permissionDenied` (Worker returns `502 PLAY_PUBLISHER_ACCESS_DENIED`).
   - Required action: Owner / Google Play Support must grant Play Console service-account financial/API access before enabling `PLAY_CHECKOUT_ENABLED`.

2. **Production AdMob IDs (`BLOCKED` — P1)**
   - App is safely locked to Google Official `TEST` IDs (`ca-app-pub-3940256099942544~3347511713`).
   - Required action: Owner must supply verified production `VITE_ADMOB_*` IDs and build via `npm run build:live` for production release.

3. **Human Review of Scripture Translations & Source-Flagged Chapters (`PARTIAL` — P1)**
   - `python scripts/check-translation-guards.py` reports **`321` chapters requiring source review** out of `3,147` chapters.
   - Regional translation drafts reside on `review/indictrans2-*` branches and are intentionally excluded from `main` until human review.

4. **Voluntary Dakshina Play Payments Policy Confirmation (`OPEN` — P1)**
   - `PLAY_DAKSHINA_POLICY_ENABLED = false` in `src/config/playBillingConfig.ts` pending owner confirmation that voluntary donations comply with Google Play Payments policy.

5. **Historical Retired Signing Key Hygiene (`OWNER ACTION` — P1)**
   - Per `BOOK_SYNC.md` line 3, older clones contained a retired signing key in history. Current tip has `0` tracked key/env files.
   - Required action: Never merge/force-push legacy history; confirm Google Play App Signing upload-key hygiene.

6. **Cloudflare Worker Redeploy (Owner Action)**
   - Commit `41ad81b` removed the unofficial Google GTX fallback from `backend/src/worker.js` under `FREE_ONLY_MODE`; owner must confirm live Worker deployment matches `main`.

7. **Samsung SM-A127F Rendering Performance Target (Open Engineering / Hardware Gate — P0)**
   - Local QA APK `83604191...` is measurable on device with `0` crashes/ANRs, but warmed 60 Hz bottom-bar transitions remain above the `< 10%` janky frame target (`15/15` late frames).
