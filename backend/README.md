# Aastha Puja Jaap — Backend Secret Isolation (Cloudflare Edge Worker)

यह `backend/` फ़ोल्डर ऐप के सभी संवेदनशील लॉजिक (HMAC टोकन साइनिंग, एंटी-क्लोनिंग सिग्नेचर वेरिफिकेशन, पर्चेज़ वैलिडेशन, और API प्रॉक्सी) को क्लाइंट APK से अलग (Isolate) रखने के लिए बनाया गया है, ताकि कोई भी APK डीकंपाइल करके या AI/LLM से कोड पढ़कर सीक्रेट कुंजियाँ (Secrets) न चुरा सके।

## मुख्य एंडपॉइंट्स
- `GET /api/config`: पब्लिक रनटाइम कॉन्फ़िगरेशन (बिना किसी सीक्रेट के)
- `POST /api/verify-integrity`: Android पैकेज (`com.divyajaap.app`), रिलीज़ सर्टिफिकेट SHA-256, डीबग व हुक जांच के बाद HMAC-SHA256 टोकन जारी करता है
- `POST /api/verify-purchase`: सर्वर-साइड पर्चेज़ वैलिडेशन और रसीद टोकन साइनिंग
- `GET /api/scripture?bookId=...&chapter=...`: ग्रंथ डेटा प्रॉक्सी
- `POST /api/translate`: सर्वर-साइड अनुवाद प्रॉक्सी

## डिप्लॉयमेंट (Deployment)
1. Cloudflare Wrangler लॉगिन करें:
   ```bash
   npx wrangler login
   ```
2. सर्वर सीक्रेट सेट करें (यह कभी Git में सेव नहीं होता):
   ```bash
   cd backend
   npx wrangler secret put APP_HMAC_SECRET
   ```
3. Worker डिप्लॉय करें:
   ```bash
   npx wrangler deploy
   ```

> **नोट:** यदि आप Google Play Console पर **Play App Signing** चालू करते हैं, तो Play Console से प्राप्त App Signing SHA-256 फ़िंगरप्रिंट को `backend/src/worker.js` के `ALLOWED_SHA256` और `android/app/src/main/java/com/divyajaap/app/SecurityGuardPlugin.java` में भी जोड़ें।
