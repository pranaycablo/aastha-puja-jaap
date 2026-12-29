# Aastha Play connection and Samsung FrameTimeline • 29 December 2026

Release decision **HOLD**. Local QA only, legacy signer, TEST ads, 2.6.3 (9).
Samsung SM-A127F installed APK matched SHA-256 D3E5A01424C4868E49078C25952B711BA94DFD565B8C333BCDB49F19DBFB32F8.

## Measurements

Android Perfetto actual frame timeline, filtered to Aastha, 16 bottom navigation taps per run.

| Run | On time | App deadline only | Buffer stuffing only | Both |
|---|---:|---:|---:|---:|
| Before | 5 | 19 | 11 | 12 |
| Inert clipped tabs | 8 | 20 | 11 | 1 |

Late presentation changed from 42/47 to 32/40. This is still above the 10% target. Android gfxinfo separately reported 38/40 janky frames on the latter run. The measures differ. The trial reduced simultaneous deadline and queue problems but did not establish smooth navigation. A full render-thread and WebView trace and further device work are required. USB was subsequently disconnected.

TypeScript, 61 app tests, 130 static UI checks, test ads, both offline Play suites and APK assembly passed. Browser preview opened 16 entry screens and exercised 56 additional taps for layout failures and 15 tab selections. No claim of complete button or audio coverage. Earlier audio samples were from previous builds.

## Payments

Dedicated service identity active only on the Aastha app in Play Console. Android Publisher API enabled. Private key stored via Cloudflare Secret, public certificate expires 29 December 2027. Rotate before expiry. No credential files included. No billing upgrade, real checkout or publishing performed.

Live OAuth succeeded and all three expected one-time product IDs returned HTTP 200 with active purchase options. A synthetic invalid token sent to purchases.products.get returned Google HTTP 401 permissionDenied. Worker returned 503 and did not grant access. Product listing alone does not prove receipt access. Last deployment 6af1afda-eb9f-46f2-89b7-cbbf349aabb8. Temporary probes removed.

Receipt checking enabled, checkout deliberately disabled. Client configuration continues to return playVerificationConfigured=false to block checkout on existing clients. The backend now records a grant before acknowledgement. Play report flows no longer rely solely on persisted local unlock flags. Test with licensed Play receipts, verify account binding, refunds, restores, SKU prices and report delivery before enabling checkout. Recheck upload key status before Play distribution.
