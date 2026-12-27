# Birth Time UI Validation

All `|| '12:00'` silent fallbacks removed and guarded by automated test assertions in `scripts/run-tests.mjs`:
- `src/components/KundaliSamadhanModal.tsx` (lines 159, 202, 263) -> `''`
- `src/utils/dailyRashifalEngine.ts` (line 441) -> `''`
- `src/utils/hastRekhaEngine.ts` (line 448) -> `''`
- `src/utils/vedicReportPdfEngine.ts` (line 139) -> `''`

When birth time is unknown, `kundaliEngine.ts` sets `birthTimeKnown: false`, `lagnaNumber: 0`, `lagnaSign: 'जन्म समय अज्ञात — लग्न अनिश्चित'`, and `houses: []`.
