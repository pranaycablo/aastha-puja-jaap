# Aastha 2.6.3 (9) • SM-A127F • 28 Dec 2026

**Decision — hold production.** In-place local QA install with test ads. SHA-256 of both the installed base APK and local artifact was `E33F862C7B5C3A837967B0EB5C466B2B7E1F7FE20154DAF64E0097AE5742F69B`.

|16 bottom-bar taps per run|Late Android frames|Median ms|p90 ms|p95 ms|
|---|---:|---:|---:|---:|
|Before changes|36/37|57|150|150|
|Discarded deferred navigation experiment|43/43|36|200|400|
|Current QA, first run|27/33|27|121|250|
|Current QA, repeat|30/32|34|105|150|

Run `scripts/samsung-nav-check.ps1` from the project root with just this device attached, the app in front, keyboard closed and all five tabs visible. The 10% target failed twice. These short gfxinfo samples count rendered frames, not taps or complete WebView interactions. Repeat with a longer device trace before release.

The 16 home destinations opened on device, including Kundali on a repeat after a missed selector. No matching fatal, ANR, missing chunk or uncaught type/reference error was found in the sampled app log. Cold launch was 1650 ms. First voice probe was inconclusive. Repeat recorded Google speech playback start and stop. Pronunciation, complete subflows, all translations, unlimited free operation and Play-distributed signing are unverified.

Play Console accepted the upload certificate reset for processing and displayed 30 December 2026 at 19:44 as the effective time. Verify the active upload certificate before building a Play bundle. No publication.
