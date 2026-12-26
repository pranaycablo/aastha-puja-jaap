# आस्था : पूजा जाप — AdMob Single Config Guide (एक ही जगह से Ads बदलने की सरल गाइड)

> **वर्तमान स्थिति:** अभी ऐप में **100% Google Official TEST Ads** चालू हैं। कोई भी Live Ad अभी सक्रिय नहीं किया गया है।

---

## 1. सबसे जरूरी नियम
आपको पूरे ऐप में बार-बार अलग-अलग फाइलें ढूँढने या बदलने की **कोई ज़रूरत नहीं है**।
सभी विज्ञापन (Banner, Adaptive Banner, Native, Interstitial, Rewarded, Rewarded Interstitial, App Open) केवल **एक ही मुख्य फाइल** से कंट्रोल होते हैं:

- **`src/config/admobConfig.ts`**

`AndroidManifest.xml` और `android/app/build.gradle` भी इसी से जुड़ा `manifestPlaceholders.admobAppId` इस्तेमाल करते हैं।

---

## 2. अभी कौन-से TEST IDs सक्रिय हैं? (Official Google Android Test IDs)

| विज्ञापन प्रकार | Google Official Test ID |
|---|---|
| App ID | `ca-app-pub-3940256099942544~3347511713` |
| Banner | `ca-app-pub-3940256099942544/6300978111` |
| Adaptive Banner | `ca-app-pub-3940256099942544/9214589741` |
| Native Advanced | `ca-app-pub-3940256099942544/2247696110` |
| Rewarded Video | `ca-app-pub-3940256099942544/5224354917` |
| Rewarded Interstitial | `ca-app-pub-3940256099942544/5354046379` |
| Interstitial | `ca-app-pub-3940256099942544/1033173712` |
| App Open | `ca-app-pub-3940256099942544/9257395921` |

---

## 3. भविष्य में LIVE Ads कैसे चालू करें? (सिर्फ 4 आसान स्टेप)

### स्टेप 1: केवल `src/config/admobConfig.ts` खोलें
`USER_PRODUCTION_AD_UNITS` सेक्शन में अपने असली Google AdMob IDs भरें (या अपडेट करें)।
> **सुरक्षा नियम:** केवल ID लिख देने से LIVE Ads अपने आप **चालू नहीं होंगे**।

### स्टेप 2: IDs की जाँच (Validation) करें
टर्मिनल में यह कमांड चलाएँ:
```powershell
npm run ads:check -- --mode=LIVE
```
अगर कोई भी ज़रूरी ID गलत या Test ID रह गई हो, तो यह कमांड तुरंत लाल निशान (`FAILED`) दिखाकर बिल्ड रोक देगा।

### स्टेप 3: AndroidManifest App ID सेट करें
Android release build करते समय `AAS_ADMOB_APP_ID` सेट करें (उदाहरण के लिए CI या लोकल एनवायरनमेंट में):
```powershell
$env:AAS_ADMOB_APP_ID = (node scripts/check-admob-config.mjs --mode=LIVE --print-app-id)
```

### स्टेप 4: LIVE वेब बिल्ड और Android Sync करें
```powershell
npm run build:live
npx cap sync android
```
इसके बाद अधिकृत साइन किया हुआ APK/AAB बिल्ड करें।

---

## 4. वापस TEST मोड पर लौटने का कमांड
```powershell
npm run ads:check
npm run build:test
```

## 5. No-Ad Zone सुरक्षा
जप, पूजा, आरती, चालीसा पाठ, और मंदिर दर्शन के दौरान विज्ञापन (`src/utils/adBrain.ts` व `AD_PLACEMENT_RULES`) कभी नहीं दिखाई देते।
