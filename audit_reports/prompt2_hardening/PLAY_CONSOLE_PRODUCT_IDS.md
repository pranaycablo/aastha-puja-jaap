# Google Play Console Product IDs — Centralized Catalog

Source of truth: [playBillingConfig.ts](file:///d:/Hindu%20Zaap%20App/src/config/playBillingConfig.ts)

## Active Digital Products (Ready for Play Console Setup)

| Product ID | Play Type | Kind | Reference Price (INR) | Entitlement Key | Policy Status |
|---|---|---|---:|---|---|
| `aastha_pdf_basic_19` | `inapp` | Non-consumable | ₹19 | `entitlement_pdf_basic_19` | ✅ Eligible (PDF Report Export) |
| `aastha_pdf_detailed_54` | `inapp` | Non-consumable | ₹54 | `entitlement_pdf_detailed_54` | ✅ Eligible (Detailed Vedic Report PDF) |
| `aastha_pdf_complete_94` | `inapp` | Non-consumable | ₹94 | `entitlement_pdf_complete_94` | ✅ Eligible (Maha-Samhita PDF Report) |

## Policy-Gated Voluntary Dakshina Products (DISABLED in Play Store Build)

> Kept **disabled** (`PLAY_DAKSHINA_POLICY_ENABLED = false`) per Google Play Payments policy review. Do NOT disguise donations as digital goods.

| Product ID | Play Type | Kind | Reference Price (INR) | Policy Status |
|---|---|---|---:|---|
| `aastha_dakshina_5` | `inapp` | Consumable | ₹5 | ⛔ Disabled — Pending Play Policy Review |
| `aastha_dakshina_11` | `inapp` | Consumable | ₹11 | ⛔ Disabled — Pending Play Policy Review |
| `aastha_dakshina_21` | `inapp` | Consumable | ₹21 | ⛔ Disabled — Pending Play Policy Review |
| `aastha_dakshina_51` | `inapp` | Consumable | ₹51 | ⛔ Disabled — Pending Play Policy Review |
| `aastha_dakshina_111` | `inapp` | Consumable | ₹111 | ⛔ Disabled — Pending Play Policy Review |
| `aastha_dakshina_551` | `inapp` | Consumable | ₹551 | ⛔ Disabled — Pending Play Policy Review |
| `aastha_dakshina_1111` | `inapp` | Consumable | ₹1111 | ⛔ Disabled — Pending Play Policy Review |

> **Localized Pricing Note:** On Android devices inside Play Store builds, actual displayed prices should come from Google Play Billing `queryProductDetails` once products are active in Play Console.
