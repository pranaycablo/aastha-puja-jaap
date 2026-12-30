# Samsung navigation and Play receipt verification — 30 December 2026

Release held. SM-A127F, Android 13. Local QA signer and test ads. The installed APK matched SHA-256 65A13AD2FCCBAFDB6AF390E070A32F157B343030D77D0C37AF2F6ABE5607F22E.

## Measurements

Android gfxinfo reset immediately before each sequence. Each navigation pass used 16 bottom-bar taps with 600 ms sleep plus ADB overhead. Percentiles are milliseconds. These are small app-window samples, not direct input latency.

| Sample | Late / total | Median | P90 | P95 | P99 |
|---|---:|---:|---:|---:|---:|
| Earlier APK, 6 home scrolls |12/369|16|22|22|31|
| Earlier APK, navigation |33/37|38|117|150|650|
| Cached home and mantra pages, first navigation |38/39|42|300|350|750|
| Cached home and mantra pages, repeat navigation |33/38|23|105|113|121|

The new build stabilizes event callbacks without retaining outdated profile or selection values. Repeat median improved in this sample, but 32 slow draw submissions persisted and missed frame count did not improve. No claim of a smoothness fix.

## Play

Both Google products and productsv2 lookups returned 401 permissionDenied for the synthetic invalid token. No valid receipt was available. Worker 333cff61-1924-4d1f-82f8-d3b9abb48d3c now distinguishes upstream access failure (502 PLAY_PUBLISHER_ACCESS_DENIED) from other unavailability (503). Only stale cached credentials with an authentication error trigger a single refresh. No access granted on either error. Live negative test confirmed the new classification. Successful access remains unverified. No checkout, refund, grant or publication was initiated.

## Coverage

Earlier APK tested language, service, notification and profile screens, weekly history, goals, backup view, Play restore (empty) and sampled spoken Chalisa. Updated APK tested five-tab navigation, mantra catalogue, name mantra, custom mantra and Gita reader with an audible Hindi sample and verified playback stop. Audio samples removed. No relevant crash in filtered process logs. No exhaustive button, locale, audio or paid-flow coverage. TypeScript, 61 app tests, 130 static UI checks, billing and Worker fixtures, test ads and APK build passed.
