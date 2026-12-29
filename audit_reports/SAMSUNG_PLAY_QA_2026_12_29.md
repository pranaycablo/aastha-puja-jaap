# Samsung release candidate check • 29 Dec 2026

Decision: HOLD. QA only. Android 13 SM-A127F, Play channel, test ads, version 2.6.3 (9). In-place installation verified against the local QA signer. Device and local SHA-256 matched `E5E5A2696980C669A226FBF91977D347FE5B2A5D6CA53351E6807B5321250E83`. Do not distribute this local signing build.

## Tab performance

Android gfxinfo reset before each run. 16 bottom-nav taps, repeating Home, Mantra, Jaap, Siddhi, Settings, ending on Home. 600 ms pause plus foreground checks. Small app window samples, not a full WebView frame trace or input latency test.

| Build | Late / total | p50 ms | p90 ms | p95 ms | p99 ms |
|---|---:|---:|---:|---:|---:|
| Previous |32/37|40|250|300|750|
| Retained Siddhi and Settings, first run |48/51|32|105|250|700|
| Repeat |37/43|32|109|109|129|

Long frame durations improved in these samples. Late frame share remains far above 10%. Recheck using a system frame timeline and recorded input-to-paint timings before approval.

## Billing and infrastructure

- Restore on Samsung returned no restorable purchases. No checkout or real transaction. Mocked checks cover mismatched SKU, blank token, pending/cancelled responses and restore filtering. Run node scripts/check-play-billing.mjs.
- Fail closed for unmapped PDF amounts including 91, 97, 197 and 1970 INR. Confirm product mappings in Play Console and display Play localized prices before selling. Verify purchase tokens on the server before granting access and test paid restoration using a licensed Play tester. Backend /api/verify-purchase still has a test path and a 501 guard. KV and Durable Object bindings alone do not validate Play purchases.
- Deployed Worker 2a2d3a55-d917-41a2-a542-7e184850c5b9. Live config and version checked. No Workers AI binding, inference disabled, daily AI limit zero, payment bindings retained. Account-wide billing and million-user availability unverified.
- TypeScript, 61 app tests, 106 brain tests, 130 static UI checks, mocked Play guards, TEST ads checks and APK build passed. Browser preview exercised 16 tiles at 360px. These checks do not establish factual accuracy or test every modal.

## Device coverage

All 16 home entry screens opened and were visually sampled on device. Kundali needed a repeat locator pass. Other entries were palm guide, numerology, jaap, chalisa, books, Veda, aarti, mantra, name mantra, darshan, yantra, gems, Ayurveda, yoga and folk practices. Deep interactions, all languages and nested modals remain unverified. No personal screenshots are included.

Android TTS player start and stop observed for settings mantra preview (1.51 s) and aarti (13.67 s, manually stopped). This does not verify audible quality, correct wording or pronunciation.
