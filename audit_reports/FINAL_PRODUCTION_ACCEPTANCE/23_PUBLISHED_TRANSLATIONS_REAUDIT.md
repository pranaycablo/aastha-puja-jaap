# 23 — Published Translation Packs Verse-by-Verse Re-Audit

**Scope:** All `1,019` published translation packs on `main` (`509` Hindi + `510` English).
**Guard Engine:** Upgraded `scripts/translate-free-batch.py` (`ec3c68b`).

## Summary Counts
- **Packs audited:** 1019
- **Total verse records audited:** 217,639
- **Passed all automated guards:** 119,821 (55.05%)
- **Empty / missing meaning:** 0
- **Invalid script:** 2,026
- **Copied Sanskrit (untranslated):** 93,264
- **Repetition loop:** 10
- **Truncation:** 2,094
- **Missing speaker (`नारद उवाच`):** 1
- **Missing key proper name:** 420
- **Kinship inversion (father→mother):** 3

## Per-Language Breakdown
- **Hindi (`hi`):** 509 packs, 108,810 records, 13,082 pass (12.02%)
- **English (`en`):** 510 packs, 108,829 records, 106,739 pass (98.08%)

## Honest Disclaimer
Automated guards verify script integrity, non-copying, non-repetition, non-truncation, speaker tags, proper names, and father/mother inversion. **They do NOT guarantee 99%+ doctrinal or scholarly accuracy.** All 1,019 packs remain honestly labeled `SOURCE_BACKED_HUMAN_REVIEW_REQUIRED`.

