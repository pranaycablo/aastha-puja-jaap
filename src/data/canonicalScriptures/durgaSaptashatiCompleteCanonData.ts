/**
 * durgaSaptashatiCompleteCanonData.ts
 * श्री दुर्गा सप्तशती — सम्पूर्ण चण्डी पाठ एवं सिद्ध स्तोत्र
 * १. देवी कवचम्, २. अर्गला स्तोत्रम्, ३. कीलक स्तोत्रम्, ४. मधु-कैटभ वध,
 * ५. देवी प्राकट्य, ६. महिषासुर मर्दिनी, ७. अपराजिता स्तुति, ८. नारायणी स्तुति, ९. सिद्ध कुञ्जिका
 */

import { ScriptureBook, createSectionBlock } from './scriptureBase';

export const DURGA_SAPTASHATI_BOOK: ScriptureBook = {
  id: 'durga_saptashati',
  titleHi: 'श्री दुर्गा सप्तशती (चयनित चण्डी पाठ व कवच-अर्गला-कीलक)',
  titleEn: 'Sri Durga Saptashati (Selected Chandi Path)',
  categoryKey: 'stotras',
  categoryNameHi: 'प्रमुख स्तोत्र एवं नित्य पाठ',
  categoryNameEn: 'Devotional Texts & Stotras',
  icon: '🔱',
  badge: '९ प्रमुख खण्ड व स्तोत्र • कवच, अर्गला, कीलक व कुञ्जिका',
  totalChaptersCount: 9,
  totalVersesEstimate: '५४ चयनित श्लोक व स्तोत्र',
  descriptionHi: 'मार्कण्डेय पुराण का अमर अंश। आदिशक्ति माँ दुर्गा द्वारा महिषासुर, शुम्भ-निशुम्भ व मधु-कैटभ के वध की पावन कथा व सुरक्षा कवच।',
  descriptionEn: 'The foremost Shakta scripture from Markandeya Purana glorifying the cosmic victory and boundless protection of the Divine Mother.',
  accentGradient: 'from-rose-700 via-red-600 to-amber-600',
  chapters: [
    {
      chapterIndex: 1,
      chapterTitleHi: "१. पावन देवी कवचम् (ब्रह्मदेव कृत)",
      chapterTitleEn: "1. Devi Kavacham (Cosmic Armor of Divine Mother)",
      totalVersesText: "9 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 9,
          'खण्ड 1: मन्त्र 1 से 9',
          'Section 1: Verses 1 - 9',
          "ब्रह्मा जी द्वारा मार्कण्डेय मुनि को दिया गया परम गोपनीय देवी कवच। नवदुर्गाओं के स्मरण से दसों दिशाओं व संपूर्ण शरीर की रक्षा।",
          "The supreme protective armor imparted by Lord Brahma to Sage Markandeya invoking the nine forms of Durga.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "ॐ अस्य श्रीचण्डीकवचस्य ब्रह्मा ऋषिः, अनुष्टुप् छन्दः, चामुण्डा देवता, अङ्गन्यासोक्तमातरो बीजम्, दिग्बन्धदेवतास्तत्त्वम्, श्रीजगदम्बाप्रीत्यर्थे सप्तशतीपाठाङ्गत्वेन जपे विनियोगः।\nॐ नमश्चण्डिकायै।",
                    "hindi": "श्री चण्डी कवच के ब्रह्मा ऋषि हैं, अनुष्टुप् छन्द है, चामुण्डा देवी हैं। श्री जगदम्बा की प्रसन्नता हेतु कवच पाठ का विनियोग किया जाता है। भगवती चण्डिका को सादर नमस्कार है।",
                    "english": "For the sacred Chandi Kavacham, Brahma is the Rishi, Anushtup is the meter, and Chamunda is the presiding Deity. Salutations to the Divine Mother Chandika."
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "यदगुह्यं परमं लोके सर्वरक्षाकरं नृणाम्।\nयन्न कस्यचिदाख्यातं तन्मे ब्रूहि पितामह॥१॥",
                    "hindi": "मार्कण्डेय जी ने पूछा: हे पितामह! संसार में जो परम गोपनीय तथा मनुष्यों की सब प्रकार से रक्षा करने वाला साधन हो, और जो आपने किसी को न बताया हो, वह मुझे बताइए।",
                    "english": "Markandeya said: O Grandfather, please impart to me that supreme secret in this world which accords complete protection to humanity, which you have hitherto revealed to none."
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "ब्रह्मोवाच -\nअस्ति गुह्यतमं विप्र सर्वभूतोपकारकम्।\nदेव्यास्तु कवचं पुण्यं तच्छृणुष्व महामुने॥२॥",
                    "hindi": "ब्रह्मा जी ने कहा: हे विप्र! हे महामुने! संपूर्ण प्राणियों का उपकार करने वाला देवी का परम पवित्र एवं गोपनीय कवच विद्यमान है, उसे श्रद्धापूर्वक सुनो।",
                    "english": "Lord Brahma replied: O great Sage, there exists a supreme, secret and sacred armor of the Divine Mother which bestows all-encompassing protection on all beings. Listen attentively."
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "प्रथमं शैलपुत्री च द्वितीयं ब्रह्मचारिणी।\nतृतीयं चन्द्रघण्टेति कूष्माण्डेति चतुर्थकम्॥३॥",
                    "hindi": "नवदुर्गाओं में प्रथम स्वरूप माँ शैलपुत्री, द्वितीय ब्रह्मचारिणी, तृतीय चन्द्रघण्टा, और चतुर्थ स्वरूप माँ कूष्माण्डा हैं।",
                    "english": "The first form of the Divine Mother is Shailaputri, the second Brahmacharini, the third Chandraghanta, and the fourth Kushmanda."
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "पञ्चमं स्कन्दमातेति षष्ठं कात्यायनीति च।\nसप्तमं कालरात्रीति महागौरीति चाष्टमम्॥४॥",
                    "hindi": "पंचम स्वरूप माँ स्कन्दमाता, षष्ठ कात्यायनी, सप्तम कालरात्रि, और अष्टम स्वरूप माँ महागौरी हैं।",
                    "english": "The fifth form is Skandamata, the sixth Katyayani, the seventh Kalaratri, and the eighth Mahagauri."
          },
          {
                    "shlokaNum": 6,
                    "sanskrit": "नवमं सिद्धिदात्री च नवदुर्गाः प्रकीर्तिताः।\nउक्तान्येतानि नामानि ब्रह्मणैव महात्मना॥५॥",
                    "hindi": "नवम स्वरूप माँ सिद्धिदात्री हैं। ये नौ दिव्य स्वरूप नवदुर्गा के नाम से प्रसिद्ध हैं, जिनका गान स्वयं ब्रह्मा जी ने किया है।",
                    "english": "The ninth form is Siddhidatri. These nine divine forms are celebrated as the Navadurgas, proclaimed by the Supreme Creator Brahma."
          },
          {
                    "shlokaNum": 7,
                    "sanskrit": "अग्निना दह्यमानस्तु शत्रुमध्ये गतो रणे।\nविषमे संकटे चैव भयार्ताः शरणं गताः॥६॥",
                    "hindi": "जो मनुष्य अग्नि से घिर गया हो, रणभूमि में शत्रुओं के मध्य फंसा हो, अथवा घोर संकट में भयभीत होकर देवी की शरण में आता है—",
                    "english": "He who is surrounded by blazing fire, trapped amidst enemies in battle, or plunged into insurmountable calamity, seeking refuge in the Divine Mother—"
          },
          {
                    "shlokaNum": 8,
                    "sanskrit": "न तेषां जायते किञ्चिदशुभं रणसंकटे।\nनापदं तस्य पश्यामि शोकदुःखभयं न हि॥७॥",
                    "hindi": "उसका युद्ध या संकट में कभी कुछ भी अशुभ नहीं होता; उसके जीवन में कोई विपत्ति, शोक, दुःख या भय नहीं रह जाता।",
                    "english": "No misfortune ever befalls him in combat or crisis; he transcends all calamities, grief, sorrow, and dread through Her divine grace."
          },
          {
                    "shlokaNum": 9,
                    "sanskrit": "जये मे चाग्रतः पातु विजया पातु पृष्ठतः।\nनारायणी शीर्षदेशे सर्वगात्रे च चण्डिका॥८॥",
                    "hindi": "जया आगे से, विजया पीछे से, नारायणी सिर की, और भगवती चण्डिका मेरे संपूर्ण शरीर के समस्त अंगों की नित्य रक्षा करें।",
                    "english": "May Jaya protect me from the front, Vijaya from behind, Narayani from the crown, and Chandika over all limbs of my body."
          }
]
        )
      ]
    },
    {
      chapterIndex: 2,
      chapterTitleHi: "२. अर्गला स्तोत्रम् (जयन्ती मङ्गला काली)",
      chapterTitleEn: "2. Argala Stotram (Hymn of Victory & Beauty)",
      totalVersesText: "7 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 7,
          'खण्ड 1: मन्त्र 1 से 7',
          'Section 1: Verses 1 - 7',
          "\"रूपं देहि जयं देहि यशो देहि द्विषो जहि\" — भगवती जगदम्बा से रूप, विजय, यश और आंतरिक काम-क्रोधादि शत्रुओं के नाश की पावन प्रार्थना।",
          "The resonant prayer seeking supreme spiritual beauty, triumph, enduring renown, and annihilation of all inner obstacles.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "ॐ जयन्ती मङ्गला काली भद्रकाली कपालिनी।\nदुर्गा क्षमा शिवा धात्री स्वाहा स्वधा नमोऽस्तु ते॥१॥",
                    "hindi": "जयन्ती, मङ्गला, काली, भद्रकाली, कपालिनी, दुर्गा, क्षमा, शिवा, धात्री, स्वाहा और स्वधा—इन पावन नामों से पूजित हे भगवती! आपको मेरा बारंबार नमस्कार है।",
                    "english": "Salutations unto Thee, O Jayanti, Mangala, Kali, Bhadrakali, Kapalini, Durga, Kshama, Shiva, Dhatri, Swaha, and Swadha!"
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "जय त्वं देवि चामुण्डे जय भूतार्तिहारिणि।\nजय सर्वगते देवि कालरात्रि नमोऽस्तु ते॥२॥",
                    "hindi": "हे देवी चामुण्डे! आपकी जय हो। हे संपूर्ण प्राणियों के दुखों को हरने वाली! आपकी जय हो। हे सर्वव्यापिनी कालरात्रि! आपको मेरा नमस्कार है।",
                    "english": "Victory to Thee, O Goddess Chamunda! Victory to Thee, dispeller of the afflictions of all beings! Victory to Thee, omnipresent Kalaratri, salutations unto Thee!"
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "मधुकैटभविधात्रि विधातृवरदे नमः।\nरूपं देहि जयं देहि यशो देहि द्विषो जहि॥३॥",
                    "hindi": "मधु और कैटभ का संहार करने वाली तथा ब्रह्मा जी को वर देने वाली हे देवी! मुझे आत्म-सौंदर्य दीजिए, विजय दीजिए, यश दीजिए और मेरे काम-क्रोधादि शत्रुओं का नाश कीजिए।",
                    "english": "O vanquisher of Madhu and Kaitabha, bestower of boons upon Brahma! Bestow upon me divine form, grant me victory, grant me glory, and destroy my inner adversaries!"
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "महिषासुरनिर्णाशि भक्तानां सुखदे नमः।\nरूपं देहि जयं देहि यशो देहि द्विषो जहि॥४॥",
                    "hindi": "महिषासुर का संहार करने वाली तथा भक्तों को परम सुख प्रदान करने वाली हे माँ! मुझे रूप दीजिए, विजय दीजिए, यश दीजिए और शत्रुओं का नाश कीजिए।",
                    "english": "O destroyer of the demon Mahishasura, bestower of joy upon devotees! Grant me beauty, victory, glory, and eliminate my foes!"
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "रक्तबीजवधे देवि चण्डमुण्डविनाशिनि।\nरूपं देहि जयं देहि यशो देहि द्विषो जहि॥५॥",
                    "hindi": "रक्तबीज का वध करने वाली तथा चण्ड-मुण्ड का संहार करने वाली हे देवी चण्डिके! मुझे रूप, विजय और यश प्रदान कीजिए तथा आसुरी प्रवृत्तियों का अंत कीजिए।",
                    "english": "O slayer of Raktabija and destroyer of Chanda and Munda! Grant me spiritual illumination, victory, and renown, and vanquish all negativities!"
          },
          {
                    "shlokaNum": 6,
                    "sanskrit": "शुम्भस्यैव निशुम्भस्य धूम्राक्षस्य च मर्दिनि।\nरूपं देहि जयं देहि यशो देहि द्विषो जहि॥६॥",
                    "hindi": "शुम्भ, निशुम्भ और धूम्रलोचन का मर्दन करने वाली हे पराशक्ति! मुझे रूप, विजय और यश दीजिए तथा समस्त बाधाओं का शमन कीजिए।",
                    "english": "O vanquisher of Shumbha, Nishumbha, and Dhumralochana! Grant me divine grace, triumph, and righteousness, and silence all hostile forces!"
          },
          {
                    "shlokaNum": 7,
                    "sanskrit": "देहि सौभाग्यमारोग्यं देहि मे परमं सुखम्।\nरूपं देहि जयं देहि यशो देहि द्विषो जहि॥७॥",
                    "hindi": "हे माँ! मुझे परम सौभाग्य दीजिए, उत्तम आरोग्य दीजिए, परम आत्मिक सुख दीजिए; रूप दीजिए, विजय दीजिए, यश दीजिए और शत्रुओं का संहार कीजिए।",
                    "english": "Bestow upon me good fortune, grant me radiant health, bestow supreme spiritual joy; grant me grace, victory, renown, and dissolve all enmity!"
          }
]
        )
      ]
    },
    {
      chapterIndex: 3,
      chapterTitleHi: "३. कीलक स्तोत्रम् (मंत्र निष्कीलन)",
      chapterTitleEn: "3. Keelak Stotram (Unlocking the Divine Potency)",
      totalVersesText: "5 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 5,
          'खण्ड 1: मन्त्र 1 से 5',
          'Section 1: Verses 1 - 5',
          "भगवान शिव द्वारा रचित सप्तशती का कीलक मन्त्र। इसके जप से चण्डी पाठ के समस्त गोपनीय मन्त्र जाग्रत और सिद्ध हो जाते हैं।",
          "The mystical hymn by Lord Shiva unlocking the supreme energetic vibrations and siddhis of the Durga Saptashati.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "ॐ विशुद्धज्ञानदेहाय त्रिवेदीदिव्यचक्षुषे।\nश्रेयःप्राप्तिनिमित्ताय नमः सोमार्धधारिणे॥१॥",
                    "hindi": "विशुद्ध ज्ञान ही जिनका शरीर है, तीनों वेद जिनके दिव्य नेत्र हैं, और जो कल्याण प्राप्ति के हेतु हैं—उन अर्धचंद्रधारी भगवान शिव को नमस्कार है।",
                    "english": "Salutations to Lord Shiva, whose body is pure consciousness, whose three eyes are the three Vedas, who is the source of all auspiciousness, and who wears the crescent moon."
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "सर्वमेतद्विजानीयान्मन्त्राणामभिकीलकम्।\nसोऽपि क्षेममवाप्नोति सततं जाप्यतत्परः॥२॥",
                    "hindi": "जो मनुष्य इस सप्तशती के कीलक मन्त्र को समझकर नित्य जप करता है, वह संपूर्ण कल्याण और मोक्ष को प्राप्त कर लेता है।",
                    "english": "He who comprehends this mystical key to the sacred mantras and remains dedicated to japa constantly attains spiritual security and liberation."
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "सिद्धयन्त्युच्चाटनादीनि वस्तूनि सकलान्यपि।\nएतेन स्तुवतां देवीं स्तोत्रमात्रेण सिध्यति॥३॥",
                    "hindi": "अन्य किसी कठिन तंत्र-विधान के बिना, केवल इस स्तोत्र से देवी की स्तुति करने मात्र से ही साधक के समस्त मनोरथ सिद्ध हो जाते हैं।",
                    "english": "Even without complex esoteric rituals, by mere recitation of this hymn glorifying the Mother, all righteous aspirations of the devotee are fulfilled."
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "न मन्त्रो नौषधं तत्र न किञ्चिदपि विद्यते।\nविना जाप्येन सिद्ध्येत सर्वमुच्चाटनादिकम्॥४॥",
                    "hindi": "इसमें किसी अन्य मन्त्र अथवा औषधि की आवश्यकता नहीं है; भगवती के पावन नाम के जप से ही संपूर्ण विघ्नों का उच्चाटन हो जाता है।",
                    "english": "Neither extraneous formulas nor medicinal herbs are required; through persistent remembrance of the Divine Mother, all negativities are dispelled."
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "ज्ञात्वा प्रारभ्य कुर्वीत न कुर्याद् ह्यविजानता।\nयः पार्थिवेन संसिद्धः स गच्छति परां गतिम्॥५॥",
                    "hindi": "जो इसके रहस्य को भली-भांति जानकर पाठ आरंभ करता है, उसका कल्याण होता है और वह परम गति (मोक्ष) को प्राप्त करता है।",
                    "english": "He who initiates the sacred reading with full understanding attains highest spiritual perfection and ascends to the supreme realm."
          }
]
        )
      ]
    },
    {
      chapterIndex: 4,
      chapterTitleHi: "४. प्रथमोध्यायः (प्रथम चरित्र - मधु-कैटभ वध)",
      chapterTitleEn: "4. Chapter 1: Slaying of Madhu & Kaitabha",
      totalVersesText: "5 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 5,
          'खण्ड 1: मन्त्र 1 से 5',
          'Section 1: Verses 1 - 5',
          "महाकाली का प्रथम चरित्र। क्षीरसागर में योगनिद्रा में लीन श्रीहरि विष्णु के कानों के मैल से उत्पन्न मधु-कैटभ का संहार और महामाया का महात्म्य।",
          "The first character of Mahakali: the cosmic illusion of Mahamaya, awakening of Lord Vishnu, and slaying of Madhu and Kaitabha.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "ॐ नमश्चण्डिकायै।\nमार्कण्डेय उवाच -\nसावर्णिः सूर्यतनयो यो मनुः कथ्यतेऽष्टमः।\nनिशामय तदुत्पत्तिं विस्तराद् गदतो मम॥१॥",
                    "hindi": "मार्कण्डेय जी बोले: सूर्यपुत्र सावर्णि जो आठवें मनु कहे जाते हैं, उनकी उत्पत्ति की पावन कथा का विस्तारपूर्वक मुझसे श्रवण करो।",
                    "english": "Markandeya said: Hear from me in detail the sacred origin of Savarni, son of the Sun god, who is celebrated as the eighth Manu."
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "महामायाप्रभावेण यथा मन्वन्तराधिपः।\nस बभूव महाभागः सावर्णिस्तनयो रवेः॥२॥",
                    "hindi": "महामाया भगवती की असीम कृपा से वे महाभाग सावर्णि किस प्रकार मन्वन्तर के अधिपति बने, वह दिव्य इतिहास सुनो।",
                    "english": "Hear how by the unfathomable grace of Mahamaya, that illustrious Savarni, son of Surya, became the lord of the Manvantara."
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "स्वारोचिषेऽन्तरे पूर्वं चैत्रवंशसमुद्भवः।\nसुरथो नाम राजाभूत्समस्ते क्षितिमण्डले॥३॥",
                    "hindi": "पूर्वकाल में स्वारोचिष मन्वन्तर में चैत्र वंश में उत्पन्न राजा सुरथ नाम के चक्रवर्ती सम्राट संपूर्ण पृथ्वी पर राज्य करते थे।",
                    "english": "In the earlier Swarochisha Manvantara, there ruled upon earth a righteous king named Suratha, descended from the lineage of Chaitra."
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "तस्य पालयतः सम्यक् प्रजाः पुत्रानिवौरसान्।\nबभूवुः शत्रवो भूपाः कोलाविध्वंसिनस्तदा॥४॥",
                    "hindi": "वे राजा अपनी प्रजा का अपने औरस पुत्रों के समान धर्मपूर्वक पालन करते थे; किंतु दुष्ट शत्रुओं ने उनके राज्य पर आक्रमण कर दिया।",
                    "english": "While he protected his subjects righteously like his own children, hostile enemy kings attacked and despoiled his sovereignty."
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "ततस्तौ सहितौ विप्र प्रणिपत्य कृतानुकौ।\nजग्मतुस्तस्य मुनेराश्रमं मेधसः शुभम्॥५॥",
                    "hindi": "तब राजा सुरथ और समाधि नामक वैश्य दोनों शोकग्रस्त होकर मेधा मुनि के पावन आश्रम में शरण लेने पहुँचे।",
                    "english": "Thereupon King Suratha and the merchant Samadhi, both despondent, took shelter in the peaceful hermitage of Sage Medhas."
          }
]
        )
      ]
    },
    {
      chapterIndex: 5,
      chapterTitleHi: "५. द्वितीयोध्यायः (देवताओं के तेज से देवी प्राकट्य)",
      chapterTitleEn: "5. Chapter 2: Emergence of the Goddess from Divine Radiance",
      totalVersesText: "5 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 5,
          'खण्ड 1: मन्त्र 1 से 5',
          'Section 1: Verses 1 - 5',
          "महिषासुर के अत्याचार से त्रस्त ब्रह्मा, विष्णु, शिव आदि समस्त देवताओं के सम्मिलित तेज से अष्टभुजा माँ महालक्ष्मी का प्राकट्य।",
          "The manifestation of Supreme Goddess Mahalakshmi from the unified concentrated brilliance of all cosmic divinities.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "देवासुरमभूद्युद्धं पूर्णमब्दशतं पुरा।\nमहिषेऽसुराणामधिपे देवानां च पुरन्दरे॥१॥",
                    "hindi": "पूर्वकाल में देवताओं और असुरों में पूरे सौ वर्षों तक घोर संग्राम हुआ, जिसमें असुरों के राजा महिषासुर और देवताओं के स्वामी इन्द्र थे।",
                    "english": "In ancient times, a cosmic war raged for a full hundred years between the gods and asuras, led by Indra and Mahishasura."
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "ततोऽतिकोपपूर्णस्य चक्रिणो वदनात्ततः।\nनिश्चक्राम महत्तेजो ब्रह्मणः शङ्करस्य च॥२॥",
                    "hindi": "तब महिषासुर के अत्याचारों को सुनकर भगवान विष्णु, ब्रह्मा जी और देवाधिदेव शिव के मुख से एक अत्यंत प्रचंड दिव्य तेज प्रकट हुआ।",
                    "english": "Hearing of the demons' atrocities, a blazing, unprecedented brilliance emanated from the countenances of Vishnu, Brahma, and Shiva."
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "अन्येषां चैव देवानां शक्रादीनां शरीरतः।\nनिर्गतं सुमहत्तेजस्तच्चैक्यं समगच्छत॥३॥",
                    "hindi": "तथा इन्द्रादि अन्य समस्त देवताओं के शरीरों से भी दिव्य तेज निकलकर एक स्थान पर पुंजीभूत होकर एकाकार हो गया।",
                    "english": "From the bodies of Indra and all the other gods also emerged supreme radiance, which coalesced into a unified mountain of blazing light."
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "अतुलं तत्र तत्तेजः सर्वदेवशरीरजम्।\nएकस्थं तदभून्नारी व्याप्तलोकत्रयं त्विषा॥४॥",
                    "hindi": "समस्त देवताओं के शरीरों से उत्पन्न वह अतुलनीय तेज एक स्थान पर एकत्रित होकर एक परम सुंदरी नारी (देवी) के रूप में परिणत हो गया, जिसकी प्रभा से तीनों लोक प्रकाशित हो उठे।",
                    "english": "That peerless radiance gathered into the sublime form of a Goddess, whose dazzling effulgence illuminated the three worlds."
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "शम्भुना दत्तं शूलं विष्णोश्चक्रं तथाऽभवत्।\nशङ्खं च वरुणेनास्मै हुताशेन च शक्तिमान्॥५॥",
                    "hindi": "भगवान शिव ने उन्हें अपना त्रिशूल दिया, विष्णु जी ने सुदर्शन चक्र दिया, वरुण ने शंख और अग्निदेव ने दिव्य शक्ति प्रदान की।",
                    "english": "Lord Shiva bestowed upon Her His trident, Vishnu His Sudarshana discus, Varuna His holy conch, and Agni His potent spear."
          }
]
        )
      ]
    },
    {
      chapterIndex: 6,
      chapterTitleHi: "६. तृतीयोध्यायः (महिषासुर मर्दिनी कथा)",
      chapterTitleEn: "6. Chapter 3: Slaying of Mahishasura",
      totalVersesText: "5 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 5,
          'खण्ड 1: मन्त्र 1 से 5',
          'Section 1: Verses 1 - 5',
          "माँ चण्डिका द्वारा महिषासुर की विशाल सेना, चिक्षुर, चामर, उदग्र आदि दैत्यों का संहार और अंत में महिषासुर का वध।",
          "The climactic triumph of Goddess Chandika vanquishing Chikshura, Chamara, and finally slaying the buffalo-demon Mahishasura.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "निहन्यमानं तत्सैन्यमवलोक्य महासुरः।\nसेनानीश्चिक्षुरः कोपाद्ययौ योद्धुमथाम्बिकाम्॥१॥",
                    "hindi": "अपनी सेना को कटते देखकर महादैत्य सेनापति चिक्षुर अत्यंत क्रोधित होकर भगवती जगदम्बा से युद्ध करने दौड़ा।",
                    "english": "Beholding his demonic army routed, the demon general Chikshura rushed furiously to engage Goddess Ambika in battle."
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "स चिक्षेप शरव्रातान् देवीमुपरि सायकैः।\nचिच्छेद तानि बाणानि लीलयैव महेश्वरी॥२॥",
                    "hindi": "उसने देवी पर तीक्ष्ण बाणों की वर्षा की; किंतु परमेश्वरी दुर्गा ने खेल-खेल में ही अपने बाणों से उसके समस्त बाण काट डाले।",
                    "english": "He discharged volleys of arrows at the Goddess; but the Supreme Sovereign playfully sliced through all his missiles."
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "एवं क्रुद्धो महावीर्यो महिषो देवकण्टकः।\nचक्रे रूपमनेकाख्यं मायया मोहयन् जगत्॥३॥",
                    "hindi": "तब देवताओं का कंटक, महाबलशाली महिषासुर क्रोधित होकर अपनी माया से सिंह, हाथी और भैंसे का रूप बदल-बदल कर युद्ध करने लगा।",
                    "english": "Then the mighty demon Mahishasura, in furious wrath, assumed myriad deceptive shapes—lion, elephant, and buffalo—to bewilder creation."
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "ततस्तं पाशमाबध्य पातयामास भूतले।\nपादमाक्रम्य कण्ठे च शूलेनैव व्यताडयत्॥४॥",
                    "hindi": "तब भगवती ने अपने पाश में उसे बांधकर धरती पर पटक दिया, उसके कंठ पर अपना पावन चरण रखकर त्रिशूल से उस पर प्रहार किया।",
                    "english": "Thereupon the Mother bound him with Her celestial noose, pinned him to the earth with Her lotus foot, and struck him with Her trident."
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "ततो हाहाकृतं सर्वं दैत्यसैन्यं ननाश तत्।\nप्रहर्षं च परं जग्मुः सकला देवतार्षयः॥५॥",
                    "hindi": "महिषासुर के वध से संपूर्ण दैत्य सेना हाहाकार करती हुई नष्ट हो गई, और समस्त देवता व ऋषि-मुनि परम आनंद में मग्न हो गए।",
                    "english": "With the slaying of Mahishasura, the remaining demonic legions fled in terror, and all the gods and sages rejoiced in transcendental ecstasy."
          }
]
        )
      ]
    },
    {
      chapterIndex: 7,
      chapterTitleHi: "७. पञ्चमोध्यायः (अपराजिता स्तुति - या देवी सर्वभूतेषु)",
      chapterTitleEn: "7. Chapter 5: The Aparajita Stuti (Ya Devi Sarva Bhuteshu)",
      totalVersesText: "7 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 7,
          'खण्ड 1: मन्त्र 1 से 7',
          'Section 1: Verses 1 - 7',
          "हिमालय पर देवताओं द्वारा की गई अपराजिता स्तुति। चेतना, बुद्धि, निद्रा, क्षुधा, छाया, शक्ति, तृष्णा, क्षमा, दया, मातृ रूप से सर्वव्याप्त माँ को नमन।",
          "The immortal hymn of the gods praising the Divine Mother dwelling in all beings as consciousness, intellect, peace, compassion, and motherly love.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "नमो देव्यै महादेव्यै शिवायै सततं नमः।\nनमः प्रकृत्यै भद्रायै नियताः प्रणताः स्म ताम्॥१॥",
                    "hindi": "देवी को नमस्कार है, महादेवी को नमस्कार है, कल्याणमयी शिवा को नित्य नमस्कार है। मंगलकारिणी मूल प्रकृति को हमारा बारंबार नमन है।",
                    "english": "Salutations to the Goddess, to the Great Goddess, to the Auspicious One ever salutations! Salutations to the primal Source of nature, we bow with devotion!"
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "रौद्रायै नमो नित्यायै गौर्यै धात्र्यै नमो नमः।\nज्योत्स्नायै चेन्दुरूपिण्यै सुखायै सततं नमः॥२॥",
                    "hindi": "रौद्र रूप वाली, नित्य, गौरी और धात्री को नमस्कार है। चंद्र-किरणों के समान प्रकाशमयी और सुख स्वरूप माँ को नित्य नमस्कार है।",
                    "english": "Salutations to the fierce one, to the eternal, to Gauri and the cosmic Sustainer! Salutations ever to Her who is moonlight and the very essence of bliss!"
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "या देवी सर्वभूतेषु चेतनेत्यभिधीयते।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥३॥",
                    "hindi": "जो देवी संपूर्ण प्राणियों में 'चेतना' (प्राण-शक्ति) के रूप में विराजमान हैं, उनको नमस्कार, उनको नमस्कार, उनको बारंबार नमस्कार है।",
                    "english": "To the Divine Mother who abides in all living beings as pure consciousness: Salutations to Her, salutations to Her, endless salutations!"
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "या देवी सर्वभूतेषु बुद्धिरूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥४॥",
                    "hindi": "जो देवी संपूर्ण प्राणियों में 'बुद्धि' (विवेक) के रूप में स्थित हैं, उनको नमस्कार, उनको नमस्कार, उनको बारंबार नमस्कार है।",
                    "english": "To that Goddess who resides in all beings in the form of intellect and wisdom: Salutations to Her, salutations to Her, salutations again and again!"
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "या देवी सर्वभूतेषु शक्तिरूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥५॥",
                    "hindi": "जो देवी संपूर्ण प्राणियों में 'शक्ति' (ऊर्जा व सामर्थ्य) के रूप में स्थित हैं, उनको नमस्कार, उनको नमस्कार, उनको बारंबार नमस्कार है।",
                    "english": "To the Goddess who dwells in all beings in the form of vitality and cosmic strength: Salutations to Her, salutations to Her, endless salutations!"
          },
          {
                    "shlokaNum": 6,
                    "sanskrit": "या देवी सर्वभूतेषु दयारूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥६॥",
                    "hindi": "जो देवी संपूर्ण प्राणियों में 'दया' (करुणा) के रूप में स्थित हैं, उनको नमस्कार, उनको नमस्कार, उनको बारंबार नमस्कार है।",
                    "english": "To the Goddess who abides in all beings in the form of divine compassion: Salutations to Her, salutations to Her, salutations again and again!"
          },
          {
                    "shlokaNum": 7,
                    "sanskrit": "या देवी सर्वभूतेषु मातृरूपेण संस्थिता।\nनमस्तस्यै नमस्तस्यै नमस्तस्यै नमो नमः॥७॥",
                    "hindi": "जो देवी संपूर्ण प्राणियों में 'माता' के रूप में स्थित हैं, उनको नमस्कार, उनको नमस्कार, उनको बारंबार नमस्कार है।",
                    "english": "To the Supreme Mother who abides in all creatures in the sacred form of Mother: Salutations to Her, salutations to Her, endless salutations!"
          }
]
        )
      ]
    },
    {
      chapterIndex: 8,
      chapterTitleHi: "८. एकादशोध्यायः (पावन नारायणी स्तुति)",
      chapterTitleEn: "8. Chapter 11: The Narayani Stuti (Sarva Mangala Mangalye)",
      totalVersesText: "6 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 6,
          'खण्ड 1: मन्त्र 1 से 6',
          'Section 1: Verses 1 - 6',
          "\"सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके\" — देवताओं द्वारा की गई माँ नारायणी की अमर स्तुति, जो सर्वबाधा निवारण व ऐश्वर्य प्रदायक है।",
          "The sublime Narayani Stuti sung by the gods celebrating the Mother's power to dispel all world afflictions and bless with supreme liberation.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "देवि प्रपन्नार्तिहरे प्रसीद प्रसीद मातर्जगतोऽखिलस्य।\nप्रसीद विश्वेश्वरि पाहि विश्वं त्वमीश्वरी देवि चराचरस्य॥१॥",
                    "hindi": "शरण में आए हुए दीनों के दुख दूर करने वाली हे देवि! प्रसन्न होइए। हे संपूर्ण जगत की माता! प्रसन्न होइए। हे विश्वेश्वरि! विश्व की रक्षा कीजिए, आप ही इस चराचर जगत की स्वामिनी हैं।",
                    "english": "O Goddess, who removes the distress of all who take refuge in Thee, be propitious! Be gracious, O Mother of the universe! Protect the world, for Thou art the supreme ruler of all that moves and moves not!"
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "सर्वमङ्गलमाङ्गल्ये शिवे सर्वार्थसाधिके।\nशरण्ये त्र्यम्बके गौरि नारायणि नमोऽस्तु ते॥२॥",
                    "hindi": "समस्त मंगलों का मंगल करने वाली, कल्याणमयी शिवा, समस्त मनोरथों को सिद्ध करने वाली, शरण लेने योग्य, तीन नेत्रों वाली हे नारायणी! आपको हमारा नमस्कार है।",
                    "english": "O Auspiciousness of all auspicious things, O benevolent consort of Shiva, accomplisher of all righteous goals, our sole refuge, three-eyed Gauri, O Narayani, salutations unto Thee!"
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "सृष्टिस्थितिविनाशानां शक्तिभूते सनातनि।\nगुणाश्रये गुणमये नारायणि नमोऽस्तु ते॥३॥",
                    "hindi": "सृष्टि, पालन और संहार की शक्तिरूपा, सनातनी देवी, त्रिगुणों की आश्रय और गुणमयी हे नारायणी! आपको हमारा बारंबार नमस्कार है।",
                    "english": "O eternal Mother, embodying the cosmic powers of creation, preservation, and dissolution, repository of all attributes, O Narayani, salutations to Thee!"
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "शरणागतदीनार्तपरित्राणपरायणे।\nसर्वस्यार्तिहरे देवि नारायणि नमोऽस्तु ते॥४॥",
                    "hindi": "शरण में आए हुए दीन और दुखीजनों की रक्षा में तत्पर रहने वाली तथा सब की पीड़ा हरने वाली हे देवी नारायणी! आपको नमस्कार है।",
                    "english": "O Thou who art ever devoted to rescuing the helpless and distressed who surrender unto Thee, remover of all afflictions, O Narayani, salutations unto Thee!"
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "सर्वस्वरूपे सर्वेशे सर्वशक्तिसमन्विते।\nभयेभ्यस्त्राहि नो देवि दुर्गे देवि नमोऽस्तु ते॥५॥",
                    "hindi": "सब रूपों में विद्यमान, सबकी स्वामिनी और संपूर्ण शक्तियों से संपन्न हे दुर्गे देवी! हमें समस्त भयों से बचाइए, आपको नमस्कार है।",
                    "english": "O embodiment of all forms, supreme ruler of all, endowed with all potencies! Save us from all terrors, O Mother Durga, salutations to Thee!"
          },
          {
                    "shlokaNum": 6,
                    "sanskrit": "सर्वबाधाप्रशमनं त्रैलोक्यस्याखिलेश्वरि।\nएवमेव त्वया कार्यमस्मद्वैरिविनाशनम्॥६॥",
                    "hindi": "हे सर्वेश्वरि! तीनों लोकों की समस्त बाधाओं को शांत कीजिए, और इसी प्रकार हमारे आंतरिक व बाह्य शत्रुओं का विनाश करती रहिए।",
                    "english": "O Supreme Empress of the cosmos, pacify all afflictions of the three worlds and continue to dissolve all hostile obstacles that confront us!"
          }
]
        )
      ]
    },
    {
      chapterIndex: 9,
      chapterTitleHi: "९. सिद्ध कुञ्जिका स्तोत्रम् (शिव-पार्वती संवाद)",
      chapterTitleEn: "9. Siddha Kunjika Stotram (The Ultimate Chandi Key)",
      totalVersesText: "5 मन्त्र सम्पूर्ण",
      sections: [
        createSectionBlock(
          1, 1, 5,
          'खण्ड 1: मन्त्र 1 से 5',
          'Section 1: Verses 1 - 5',
          "भगवान शिव द्वारा पार्वती जी को उपदिष्ट सिद्ध कुञ्जिका स्तोत्र। केवल इसके पाठ से सम्पूर्ण दुर्गा सप्तशती का अखंड फल प्राप्त होता है।",
          "The most potent, secret key revealed by Lord Shiva to Goddess Parvati, granting the full siddhi of the entire Chandi Path.",
          [
          {
                    "shlokaNum": 1,
                    "sanskrit": "शिव उवाच -\nशृणु देवि प्रवक्ष्यामि कुञ्जिकास्तोत्रमुत्तमम्।\nयेन मन्त्रप्रभावेण चण्डीजापः शुभो भवेत्॥१॥",
                    "hindi": "भगवान शिव ने कहा: हे देवी! सुनो, मैं परम उत्तम कुञ्जिका स्तोत्र का उपदेश करता हूँ, जिस मन्त्र के प्रभाव से चण्डी का जप सिद्ध और परम फलदायी हो जाता है।",
                    "english": "Lord Shiva said: Hear, O Devi, as I reveal the supreme Kunjika Stotra, through whose vibratory power the recitation of Chandi becomes immediately fruitful."
          },
          {
                    "shlokaNum": 2,
                    "sanskrit": "न कवचं नार्गलास्तोत्रं कीलकं न रहस्यकम्।\nन सूक्तं नापि ध्यानं च न न्यासो न च वार्चनम्॥२॥",
                    "hindi": "इसके प्रभाव से कवच, अर्गला, कीलक, रहस्य, सूक्त, ध्यान, न्यास अथवा बाह्य अर्चन की भी अनिवार्यता नहीं रह जाती; यह स्वयं में पूर्ण सिद्ध है।",
                    "english": "There is no essential need for Kavach, Argala, Keelak, Rahasya, Suktas, Dhyana, Nyasa, or ritualistic worship; this single hymn holds the entire energy."
          },
          {
                    "shlokaNum": 3,
                    "sanskrit": "कुञ्जिकापाठमात्रेण दुर्गापाठफलं लभेत्।\nअतिगुह्यतरं देवि देवानामपि दुर्लभम्॥३॥",
                    "hindi": "केवल कुञ्जिका स्तोत्र के पाठ मात्र से संपूर्ण दुर्गा सप्तशती का फल प्राप्त हो जाता है। हे देवी! यह अत्यंत गोपनीय और देवताओं के लिए भी दुर्लभ है।",
                    "english": "By the mere chanting of the Kunjika Stotra, one reaps the fruit of the entire Durga Saptashati. It is profoundly secret, rare even for the gods."
          },
          {
                    "shlokaNum": 4,
                    "sanskrit": "ॐ ऐं ह्रीं क्लीं चामुण्डायै विच्चे। ॐ ग्लौं हुं क्लीं जूं सः ज्वालय ज्वालय ज्वल ज्वल प्रज्वल प्रज्वल ऐं ह्रीं क्लीं चामुण्डायै विच्चे ज्वल हं सं लं क्षं फट् स्वाहा॥४॥",
                    "hindi": "यह सिद्ध नवार्ण बीज-मंत्र है। माँ चामुण्डा का यह परम तेजस्वी महामंत्र साधक के जीवन के समस्त अंधकार को मिटाकर आत्म-साक्षात्कार और विजय प्रदान करता है।",
                    "english": "The supreme Navarna root mantra invoking Chamunda, radiating the cosmic fire of transformation, granting victory and divine consciousness."
          },
          {
                    "shlokaNum": 5,
                    "sanskrit": "नमस्ते रुद्ररूपिण्यै नमस्ते मधुमर्दिनि।\nनमः कैटभहारिण्यै नमस्ते महिषार्दिनि॥\nनमस्ते शुम्भहन्त्र्यै च निशुम्भासुरघातिनि।\nजाग्रतं हि महादेवि जपं सिद्धं कुरुष्व मे॥५॥",
                    "hindi": "रुद्ररूपिणी माँ को नमस्कार, मधु-कैटभ का संहार करने वाली, महिषासुर का मर्दन करने वाली, तथा शुम्भ-निशुम्भ का नाश करने वाली हे महादेवी! मेरे इस जप को सिद्ध कीजिए।",
                    "english": "Salutations to the fierce form of Rudra, slayer of Madhu and Kaitabha, vanquisher of Mahishasura, and destroyer of Shumbha and Nishumbha! Awaken O Great Goddess, and grant siddhi to my prayer!"
          }
]
        )
      ]
    },
  ]
};
