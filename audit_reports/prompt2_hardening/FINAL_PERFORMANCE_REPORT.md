# Final Performance Report — Aastha : Puja Jaap

- **Date:** 2026-12-26
- **Architecture:** Cloud-slim APK with on-demand GitHub Raw CDN chapter/image loading & IndexedDB caching

## Verified Artifact & Build Metrics
| Metric | Measured Value |
|---|---|
| Previous Signed Release APK (on disk, not rebuilt per Override) | `26,408,832` bytes (~25.19 MB) |
| Previous Signed Release AAB (on disk, not rebuilt per Override) | `26,222,994` bytes (~25.01 MB) |
| Vite Production Bundle (`vite.config.ts`) | `pruneCloudChaptersPlugin()` excludes `chapter_2+`, heavy `mandirs/` & `deity_vigrahas/`, unused root PNGs |
| Automated Test Suite (`scripts/run-tests.mjs`) | 48/48 PASS |
| Translator Service Test Suite (`services/aastha-translator`) | PASS (`319.28ms`) |
| Corpus Size (Cloud, NOT bundled in APK) | `131,237,339` bytes across `77` books / `2,319` chapters / `207,007` verses |

## Performance Optimizations Verified
- Inline/in-feed ad architecture avoids floating WebView resize jitter and bottom bar overlap.
- `manualChunks` splits React (`v-r`), jsPDF/html2canvas (`v-p`), Lucide (`v-i`), QRCode (`v-q`), and Capacitor (`v-c`).
- `esbuild` strips `console`/`debugger` and minifies identifiers/whitespace/syntax in production builds.
