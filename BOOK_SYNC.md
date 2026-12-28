# Publishing books for the Aastha reader

Start from the current origin/main. Older clones may contain a retired signing key in their history. Never merge that history or force-push it back.

1. Use a stable lowercase book ID. Maintain public/data/scriptures/<bookId>/index.json with titleHi, titleEn, the sorted chapter numbers actually available, source and completion status. Use chapter_<number>.json with positive numbers and the existing sections or shlokas schema. Keep previously published IDs stable.
2. Record edition, source URL and reuse rights. Check omissions, duplicates, numbering and Sanskrit against that edition. Leave unavailable passages missing. Mark incomplete editions partial. Never label machine output as human reviewed.
3. Update matching translation packs and public/data/translations/manifest.json when translations change. Recheck source hashes against the corrected Sanskrit. Keep unreviewed text clearly labelled. A checksum does not certify meaning.
4. Run from the project root with Node 22.17+ or 24.

    node scripts/generate-content-manifest.mjs
    node scripts/check-book-sync.mjs
    npm test

5. Review the diff. Commit only the changed books, translation files, and their catalogs including public/data/content-manifest.json and public/data/content-version.json together. Push to main after checks pass. Do not include signing files, private screenshots, app binaries or unrelated work.
6. Verify the live version hash matches the local catalog. Open the reader, open the book list and check for updates. Confirm one changed and one unchanged chapter, including a previously cached one. Report counts and missing/review-pending chapters separately.

The reader checks when opened or resumed and when connectivity returns, using a six-hour cache. A manual check bypasses the timer. Offline reading uses bundled and previously saved material. Chapters download on demand. Extra books appear under Additional books. New UI, new data formats or app logic still require an app release.