## Sample Flagged Records (Max 25)
| Lang | Book | Chapter | Verse | Reason | Preview |
|---|---|---|---|---|---|
| `hi` | `gita_complete` | `chapter_2` | `33` | `missing_key_name` | और यदि तुम इस धर्मयुद्ध को स्वीकार नहीं करोगे,  तो स्वधर्म और कीर्ति को खोकर पाप को प्राप्त करोगे।। |
| `hi` | `gita_complete` | `chapter_3` | `1` | `missing_key_name` | हे जनार्दन  यदि आपको यह मान्य है कि कर्म से ज्ञान श्रेष्ठ है तो फिर हे केशव  आप मुझे इस भयंकर कर्म म |
| `hi` | `gita_complete` | `chapter_3` | `16` | `missing_key_name` | जो पुरुष यहाँ इस प्रकार प्रवर्तित हुए चक्र का अनुवर्तन नहीं करता हे पार्थ इंन्द्रियों में रमने वाला  |
| `hi` | `gita_complete` | `chapter_3` | `41` | `missing_key_name` | इसलिये, हे अर्जुन ! तुम पहले इन्द्रियों को वश में करके, ज्ञान और विज्ञान के नाशक इस कामरूप पापी को न |
| `hi` | `gita_complete` | `chapter_6` | `24` | `missing_key_name` | संकल्प से उत्पन्न समस्त कामनाओं को नि:शेष रूप से परित्याग कर मन के द्वारा इन्द्रिय समुदाय को सब ओर स |
| `hi` | `gita_complete` | `chapter_6` | `33` | `missing_key_name` | अर्जुन ने कहा --  हे मधुसूदन ! जो यह साम्य योग आपने कहा, मैं मन के चंचल होने से इसकी चिरस्थायी स्थित |
| `hi` | `gita_complete` | `chapter_7` | `5` | `missing_key_name` | हे महाबाहो ! यह अपरा प्रकृति है। इससे भिन्न मेरी जीवरूपी पराप्रकृति को जानो, जिससे यह जगत् धारण किया |
| `hi` | `gita_complete` | `chapter_7` | `29` | `missing_key_name` | जो मेरे शरणागत होकर जरा और मरण से मुक्ति पाने के लिए यत्न करते हैं, वे पुरुष उस ब्रह्म को, सम्पूर्ण  |
| `hi` | `gita_complete` | `chapter_9` | `8` | `missing_key_name` | प्रकृति को अपने वश में करके (अर्थात् उसे चेतनता प्रदान कर) स्वभाव के वश से परतन्त्र (अवश) हुए इस सम् |
| `hi` | `gita_complete` | `chapter_10` | `25` | `missing_key_name` | मैं महर्षियों में भृगु और वाणी (शब्दों) में एकाक्षर ओंकार हूँ। मैं यज्ञों में जपयज्ञ और स्थावरों (अच |
| `hi` | `gita_complete` | `chapter_12` | `4` | `missing_key_name` | इन्द्रिय समुदाय को सम्यक् प्रकार से नियमित करके, सर्वत्र समभाव वाले, भूतमात्र के हित में रत वे भक्त  |
| `hi` | `gita_complete` | `chapter_15` | `8` | `missing_key_name` | जब (देहादि का) ईश्वर (जीव) (एक शरीर से) उत्क्रमण करता है, तब इन (इन्द्रियों और मन) को ग्रहण कर अन्य  |
| `hi` | `gita_complete` | `chapter_15` | `10` | `missing_key_name` | शरीर को त्यागते हुये, उसमें स्थित हुये अथवा (विषयों को) भोगते हुये, गुणों से समन्वित आत्मा को विमूढ़ |
| `hi` | `gita_complete` | `chapter_17` | `6` | `missing_key_name` | और शरीरस्थ भूतसमुदाय को तथा मुझ अन्तर्यामी को भी कृश करने वाले अर्थात् कष्ट पहुँचाने वाले जो अविवेकी |
| `hi` | `gita_complete` | `chapter_18` | `33` | `truncation` | सात्त्विकी है।। |
| `hi` | `gita_complete` | `chapter_18` | `54` | `missing_key_name` | ब्रह्मभूत (जो साधक ब्रह्म बन गया है), प्रसन्न मन वाला पुरुष न इच्छा करता है और न शोक, समस्त भूतों के |
| `hi` | `adhyatma_ramayana` | `chapter_1` | `10` | `missing_key_name` | आध्यात्मिक आनंद का स्रोत गंगा तीनों लोकों को पवित्र करती है। |
| `hi` | `adhyatma_ramayana` | `chapter_4` | `11` | `missing_key_name` | सैकड़ों जन्मों तक भी उन्हें न तो ज्ञान होगा और न ही मोक्ष।।51।।मैंने अपनी आत्मा के इस गुप्त हृदय से  |
| `hi` | `aditya_hridayam_stotra` | `chapter_4` | `1` | `missing_key_name` | सभी सुखी हों, सभी रोगमुक्त रहें, सभी मंगलमय घटनाओं के साक्षी बनें और कोई भी दुःख का भागी न बने। |
| `hi` | `agni_purana` | `chapter_4` | `19` | `missing_key_name` | तीन बार और सात बार सर्वशक्तिमान भगवान ने पृथ्वी को ताराविहीन किया, कुरुश्रेत्र में पांच कुंड बनाकर प |
| `hi` | `agni_purana` | `chapter_5` | `15` | `missing_key_name` | यह अग्नि-पुराण का पांचवां अध्याय है, जो महान पुराण की शुरुआत है, जिसका शीर्षक बालकांड का वर्णन है। |
| `hi` | `agni_purana` | `chapter_297` | `2` | `missing_key_name` | एक, दो, तीन, चार बीज, काले पहिये, पाँच अंग। गोपियों के प्रिय और सभी उद्देश्यों को पूरा करने वाले स्व |
| `hi` | `agni_purana` | `chapter_297` | `3` | `missing_key_name` | ॐ नमो भगवते रुद्राय प्रेतधिपतय गुत्वा गरज रोटरी मुता मुहा मुहि काटा गोल्डन मॉथ में प्रवेश करें रुद्र |
| `hi` | `agni_purana` | `chapter_319` | `8` | `missing_key_name` | बालों को कोनों से लाल रंग से भरें। द्वार आकाश की रेखाओं के बीच अंधेरे थे और इंद्र के हाथी की तरह 319 |
| `hi` | `agni_purana` | `chapter_340` | `4` | `copied_sanskrit` | लाजीया स्फुजसन्दर्भा नातिविस्फुरविग्राहा। परित्यक्तापि भूयोभिरुपचारैरुदाहृता ।। 340.4 ।। |
