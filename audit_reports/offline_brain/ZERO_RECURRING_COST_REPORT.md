# Zero Recurring Cost & Financial Liability Report

**Owner Policy:** Strictly `₹0` recurring infrastructure, inference, or API cost.

## Verified Configuration & Enforcement
| Guard | Value / Location | Status |
|---|---|---|
| `ENABLE_WORKERS_AI_INFERENCE` | `"false"` (`backend/wrangler.toml`, live Worker `19b3b0f7-c9aa-4ad3-8513-9c8e7f53db1f`) | ENFORCED |
| `AI_DAILY_MAX_REQUESTS` | `"0"` with `parseSafeDailyAiLimit()` (fixes `\|\| 250` bug) | ENFORCED |
| `FREE_ONLY_MODE` | `true` (cost guard reported live on `GET /api/config`) | ENFORCED |
| `ALLOW_PAID_API` / `ALLOW_PAID_INFERENCE` / `ALLOW_AUTOMATIC_UPGRADE` | `false` | ENFORCED |
| Offline Astronomy & Panchang | MIT `astronomy-engine@2.1.19` — 100% on-device | `₹0` |
| Static Translations | Pre-generated GitHub JSON packs (`public/data/translations/`, 36 SHA-256 verified Gita files) | `₹0` |
| AdMob Mode | `TEST` mode only (`scripts/check-admob-config.mjs`, all 7 official Google test IDs) | NO LIVE ADS |
| Android Billing | Google Play Billing only (`PLAY_DAKSHINA_POLICY_ENABLED = false`) | NO LIVE CHARGES |

## Honest Caveat
No code-level flag can guarantee infinite free cloud quota if a user switches on paid cloud inference later. Keep `ENABLE_WORKERS_AI_INFERENCE = "false"` and rely on on-device computation + static GitHub content packs.
