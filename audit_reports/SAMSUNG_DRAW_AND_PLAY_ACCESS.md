# Samsung rendering and Play access • 30 December 2026

**Hold release.** Test ads and legacy local QA signer. Installed SHA-256 verified on SM-A127F against 339C3721EF27E6883123FB0CBDA429450D5FACFE685C5C993B058F9E18F67357. No publishing or checkout.

## Repeated navigation

Reset Android gfxinfo before 16 taps (Home, Mantra, Jaap, Siddhi, Settings repeated, ending on Home), 600 ms between taps plus ADB overhead. Observed frames vary because tapping an already selected tab need not draw anything. These small app-window samples are not input-to-display latency.

| Warm run | Late frames | Median ms | p90 ms | p95 ms | p99 ms |
|---|---:|---:|---:|---:|---:|
| Original today | 28/34 | 26 | 93 | 117 | 133 |
| Stable tab viewport | 32/32 | 28 | 46 | 69 | 69 |
| Fade experiment, discarded | 124/179 | 30 | 36 | 48 | 57 |
| Stable viewport without extra press draw | 15/15 | 32 | 65 | 81 | 81 |

Kept the last configuration to minimize redundant work and reduce long frame times relative to baseline. All remaining navigation frames were late. The first pass after install was worse at 19/19 late and p95 700 ms. Home scrolling measured 19/354 late. IssueDrawCommandsStart to SwapBuffers remained 18–75 ms in the last 14 navigation samples. Further investigation requires separating WebView raster work, GPU scheduling and buffer waits.

## Coverage

61 app tests, TypeScript, 130 static UI checks, both Play fixture suites, test ad validation and Android build passed. Sampled Yoga on an intermediate build. Final device checks included name mantra, switching Aarti categories, spoken Ganesh Aarti playback and stop, empty restore and return home. No matching fatal or ANR errors in filtered app logs. Not exhaustive button, content, locale or paid-flow coverage.

## Play support request draft (not sent)

Please investigate Android Publisher API authorization for com.aasthapujajaap.app. The dedicated service account is active with app-specific financial data and order management access. OAuth and all three one-time product lookups previously returned success. Both purchases.products.get and purchases.productsv2.getproductpurchasev2 with a deliberately invalid test receipt returned HTTP 401 permissionDenied. Independently, purchases.voidedpurchases.list with maxResults=1 and fields=tokenPagination returned the same 401 without a receipt. Please check whether these app-level permissions are effective for the Purchases API and whether this package has a pending account or merchant setup requirement. No customer tokens are included.

Temporary probes removed. Worker 5ce02153-998e-4d2d-8e36-28fba1550ba9. Checkout stays disabled pending successful Publisher access, licensed checkout, delivery, restore, and refund tests.
