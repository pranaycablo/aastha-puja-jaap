# Samsung retest and Play verification • 29 December 2026

**Release held.** Local Samsung QA build, test ads, legacy local signer, Play channel, 2.6.3 (9). Do not distribute. Installation and device SHA-256 matched `B86FFA25588AF7574A1078E761A2379631E76D891AC0ED64AFE976C2634D5866`. Launch time reported by Android was 1769 ms. Not a time-to-interactive measurement.

## Frame observations

Android gfxinfo reset for each sequence of 16 bottom navigation taps approximately 600 ms apart excluding foreground checks and ADB overhead. Small app-window samples, not a measurement of every Chromium compositor frame.

| Sample | Missed / rendered | p50 | p90 | p95 | p99 |
|---|---:|---:|---:|---:|---:|
| Earlier installed build, warm |30/32|38|105|121|133|
| No pressed feedback, warm (discarded) |15/15|73|113|117|117|
| Retained layout, first run after install |40/46|42|93|250|750|
| Retained layout, repeat |40/47|42|101|105|117|

Times in ms. Repeat p95 improved, median regressed slightly and misses remain above target. Keep performance open. Check input-to-presentation with a system trace on a Play-signed build. Do not infer smoothness from unit tests.

## Payment

Worker 26cf6603-ac13-4402-bddf-31f0726fc50f deployed with existing bindings, paid inference off. Live config returned playVerificationConfigured=false. The QA client blocks checkout while verification is disabled. Old installations lack this preflight. No real transaction made.

The verifier checks the package-specific Android Publisher API for an allowlisted product, purchase state and consumption state. Client requires a matching positive response before returning success. Verified restores are rechecked on report selection. Native price guard rejects a default offer that differs from expected INR or SKU. The configured catalog does not cover all displayed prices. No substitution for unavailable tiers.

### Release dependencies

- Use a dedicated service account with access to this app in Play Console and Android Publisher API enabled. Keep JSON only in Worker secret PLAY_SERVICE_ACCOUNT_JSON. Do not commit or paste it into chat. The opt-in flag PLAY_VERIFICATION_ENABLED must be the string true in the intended environment. Prove the integration in a controlled tester environment before live enablement. Configuration presence alone does not prove Google authorization.
- Align PDF tiers, SKU ownership semantics and localized prices. Move native acknowledgement after server verification and durable grant. Bind entitlements to the intended user and handle refunds, replay and account switches before enabling production. Restore session state is in memory only.
- Exercise a licensed tester checkout, pending, cancellation, refund, offline retry, existing purchase and restore on the Play-distributed version. Offline fixtures are not Google responses.
- Confirm new signing certificate before the next Play upload. No publishing or paid service activation performed.

## Checks

TypeScript, 61 app tests, 106 brain cases, 130 static UI checks, test ad configuration, APK assemble and both billing fixture suites passed. Reproduce offline billing tests with `node scripts/check-play-billing.mjs` and `node scripts/check-play-worker.mjs`. Mobile-size browser preview opened 16 entries and checked 56 extra taps for blank body or horizontal overflow. Initial unnamed close controls in four views fixed and rescanned. This is not exhaustive semantic, accessibility or localization coverage.

## Device evidence and final guide correction

All 16 home entry screens were opened on the above QA build. Kundali required a repeat locator pass. Restore returned no eligible purchases. Widget guide opened. Internal playback samples of the mantra on an earlier trial build and spoken aarti on the above build were audible. Aarti stopped after returning home. No raw captures or user data included. The preview separately completed 15 nav selections with no observed Worker requests or page errors.

Hand gesture guide title and footer were obscured by app bars. Added dialog positioning, close label and bounded inner height. Final in-place QA APK SHA-256 `7738C34BBDEF57F216209BB03FE563102F720D9EB11EACCA40F643DC2CAC9196` verified on device. Cold Android launch 2361 ms. Rechecked the guide, its five tabs and return flow on this build. Title, close button and return action visible. Latest 16-tap run had 38/45 late frames (84.44%), p50/90/95/99 of 38/101/150/450 ms. The full entry sweep preceded this isolated guide fix. Tests do not cover every nested control, language, audio item, data mutation or paid flow.
