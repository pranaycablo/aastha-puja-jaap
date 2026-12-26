# Permanent Shared Translation Database

This directory stores batch-exported, validated, language-specific scripture translations produced by `services/aastha-translator/` (`POST /v1/cache/export`).

- Organized by language code (`hi/`, `en/`, `bn/`, `ta/`, `te/`, `mr/`, `gu/`, `kn/`, `ml/`, `or/`, `as/`, `ne/`, `mai/`, `kok/`, `pa/`, `sa/`).
- Each file is keyed by `bookId:chapterId:verseId:sourceLanguage:targetLanguage:sourceContentHash:modelVersion:glossaryVersion:translationVersion`.
- Never write a Git commit per user click; publish eligible reviewed entries in controlled batches.
- Every record preserves its exact `verificationStatus` (`SOURCE_VERIFIED`, `HUMAN_REVIEWED`, or `MACHINE_TRANSLATED_UNVERIFIED`).
