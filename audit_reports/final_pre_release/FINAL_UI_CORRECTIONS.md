# Final UI Corrections Summary

- **Date:** 2026-12-26
- **Commits:** `0e8ba1d` (Codex mobile audit fixes) + current pre-release mission

## Completed UI & UX Fixes
1. **Fullscreen Modal Layering (`SankalpOnboarding.tsx`, `AutoUpdateModal.tsx`):** Added `data-fullscreen-overlay="true"`, `z-[10050]` / `z-[10060]`, `role="dialog"`, `aria-modal="true"`, body scroll lock, and Escape handling. Verified via real headless Chrome screenshot ([after-onboarding-fixed-412x915.png](file:///d:/Hindu%20Zaap%20App/audit_reports/mobile-review-cd511a4/after/after-onboarding-fixed-412x915.png)).
2. **Update Version Alignment (`updateConfig.ts`):** Synced to `2.6.3` / `versionCode: 9` matching `package.json` and Gradle.
3. **DOB Label Conflict (`SankalpOnboarding.tsx`):** Removed conflicting hardcoded `(DD/MM/YYYY)` label.
4. **320px Tamil Promo Card Wrapping (`MantraSelectionPage.tsx`):** Added `min-w-0 flex-1`, `flex-wrap`, and `break-words` so action pills never clip off narrow cards.
5. **Siddhi Empty Name Heading (`SiddhiStatsPage.tsx`):** Neutral fallback `"साधक का साधना विवरण"` / `"Sadhana Record"`.
6. **Narrow Tamil Header (`Header.tsx`):** Responsive brand sizing (`text-[16px] sm:text-[19px]`) and tighter mobile gaps.
7. **Restore Purchases UI (`SadhanaSetupPage.tsx`):** Added Play Store channel-gated **Restore Purchases (`खरीद पुनर्स्थापित करें`)** card wired directly to `restorePlayPurchases()` with accessible `44px+` touch target and honest status feedback.

## Still Open (Honest Scope)
- Compact first-viewport Jaap counter redesign (optional expandable guidance panel above the mala) — deferred so existing working Jaap UX is not destabilized before owner review.
- Human-reviewed message catalogs for all 16 regional languages (replacing remaining transliterated UI strings).
