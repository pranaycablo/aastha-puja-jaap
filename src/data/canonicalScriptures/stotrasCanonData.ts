/**
 * stotrasCanonData.ts
 * प्रमुख स्तोत्र एवं नित्य पाठ (Devotional Texts & Stotras)
 * 1. श्री विष्णु सहस्रनाम स्तोत्रम् (Vishnu Sahasranama)
 * 2. शिव ताण्डव स्तोत्रम् (Shiva Tandava Stotram)
 * 3. आदित्य हृदय स्तोत्रम् (Aditya Hridaya Stotra)
 * 4. श्री सूक्त (Shri Suktam)
 * 5. पुरुष सूक्त (Purusha Suktam)
 * 6. गजेन्द्र मोक्ष स्तोत्रम् (Gajendra Moksha)
 */

import { ScriptureBook, createSectionBlock } from './scriptureBase';

// =========================================================================
// 1. श्री विष्णु सहस्रनाम स्तोत्रम् (VISHNU SAHASRANAMA)
// =========================================================================
export const VISHNU_SAHASRANAMA_BOOK: ScriptureBook = {
  id: 'vishnu_sahasranama',
  titleHi: 'श्री विष्णु सहस्रनाम स्तोत्रम्',
  titleEn: 'Sri Vishnu Sahasranama Stotram',
  categoryKey: 'stotras',
  categoryNameHi: 'प्रमुख स्तोत्र एवं नित्य पाठ',
  categoryNameEn: 'Devotional Texts & Stotras',
  icon: '📿',
  badge: 'महाभारत अनुशासन पर्व • १००० दिव्य नाम',
  totalChaptersCount: 1,
  totalVersesEstimate: '१०८ श्लोक (१००० दिव्य नाम)',
  descriptionHi: `शरशय्या पर लेटे भीष्म पितामह द्वारा युधिष्ठिर को दिया गया परम मंगलकारी स्तोत्र। "किमेकं दैवतं लोके" — समस्त दुखों और ग्रह-बाधाओं का समूल नाशक।`,
  descriptionEn: `The thousand holy names of Lord Vishnu imparted by Bhishma Pitamaha to Yudhishthira on the bed of arrows.`,
  accentGradient: 'from-amber-600 via-yellow-600 to-amber-700',
  chapters: [
    {
      chapterIndex: 1,
      chapterTitleHi: `विष्णु सहस्रनाम: आरम्भिक मंगलाचरण व प्रथम २४ नाम`,
      chapterTitleEn: `Vishnu Sahasranama: Invocation & The First 24 Divine Names`,
      totalVersesText: '१० श्लोक',
      sections: [
        createSectionBlock(
          1, 1, 10,
          `किमेकं दैवतं लोके एवं विश्वं विष्णुर्वषट्कारः`,
          `Section 1: Who is the One Divinity & The Cosmic Names of Vishnu`,
          `यस्य स्मरणमात्रेण जन्मसंसारबन्धनात्। विमुच्यते नमस्तस्मै विष्णवे प्रभविष्णवे॥`,
          `By the mere remembrance of whom one is liberated from the bondage of worldly rebirth, unto that all-pervading, almighty Lord Vishnu be homage.`,
          [
            {
              shlokaNum: 1,
              sanskrit: `शुक्लाम्बरधरं विष्णुं शशिवर्णं चतुर्भुजम् ।
प्रसन्नवदनं ध्यायेत् सर्वविघ्नोपशान्तये ॥ १ ॥`,
              hindi: `श्वेत वस्त्र धारण करने वाले, सर्वव्यापक, चंद्रमा के समान शांत वर्ण वाले, चार भुजाओं वाले और प्रसन्न मुख वाले भगवान श्री विष्णु का समस्त विघ्नों की शांति हेतु ध्यान करें।`,
              english: `For the pacification of all obstacles, let one meditate upon Vishnu, robed in white, luminous like the moon, four-armed, and of serene countenance.`
            },
            {
              shlokaNum: 2,
              sanskrit: `यस्य स्मरणमात्रेण जन्मसंसारबन्धनात् ।
विमुच्यते नमस्तस्मै विष्णवे प्रभविष्णवे ॥ २ ॥`,
              hindi: `जिनके स्मरण मात्र से मनुष्य जन्म-मरण के संसार-बंधन से सदा के लिए मुक्त हो जाता है, उन परम समर्थ सर्वव्यापी भगवान विष्णु को मेरा नमस्कार है।`,
              english: `By mere remembrance of whom a soul is released from the bondage of worldly rebirth, salutations unto that almighty, all-pervading Vishnu.`
            },
            {
              shlokaNum: 3,
              sanskrit: `किमेकं दैवतं लोके किं वाप्येकं परायणम् ।
स्तुवन्तः कं कमर्चन्तः प्राप्नुयुर्मानवाः शुभम् ॥ ३ ॥`,
              hindi: `युधिष्ठिर ने पूछा: संसार में एकमात्र पूज्य देव कौन हैं? एकमात्र परम आश्रय कौन हैं? किसकी स्तुति और किसकी पूजा करके मनुष्य परम कल्याण को प्राप्त कर सकता है?`,
              english: `Yudhishthira asked: Who is the one Supreme Deity in the universe? Who is the sole ultimate refuge? By praising whom and worshipping whom do mortals attain supreme good?`
            },
            {
              shlokaNum: 4,
              sanskrit: `को धर्मः सर्वधर्माणां भवतः परमो मतः ।
किं जपन्मुच्यते जन्तुर्जन्मसंसारबन्धनात् ॥ ४ ॥`,
              hindi: `समस्त धर्मों में आपके मत से सबसे श्रेष्ठ और परम धर्म कौन सा है? और किसका जप करने से जीव जन्म-मरण के चक्र से छूट जाता है?`,
              english: `Which among all spiritual duties is considered by thee as the highest? And by chanting whose name is an individual released from worldly bondage?`
            },
            {
              shlokaNum: 5,
              sanskrit: `भीष्म उवाच: जगत्प्रभुं देवदेवमनन्तं पुरुषोत्तमम् ।
स्तुवन्नामसहस्रेण पुरुषः सततोत्थितः ॥ ५ ॥`,
              hindi: `भीष्म पितामह ने कहा: संपूर्ण जगत के स्वामी, देवों के देव, अनंत, पुरुषोत्तम श्रीहरि के सहस्र नामों द्वारा जो नित्य एकाग्र होकर स्तुति करता है—`,
              english: `Bhishma said: A man who, ever alert and devoted, continuously glorifies with the thousand names the Lord of the Universe, God of gods, the Infinite Purushottama—`
            },
            {
              shlokaNum: 6,
              sanskrit: `तमेव चार्चयन्नित्यं भक्त्या पुरुषमव्ययम् ।
ध्यायन् स्तुवन् नमस्यंश्च यजमानस्तमेव च ॥ ६ ॥`,
              hindi: `उस अविनाशी परम पुरुष की भक्तिपूर्वक नित्य अर्चना करते हुए, ध्यान करते हुए, स्तुति करते हुए और नमस्कार करते हुए—वह संपूर्ण दुखों को पार कर जाता है।`,
              english: `Ever worshipping with pure devotion that imperishable Being, meditating upon Him, praising Him, and prostrating before Him—he transcends all sorrow.`
            },
            {
              shlokaNum: 7,
              sanskrit: `एष मे सर्वधर्माणां धर्मोऽधिकतमो मतः ।
यद्भक्त्या पुण्डरीकाक्षं स्तवैरर्चेन्नरः सदा ॥ ७ ॥`,
              hindi: `समस्त धर्मों में मेरी दृष्टि में यही सबसे बड़ा और सर्वोच्च धर्म है कि मनुष्य कमल-नयन भगवान विष्णु की भक्तिपूर्वक स्तुतियों द्वारा नित्य आराधना करे।`,
              english: `This I hold to be the highest of all Dharmas: that one should constantly worship the lotus-eyed Lord with devotional hymns.`
            },
            {
              shlokaNum: 8,
              sanskrit: `विश्वं विष्णुर्वषट्कारो भूतभव्यभवत्प्रभुः ।
भूतकृद् भूतभृद्भावो भूतात्मा भूतभावनः ॥ ८ ॥`,
              hindi: `१. विश्वम् (संपूर्ण ब्रह्मांड रूप), २. विष्णुः (सर्वव्यापक), ३. वषट्कारः (यज्ञ स्वरूप), ४. भूतभव्यभवत्प्रभुः (तीनों कालों के स्वामी), ५. भूतकृत् (सृष्टि-कर्ता), ६. भूतभृत् (पोषणकर्ता), ७. भावः (सत् स्वरूप), ८. भूतात्मा (सबकी आत्मा), ९. भूतभावनः (सबका कल्याण करने वाले)।`,
              english: `1. Vishvam (the Cosmos), 2. Vishnu (All-pervading), 3. Vashatkara (Sacrifice), 4. Master of past, present, future, 5. Creator of beings, 6. Sustainer of beings, 7. Pure Existence, 8. Soul of all, 9. Generator of all life.`
            },
            {
              shlokaNum: 9,
              sanskrit: `पूतात्मा परमात्मा च मुक्तानां परमा गतिः ।
अव्ययः पुरुषः साक्षी क्षेत्रज्ञोऽक्षर एव च ॥ ९ ॥`,
              hindi: `१०. पूतात्मा (परम पवित्र आत्मा), ११. परमात्मा (सर्वोच्च आत्मा), १२. मुक्तानां परमा गतिः (मुक्त पुरुषों की परम गति), १३. अव्ययः (अविनाशी), १४. पुरुषः, १५. साक्षी (सबके द्रष्टा), १६. क्षेत्रज्ञः (शरीर के ज्ञाता), १७. अक्षरः (नष्ट न होने वाले)।`,
              english: `10. Pure Self, 11. Supreme Soul, 12. Highest goal of liberated souls, 13. Imperishable, 14. Divine Person, 15. Eternal Witness, 16. Knower of the field of body, 17. Undecaying.`
            },
            {
              shlokaNum: 10,
              sanskrit: `योगो योगविदां नेता प्रधानपुरुषेश्वरः ।
नारसिंहवपुः श्रीमान् केशवः पुरुषोत्तमः ॥ १० ॥`,
              hindi: `१८. योगः (साधना मार्ग), १९. योगविदां नेता (योगियों के मार्गदर्शक), २०. प्रधानपुरुषेश्वरः (प्रकृति और पुरुष के स्वामी), २१. नारसिंहवपुः (नृसिंह रूप), २२. श्रीमान् (लक्ष्मीपति), २३. केशवः (ब्रह्मा-विष्णु-शिव के स्वामी), २४. पुरुषोत्तमः (सर्वश्रेष्ठ पुरुष)।`,
              english: `18. Yoga, 19. Leader of those who know Yoga, 20. Lord of Matter and Spirit, 21. Having the divine Man-Lion form, 22. Possessor of all divine glory, 23. Keshava, 24. Supreme Divine Being.`
            }
          ]
        )
      ]
    }
  ]
};

// =========================================================================
// 2. शिव ताण्डव स्तोत्रम् (SHIVA TANDAVA STOTRAM)
// =========================================================================
export const SHIVA_TANDAVA_BOOK: ScriptureBook = {
  id: 'shiva_tandava_stotram',
  titleHi: 'शिव ताण्डव स्तोत्रम् (रावण कृत)',
  titleEn: 'Shiva Tandava Stotram',
  categoryKey: 'stotras',
  categoryNameHi: 'प्रमुख स्तोत्र एवं नित्य पाठ',
  categoryNameEn: 'Devotional Texts & Stotras',
  icon: '⚡',
  badge: '१५ पावन श्लोक सम्पूर्ण • पंचचामर व स्रग्धरा छंद',
  totalChaptersCount: 1,
  totalVersesEstimate: '१५ श्लोक सम्पूर्ण',
  descriptionHi: `दशमुख रावण द्वारा भगवान शिव के नटराज स्वरूप की प्रचंड ऊर्जावान स्तुति। जटाटवीगलज्जलप्रवाहपावितस्थले—अदम्य शक्ति, वाक-सिद्धि व शिव कृपा प्रदाता।`,
  descriptionEn: `The exhilarated, rhythmic hymn composed by Ravana celebrating the cosmic dance of Lord Nataraja.`,
  accentGradient: 'from-blue-700 via-cyan-800 to-indigo-900',
  chapters: [
    {
      chapterIndex: 1,
      chapterTitleHi: `सम्पूर्ण शिव ताण्डव स्तोत्रम् (१५ श्लोक)`,
      chapterTitleEn: `Complete Shiva Tandava Stotram (15 Verses)`,
      totalVersesText: '१५ श्लोक सम्पूर्ण',
      sections: [
        createSectionBlock(
          1, 1, 15,
          `सम्पूर्ण १५ पावन ताण्डव श्लोक`,
          `Complete 15 Verses`,
          `दशमुख रावण विरचित शिव ताण्डव स्तोत्र — अदम्य आत्मविश्वास, वाक्-सिद्धि, आत्मबल और भगवान नटराज की कृपा प्रदाता।`,
          `The exhilarated, rhythmic hymn composed by Ravana celebrating the cosmic dance of Lord Nataraja.`,
          [
            {
              shlokaNum: 1,
              sanskrit: "जटाटवीगलज्जलप्रवाहपावितस्थले गलेऽवलम्ब्य लम्बितां भुजङ्गतुङ्गमालिकाम्।\nडमड्डमड्डमड्डमन्निनादवड्डमर्वयं चकार चण्डताण्डवं तनोतु नः शिवः शिवम्॥१॥",
              hindi: "सघन जटा रूपी वन से गिरती हुई गंगाजल की पवित्र धाराओं से जिनका कंठ पावन है, जिनके गले में विशाल सर्पों की माला लटकी है, और जो डम-डम बजते हुए डमरू की ध्वनि पर प्रचंड तांडव नृत्य कर रहे हैं—वे भगवान शिव हमारा परम कल्याण करें।",
              english: "May Lord Shiva bestow auspiciousness upon us—He whose neck is sanctified by the cascading waters of Ganga flowing from His dense matted hair, around whose neck hangs the garland of a mighty serpent, and who performed the fierce Tandava to the rhythmic beat of His damaru."
            },
            {
              shlokaNum: 2,
              sanskrit: "जटाकटाहसम्भ्रमभ्रमन्निलिम्पनिर्झरी-विलोलवीचिवल्लरीविराजमानमूर्धनि।\nधगद्धगद्धगज्ज्वलल्ललाटपट्टपावके किशोरचन्द्रशेखरे रतिः प्रतिक्षणं मम॥२॥",
              hindi: "जिनकी जटाओं के कड़ाह में गंगा की चंचल तरंगों की लताएं शोभायमान हैं, जिनके ललाट पर धक्-धक् जलती हुई प्रचंड अग्नि प्रज्वलित है, और जिनके मस्तक पर बाल चंद्रमा सुशोभित हैं—उन देवाधिदेव शिव में मेरा मन प्रतिक्षण लीन रहे।",
              english: "May my mind constantly rejoice in Lord Shiva, upon whose head the celestial river Ganga churns its restless waves within His locks, upon whose forehead the third eye blazes with fierce flame, and who bears the crescent moon upon His brow."
            },
            {
              shlokaNum: 3,
              sanskrit: "धराधरेन्द्रनन्दिनीविलासबन्धुबन्धुर-स्फुरद्दिगन्तसन्ततिप्रमोदमानमानसे।\nकृपाकटाक्षधोरणीनिरुद्धदुर्धरापदि क्वचिद्दिगम्बरे मनो विनोदमेतु वस्तुनि॥३॥",
              hindi: "पर्वतराज हिमालय की कन्या भगवती पार्वती के विलास के एकमात्र सखा, जिनके मन में संपूर्ण दिशाओं के प्राणी नित्य आनंद पाते हैं, और जिनकी कृपा दृष्टि से समस्त भयानक विपत्तियाँ रुक जाती हैं—उन दिगंबर शिव में मेरा मन आनंदित हो।",
              english: "May my mind find bliss in that cosmic Being robed in the infinite directions, the divine companion of Parvati, who brings delight to the universe and whose compassionate glance wards off insurmountable hardships."
            },
            {
              shlokaNum: 4,
              sanskrit: "जटाभुजङ्गपिङ्गलस्फुरत्फणामणिप्रभा-कदम्बकुङ्कुमद्रवप्रलिप्तदिग्वधूमुखे।\nमदान्धसिन्धुरस्फुरत्त्वगुत्तरीयमेदुरे मनो विनोदमद्भुतं बिभर्तु भूतभर्तरि॥४॥",
              hindi: "जिनकी जटाओं में लिपटे सर्पों के मणियों की पीली कांति से दसों दिशाओं के मुख कुंकुम के समान चमक रहे हैं, और जो मतवाले गजचर्म का उत्तरीय (वस्त्र) धारण किए हुए हैं—उन संपूर्ण भूतों के पालक शिव में मेरा मन अद्भुत आनंद प्राप्त करे।",
              english: "May my heart feel wondrous joy in the Protector of all beings, upon whose matted locks the gems of hooded serpents smear the quarters with saffron radiance, and who wears the shimmering mantle of an elephant hide."
            },
            {
              shlokaNum: 5,
              sanskrit: "सहस्रलोचनप्रभृत्यशेषलेखशेखर-प्रसूनधूलिधोरणीविधूसराङ्घ्रिपीठभूः।\nभुजङ्गराजमालया निबद्धजाटजूटकः श्रियै चिराय जायतां चकोरबन्धुशेखरः॥५॥",
              hindi: "इंद्रादि समस्त देवताओं के मुकुटों पर चढ़े फूलों की पराग-धूलि से जिनके चरण-कमल सदा सुशोभित रहते हैं, जिन्होंने सर्पराज से अपनी जटाओं को बांधा है, और चंद्रमा को मस्तक पर धारण किया है—वे शिव हमें चिरकाल के लिए मोक्ष और ऐश्वर्य प्रदान करें।",
              english: "May that Lord bearing the crescent moon grant us enduring prosperity—He whose footstool is gray with the pollen of flowers falling from the crowns of Indra and all deities, and whose locks are bound with the king of serpents."
            },
            {
              shlokaNum: 6,
              sanskrit: "ललाटचत्वरज्वलद्धनञ्जयस्फुलिङ्गभा-निपीतपञ्चसायकं नमन्निलिम्पनायकम्।\nसुधामयूखलेखया विराजमानशेखरं महाकपालिसम्पदेशिरोजटालमस्तु नः॥६॥",
              hindi: "जिन्होंने अपने ललाट की दहकती हुई अग्नि की चिंगारियों से कामदेव को भस्म कर दिया, जो देवराज इंद्र द्वारा पूजित हैं, और अमृतमयी चंद्र-कला से सुशोभित हैं—वे महाकपाली शिव की जटाएं हमें परम संपदा प्रदान करें।",
              english: "May the matted hair of that supreme Lord bring us spiritual wealth—He who consumed Kama (god of desire) with the sparks of fire leaping from His forehead, who is adored by Indra, and adorned with the nectarine moon."
            },
            {
              shlokaNum: 7,
              sanskrit: "करालभालपट्टिकाधगद्धगद्धगज्ज्वल-द्धनञ्जयाहुतीकृतप्रचण्डपञ्चसायके।\nधराधरेन्द्रनन्दिनीकुचाग्रचित्रपत्रक-प्रकल्पनैकशल्पिनि त्रिलोचने रतिर्मम॥७॥",
              hindi: "जिनके भयानक ललाट पर धक-धक जलती अग्नि ने कामदेव की आहुति ले ली, और जो भगवती पार्वती के प्रति अनन्य प्रेम रखने वाले एकमात्र दिव्य शिल्पी हैं—उन त्रिनेत्रधारी शिव में मेरा अखंड प्रेम हो।",
              english: "May my devotion rest in the three-eyed Lord, whose blazing forehead fire received the offering of five-arrowed Kama, and who is the sole celestial artist devoted to the Mother of the Universe."
            },
            {
              shlokaNum: 8,
              sanskrit: "नवीनमेघमण्डलीनिरुद्धदुर्धरस्फुरत्-कुहूनिशीथिनीतमःप्रबन्धबद्धकन्धरः।\nनिलिम्पनिर्झरीधरस्तनोतु कृत्तिसिन्धुरः कलानिधानबन्धुरः श्रियं जगद्धुरंधरः॥८॥",
              hindi: "नवीन मेघों की घटा के समान श्याम वर्ण वाले, अमावस्या की अर्धरात्रि के समान नील कंठ वाले, गंगा को धारण करने वाले, गजचर्म ओढ़ने वाले और चंद्रमा के सखा शिवजी हमारे ऐश्वर्य की वृद्धि करें।",
              english: "May the Bearer of the Universe increase our prosperity—He whose throat is dark like the dense night of a new moon and rain clouds, who holds the celestial river Ganga, and is adorned with the lunar crescent."
            },
            {
              shlokaNum: 9,
              sanskrit: "प्रफुल्लनीलपङ्कजप्रपञ्चकालिमप्रभा-वलम्बिकण्ठकन्दलीरुचिप्रबद्धकन्धरम्।\nस्मरच्छिदं पुरच्छिदं भवच्छिदं मखच्छिदं गजच्छिदान्धकच्छिदं तमन्तकच्छिदं भजे॥९॥",
              hindi: "खिले हुए नीले कमल की कांति के समान जिनका कंठ शोभायमान है; जिन्होंने कामदेव को, त्रिपुरासुर को, भवबंधन को, दक्ष-यज्ञ को, गजासुर को, अंधकासुर को और स्वयं यमराज को दंडित किया—उन भगवान शिव का मैं भजन करता हूँ।",
              english: "I worship Him whose neck glows like the blue lotus, the vanquisher of Kama, destroyer of Tripura, severance of worldly bonds, dissolver of Daksha's pride, slayer of Gajasura and Andhaka, and subduer of Death itself."
            },
            {
              shlokaNum: 10,
              sanskrit: "अखर्वसर्वमङ्गलाकलाकदम्बमञ्जरी-रसप्रवाहमाधुरीविजृम्भणामधुव्रतम्।\nस्मरान्तकं पुरान्तकं भवान्तकं मखान्तकं गजान्तकान्धकान्तकं तमन्तकान्तकं भजे॥१०॥",
              hindi: "जो भगवती पार्वती के असीम मंगलकारी कला-विलास के मधु का आस्वादन करने वाले भौंरे के समान हैं, तथा समस्त आसुरी प्रवृत्तियों और मृत्यु के भी काल हैं—उन देवाधिदेव शिव का मैं नित्य भजन करता हूँ।",
              english: "I adore that supreme Lord, who is like a bee relishing the sweet nectar of Parvati's auspicious grace, the conqueror of all desires, illusions, and mortality."
            },
            {
              shlokaNum: 11,
              sanskrit: "जयत्वदभ्रविभ्रमभ्रमद्भुजङ्गमश्वस-द्विनिर्गमत्क्रमस्फुरत्करालभालहव्यवाट्।\nधिमिद्धिमिद्धिमिध्वनन्मृदङ्गतुङ्गमङ्गल-ध्वनिक्रमप्रवर्तितप्रचण्डताण्डवः शिवः॥११॥",
              hindi: "आकाश में चक्कर काटते सर्पों के फुफकारने से जिनके भयानक ललाट की अग्नि और प्रज्वलित हो उठती है, और धिमि-धिमि बजते हुए मृदंग की मंगल ध्वनि पर जो प्रचंड तांडव कर रहे हैं—उन शिव की जय हो।",
              english: "Victory to Lord Shiva, whose forehead fire blazes fiercer with the hissing of serpents dancing in the sky, and who performs the fierce Tandava to the solemn cadence of dhimid-dhimid mrudanga drums."
            },
            {
              shlokaNum: 12,
              sanskrit: "दृषद्विचित्रतल्पयोर्भुजङ्गमौक्तिकस्रजो-र्गरिष्ठरत्नलोष्ठयोः सुहृद्विपक्षपक्षयोः।\nतृणारविन्दचक्षुषोः प्रजामहीमहेन्द्रयोः समप्रवृत्तिकः कदा सदाशिवं भजाम्यहम्॥१२॥",
              hindi: "पत्थर और सुंदर शय्या में, सर्प और मोतियों की माला में, बहुमूल्य रत्न और मिट्टी के ढेले में, मित्र और शत्रु में, तृण और कमल में, प्रजा और राजा में—समान भाव रखने वाला बनकर मैं कब सदाशिव का भजन करूँगा?",
              english: "When shall I worship Lord Sadashiva with an equal eye—viewing alike a hard stone and a soft bed, a snake and a pearl necklace, a priceless gem and a lump of clay, a friend and a foe, a blade of grass and a lotus, a commoner and an emperor?"
            },
            {
              shlokaNum: 13,
              sanskrit: "कदा निलिम्पनिर्झरीनिकुञ्जकोटरे वसन् विमुक्तदुर्मतिः सदा शिरःस्थमञ्जलिं वहन्।\nविलोललोललोचनो ललामभाललग्नकः शिवेति मन्त्रमुच्चरन् कदा सुखी भवाम्यहम्॥१३॥",
              hindi: "गंगा जी के पावन तट पर निकुंजों में निवास करते हुए, कुबुद्धि का त्याग कर, सिर पर अंजलि जोड़े, ललाट पर तिलक लगाए, 'शिव-शिव' महामंत्र का उच्चारण करते हुए मैं कब परम सुखी होऊंगा?",
              english: "When shall I dwell in a cave by the celestial river Ganga, freed from impure thoughts, folding my hands above my head, repeating the sacred name 'Shiva' and abiding in eternal bliss?"
            },
            {
              shlokaNum: 14,
              sanskrit: "इमं हि नित्यमेवमुक्तमुत्तमोत्तमं स्तवं पठन्स्मरन्ब्रुवन्नरो विशुद्धिमेति संततम्।\nहरे गुरौ सुभक्तिमाशु याति नान्यथा गतिं विमोहनं हि देहिनां सुशङ्करस्य चिन्तनम्॥१४॥",
              hindi: "इस उत्तमोत्तम स्तोत्र का जो नित्य पाठ, स्मरण अथवा गान करता है, वह सदा परम शुद्धि को प्राप्त होता है; और भगवान शिव में उसकी अविचल भक्ति हो जाती है, उसकी कोई अन्य अधोगति नहीं होती।",
              english: "Whoever daily recites, remembers, or repeats this supreme hymn continually attains inner purification, swift devotion to Lord Shiva, and protection from all worldly delusion."
            },
            {
              shlokaNum: 15,
              sanskrit: "पूजावसानसमये दशवक्त्रगीतं यः शम्भुपूजनपरं पठति प्रदोषे।\nतस्य स्थिरां रथगजेन्द्रतुरङ्गयुक्तां लक्ष्मीं सदैव सुमुखीं प्रददाति शम्भुः॥१५॥",
              hindi: "पूजा के समापन पर अथवा प्रदोष काल में जो रावण द्वारा रचित इस शिव-स्तुति का पाठ करता है, भगवान शिव उसे रथ, गज, अश्व और अखंड ऐश्वर्य से युक्त स्थिर लक्ष्मी प्रदान करते हैं।",
              english: "He who recites this hymn composed by the ten-headed Ravana at the conclusion of worship, especially at dusk (Pradosha), is blessed by Lord Shiva with enduring wealth, prosperity, and divine grace."
            },
          ]
        )
      ]
    }
  ]
};

// =========================================================================
// 3. आदित्य हृदय स्तोत्रम् (ADITYA HRIDAYAM)
// =========================================================================
export const ADITYA_HRIDAYA_BOOK: ScriptureBook = {
  id: 'aditya_hridayam_stotra',
  titleHi: 'आदित्य हृदय स्तोत्रम् (अगस्त्य प्रोक्त)',
  titleEn: 'Aditya Hridaya Stotra',
  categoryKey: 'stotras',
  categoryNameHi: 'प्रमुख स्तोत्र एवं नित्य पाठ',
  categoryNameEn: 'Devotional Texts & Stotras',
  icon: '☀️',
  badge: 'वाल्मीकि रामायण युद्ध काण्ड • ३१ श्लोक विजय स्तोत्र',
  totalChaptersCount: 1,
  totalVersesEstimate: '३१ श्लोक सम्पूर्ण',
  descriptionHi: `रणभूमि में महर्षि अगस्त्य द्वारा भगवान श्री राम को रावण-वध से पूर्व दिया गया सूर्यदेव का अमोघ स्तोत्र। सर्वशत्रुजय, आरोग्य, तेज व अखंड विजय प्रदाता।`,
  descriptionEn: `The invincible sun-hymn revealed by Sage Agastya to Lord Rama on the battlefield, bestowing supreme victory and health.`,
  accentGradient: 'from-orange-600 via-amber-600 to-red-700',
  chapters: [
    {
      chapterIndex: 1,
      chapterTitleHi: `सम्पूर्ण आदित्य हृदय स्तोत्रम् (युद्ध काण्ड)`,
      chapterTitleEn: `Complete Aditya Hridaya Stotram (Yuddha Kanda)`,
      totalVersesText: '३१ श्लोक सम्पूर्ण',
      sections: [
        createSectionBlock(
          1, 1, 15,
          `खण्ड 1: अगस्त्य मुनि उपदेश व सूर्य महिमा (श्लोक 1 - 15)`,
          `Section 1: Agastya Counsel (Verses 1 - 15)`,
          `रणभूमि में महर्षि अगस्त्य द्वारा भगवान श्री राम को रावण-वध से पूर्व दिया गया सूर्यदेव का अमोघ स्तोत्र।`,
          `The invincible sun-hymn revealed by Sage Agastya to Lord Rama on the battlefield.`,
          [
            {
              shlokaNum: 1,
              sanskrit: "ततो युद्धपरिश्रान्तं समरे चिन्तया स्थितम्।\nरावणं चाग्रतो दृष्ट्वा युद्धाय समुपस्थितम्॥१॥",
              hindi: "रणभूमि में युद्ध से थके हुए और चिंतामग्न खड़े भगवान श्री राम को देखकर, तथा रावण को पुनः युद्ध के लिए उपस्थित देखकर—",
              english: "Seeing Sri Rama exhausted by battle, standing pensive on the battlefield, and beholding Ravana approaching with redoubled fury—"
            },
            {
              shlokaNum: 2,
              sanskrit: "दैवतैश्च समागम्य द्रष्टुमभ्यागतो रणम्।\nउपागम्याब्रवीद्राममगस्त्यो भगवानृषिः॥२॥",
              hindi: "देवताओं के साथ युद्ध देखने आए परम तेजस्वी महर्षि अगस्त्य ने श्री राम के समीप जाकर यह पावन वचन कहा।",
              english: "The revered sage Agastya, who had arrived with the gods to witness the cosmic duel, approached Rama and spoke these words."
            },
            {
              shlokaNum: 3,
              sanskrit: "राम राम महाबाहो शृणु गुह्यं सनातनम्।\nयेन सर्वानरीन् वत्स समरे विजयिष्यसि॥३॥",
              hindi: "हे महाबाहो राम! हे वत्स! इस परम गुप्त सनातन स्तोत्र को सुनो, जिसके प्रभाव से तुम युद्ध में समस्त शत्रुओं पर विजय प्राप्त करोगे।",
              english: "O mighty-armed Rama! Listen to this eternal secret, by which, my child, thou shalt conquer all adversaries in battle."
            },
            {
              shlokaNum: 4,
              sanskrit: "आदित्यहृदयं पुण्यं सर्वशत्रुविनाशनम्।\nजयावहं जपेन्नित्यमक्षय्यं परमं शिवम्॥४॥",
              hindi: "इस पावन \"आदित्य हृदय स्तोत्र\" का नित्य पाठ करो; यह समस्त शत्रुओं का नाश करने वाला, विजय दिलाने वाला, अक्षय और परम कल्याणकारी है।",
              english: "Recite daily the holy Aditya Hridaya, which destroys all enemies, brings certain victory, and is eternal, auspicious, and supreme."
            },
            {
              shlokaNum: 5,
              sanskrit: "सर्वमङ्गलमाङ्गल्यं सर्वपापप्रणाशनम्।\nचिन्ताशोकप्रशमनमायुर्वर्धनमुत्तमम्॥५॥",
              hindi: "यह स्तोत्र समस्त मंगलों का मंगल करने वाला, समस्त पापों का नाश करने वाला, चिंता और शोक को शांत करने वाला, तथा उत्तम आयु को बढ़ाने वाला है।",
              english: "It is the auspiciousness of all auspicious things, the destroyer of all sins, the dispeller of worry and grief, and the supreme enhancer of longevity."
            },
            {
              shlokaNum: 6,
              sanskrit: "रश्मिमन्तं समुद्यन्तं देवासुरनमस्कृतम्।\nपूजयस्व विवस्वन्तं भास्करं भुवनेश्वरम्॥६॥",
              hindi: "किरणों से सुशोभित, उदय हो रहे, देवों और असुरों द्वारा वंदित, संपूर्ण भुवन के स्वामी भगवान भुवन भास्कर सूर्यदेव की पूजा करो।",
              english: "Worship the Sun God, adorned with brilliant rays, rising in glory, reverenced by gods and asuras, the luminous Lord of the cosmos."
            },
            {
              shlokaNum: 7,
              sanskrit: "सर्वदेवात्मको ह्येष तेजस्वी रश्मिभावनः।\nएष देवासुरगणांल्लोकान् पाति गभस्तिभिः॥७॥",
              hindi: "यह सूर्यदेव ही समस्त देवताओं के आत्मा हैं; ये परम तेजस्वी हैं और अपनी अमृतमयी किरणों से देव, असुर और संपूर्ण लोकों का पालन करते हैं।",
              english: "Indeed, He is the embodiment of all gods, full of splendor, cherishing all creatures with His celestial rays."
            },
            {
              shlokaNum: 8,
              sanskrit: "एष ब्रह्मा च विष्णुश्च शिवः स्कन्दः प्रजापतिः।\nमहेन्द्रो धनदः कालो यमः सोमो ह्यपां पतिः॥८॥",
              hindi: "यही ब्रह्मा हैं, यही विष्णु हैं, यही शिव हैं, यही स्कंद, प्रजापति, इंद्र, कुबेर, काल, यमराज, चंद्रमा और वरुणदेव हैं।",
              english: "He is Brahma, Vishnu, Shiva, Skanda, Prajapati, Indra, Kubera, Time, Yama, Soma, and the Lord of the Waters."
            },
            {
              shlokaNum: 9,
              sanskrit: "पितरो वसवः साध्या ह्यश्विनौ मरुतो मनुः।\nवायुर्वह्निः प्रजाप्राण ऋतुकर्ता प्रभाकरः॥९॥",
              hindi: "यही पितर, आठों वसु, साध्य देव, दोनों अश्विनीकुमार, मरुद्गण, मनु, वायु, अग्नि, संपूर्ण प्रजा के प्राण और ऋतुओं के प्रवर्तक प्रभाकर हैं।",
              english: "He is the ancestors, Vasus, Sadhyas, the Ashvins, Maruts, Manu, wind, fire, life-breath of creation, and creator of the seasons."
            },
            {
              shlokaNum: 10,
              sanskrit: "आदित्यः सविता सूर्यः खगः पूषा गभस्तिमान्।\nसुवर्णसदृशो भानुर्हिरण्यरेता दिवाकरः॥१०॥",
              hindi: "ये ही आदित्य, सविता, सूर्य, खग, पूषा, गभस्तिमान्, सुवर्णसदृश, भानु, हिरण्यरेता और दिवाकर हैं।",
              english: "He is Aditya, Savita, Surya, the traveler of space, Pushan, the radiant, golden-hued, creator of light and day."
            },
            {
              shlokaNum: 11,
              sanskrit: "हरिदश्वः सहस्रार्चिः सप्तसप्तिर्मरीचिमान्।\nतिमिरोन्मथनः शम्भुस्त्वष्टा मार्तण्ड अंशुमान्॥११॥",
              hindi: "ये ही हरित अश्वों वाले, सहस्र किरणों वाले, सात घोड़ों के रथ वाले, अंधकार का नाश करने वाले, कल्याणकारी शम्भु, त्वष्टा, मार्तंड और अंशुमान हैं।",
              english: "He who drives green steeds, possessor of a thousand rays, rider of seven horses, destroyer of darkness, auspicious Shambhu, and Martanda."
            },
            {
              shlokaNum: 12,
              sanskrit: "हिरण्यगर्भः शिशिरस्तपनो भास्करो रविः।\nअग्निगर्भोऽदितेः पुत्रः शङ्खः शिशिरनाशनः॥१२॥",
              hindi: "ये ही हिरण्यगर्भ, शिशिर को हरने वाले, तपन, भास्कर, रवि, अग्निगर्भ, अदिति के पुत्र और शीत का नाश करने वाले हैं।",
              english: "He is the golden cosmic womb, the dispeller of frost, scorcher, illuminator, Ravi, born of Aditi, and consumer of chill."
            },
            {
              shlokaNum: 13,
              sanskrit: "व्योमनाथस्तमोभेदी ऋग्यजुःसामपारगः।\nघनवृष्टिरपां मित्रो विन्ध्यवीथीप्लवङ्गमः॥१३॥",
              hindi: "ये ही आकाश के स्वामी, अंधकार-भेदी, ऋक्-यजुः-साम वेदों के पारंगत, प्रचुर वृष्टि कराने वाले, जल के मित्र और आकाश-मार्ग के पथिक हैं।",
              english: "Lord of the heavens, piercer of darkness, master of Rig, Yajur, and Sama Vedas, sender of rain, and traveler of the celestial meridian."
            },
            {
              shlokaNum: 14,
              sanskrit: "आतपी मण्डली मृत्युः पिङ्गलः सर्वतापनः।\nकविर्विश्वो महातेजा रक्तः सर्वभवोद्भवः॥१४॥",
              hindi: "ये प्रचंड ताप देने वाले, सूर्य-मंडल रूप, मृत्यु स्वरूप, पिंगल वर्ण, कवि, विश्व रूप, महातेजस्वी और संपूर्ण जगत की उत्पत्ति के कारण हैं।",
              english: "Fierce in heat, orb of illumination, death to delusion, seer of truth, universal form, exceedingly luminous, source of all existence."
            },
            {
              shlokaNum: 15,
              sanskrit: "नक्षत्रग्रहताराणामधिपो विश्वभावनः।\nतेजसामपि तेजस्वी द्वादशात्मन् नमोऽस्तु ते॥१५॥",
              hindi: "नक्षत्रों, ग्रहों और तारों के अधिपति, संपूर्ण विश्व का कल्याण करने वाले, तेजों के भी परम तेज, बारह स्वरूपों वाले हे आदित्य! आपको नमस्कार है।",
              english: "Lord of constellations, planets and stars, sustainer of creation, radiance of all radiances, O Twelve-fold Sun, salutations unto Thee!"
            },
          ]
        ),
        createSectionBlock(
          2, 16, 31,
          `खण्ड 2: आदित्य नमस्कार व विजय संकल्प (श्लोक 16 - 31)`,
          `Section 2: Sun Salutations & Victory (Verses 16 - 31)`,
          `सर्वशत्रुजय, आरोग्य, तेज, आत्मबल व अखंड विजय प्रदाता आदित्य हृदय स्तोत्र का समापन।`,
          `Supreme victory, health, energy, and fulfillment through the grace of the Sun God.`,
          [
            {
              shlokaNum: 16,
              sanskrit: "नमः पूर्वाय गिरये पश्चिमायाद्रये नमः।\nज्योतिर्गणानां पतये दिनाधिपतये नमः॥१६॥",
              hindi: "उदयाचल को नमस्कार, अस्ताचल को नमस्कार, ज्योतिर्गणों के स्वामी और दिन के अधिपति सूर्यदेव को नमस्कार है।",
              english: "Salutations to the eastern rising mountain, salutations to the western setting peak, homage to the sovereign of celestial bodies and Lord of the day!"
            },
            {
              shlokaNum: 17,
              sanskrit: "जयाय जयभद्राय हर्यश्वाय नमो नमः।\nनमो नमः सहस्रांशो आदित्याय नमो नमः॥१७॥",
              hindi: "जय स्वरूप, जय और कल्याण प्रदाता, श्याम घोड़ों वाले, सहस्र किरणों वाले भगवान आदित्य को बारंबार नमस्कार है।",
              english: "Salutations to Him who is victory itself, bestower of triumphant blessings, possessor of spirited steeds, thousand-rayed Aditya, salutations again and again!"
            },
            {
              shlokaNum: 18,
              sanskrit: "नम उग्राय वीराय सारङ्गाय नमो नमः।\nनमः पद्मप्रबोधाय मार्तण्डाय नमो नमः॥१८॥",
              hindi: "उग्र, वीर, सारंग, कमल को खिलाने वाले भगवान मार्तंड को बारंबार नमस्कार है।",
              english: "Salutations to the fierce, to the heroic, the swift-moving, the awakener of the lotus, to Martanda, salutations!"
            },
            {
              shlokaNum: 19,
              sanskrit: "ब्रह्मेशानाच्युतेशाय सूर्यायादित्यवर्चसे।\nभास्वते सर्वभक्षाय रौद्राय वपुषे नमः॥१९॥",
              hindi: "ब्रह्मा, शिव और विष्णु के भी स्वामी, सूर्य, आदित्य-वर्चस्वी, भासमान, सबको भस्म करने वाले रौद्र-वपु को नमस्कार है।",
              english: "Lord of Brahma, Shiva, and Vishnu; Surya of solar effulgence, luminous, cosmic consumer, of formidable form, salutations!"
            },
            {
              shlokaNum: 20,
              sanskrit: "तमोघ्नाय हिमघ्नाय शत्रुघ्नायामितात्मने।\nकृतघ्नघ्नाय देवाय ज्योतिषां पतये नमः॥२०॥",
              hindi: "अंधकार के नाशक, शीत के नाशक, शत्रुओं के संहारक, अपरिमित आत्मा, कृतघ्नों को दंड देने वाले ज्योतिर्लिंग देव को नमस्कार है।",
              english: "Destroyer of darkness, destroyer of cold, vanquisher of foes, boundless Self, punisher of the ungrateful, King of Lights, salutations!"
            },
            {
              shlokaNum: 21,
              sanskrit: "तप्तचामीकराभाय वह्नये विश्वकर्मणे।\nनमस्तमोऽभिनिघ्नाय रुचये लोकसाक्षिणे॥२१॥",
              hindi: "तपे हुए सुवर्ण के समान कांति वाले, अग्नि स्वरूप, विश्वकर्मा, अंधकार के नाशक, प्रकाश स्वरूप और जगत के साक्षी को नमस्कार है।",
              english: "Radiant like molten gold, fire incarnate, cosmic architect, dispeller of ignorance, pure effulgence, Witness of the world, salutations!"
            },
            {
              shlokaNum: 22,
              sanskrit: "नाशयत्येष वै भूतं तदेव सृजति प्रभुः।\nपायत्येष तपत्येष वर्षत्येष गभस्तिभिः॥२२॥",
              hindi: "यही प्रभु संपूर्ण जगत का संहार करते हैं और यही पुनः सृजन करते हैं; यही अपनी किरणों से जल सुखाते हैं और यही वर्षा करते हैं।",
              english: "He alone dissolves creation and creates it anew; He draws up waters with His rays and showers them down again as life-giving rain."
            },
            {
              shlokaNum: 23,
              sanskrit: "एष सुप्तेषु जागर्ति भूतेषु परिनिष्ठितः।\nएष एवाग्निहोत्रं च फलं चैवाग्निहोत्रिणाम्॥२३॥",
              hindi: "सब प्राणियों के सो जाने पर भी यही अंतःकरण में जागते रहते हैं; यही अग्निहोत्र हैं और यही अग्निहोत्रियों के यज्ञ का फल हैं।",
              english: "He remains awake within all beings even while they sleep; He is the sacred sacrificial fire and the ultimate fruit of all righteous offerings."
            },
            {
              shlokaNum: 24,
              sanskrit: "वेदाश्च क्रतवश्चैव क्रतूनां फलमेव च।\nयानि कृत्यानि लोकेषु सर्व एष रविः प्रभुः॥२४॥",
              hindi: "समस्त वेद, यज्ञ और यज्ञों के फल, तथा लोकों में किए जाने वाले संपूर्ण कर्मों के स्वामी एकमात्र भगवान रवि हैं।",
              english: "He is the Vedas, the sacrifices, and the fruits of sacrifice; all deeds performed across the cosmos are governed by the sovereign Sun."
            },
            {
              shlokaNum: 25,
              sanskrit: "एनमापत्सु कृच्छ्रेषु कान्तारेषु भयेषु च।\nकीर्तयन् पुरुषः कश्चिन्नावसीदति राघव॥२५॥",
              hindi: "हे राघव! संकटों में, घोर कष्टों में, निर्जन वनों में और भयों के समय जो भी पुरुष इन सूर्यदेव का कीर्तन करता है, वह कभी दुखी नहीं होता।",
              english: "O scion of Raghu! Whoever glorifies this Sun God in times of crisis, great hardships, dense forests, or perils, never falters or sinks in sorrow."
            },
            {
              shlokaNum: 26,
              sanskrit: "पूजयस्वैनमेकाग्रो देवदेवं जगत्पतिम्।\nएतत् त्रिगुणितं जप्त्वा युद्धेषु विजयिष्यसि॥२६॥",
              hindi: "इसलिए एकाग्रचित्त होकर इन देवाधिदेव जगत्पति सूर्यदेव की पूजा करो। इस स्तोत्र का तीन बार पाठ करके तुम युद्ध में निश्चित ही विजय प्राप्त करोगे।",
              english: "Therefore, worship with singular focus this God of gods, Lord of the cosmos. Reciting this hymn thrice, thou shalt assuredly conquer in battle."
            },
            {
              shlokaNum: 27,
              sanskrit: "अस्मिन् क्षणे महाबाहो रावणं त्वं वधिष्यसि।\nएवमुक्त्वा तदाऽगस्त्यो जगाम च यथागतम्॥२७॥",
              hindi: "हे महाबाहो! इसी क्षण तुम रावण का वध करने में समर्थ होगे। ऐसा कहकर महर्षि अगस्त्य जैसे आए थे वैसे ही चले गए।",
              english: "This very hour, O mighty-armed hero, thou shalt slay Ravana! Having spoken thus, the revered sage Agastya departed as he had come."
            },
            {
              shlokaNum: 28,
              sanskrit: "एतच्छ्रुत्वा महातेजा नष्टशोकोऽभवत् तदा।\nधारयामास सुप्रीतो राघवः प्रयतात्मवान्॥२८॥",
              hindi: "महर्षि के इन वचनों को सुनकर परम तेजस्वी श्री राम का शोक नष्ट हो गया; उन्होंने प्रसन्न होकर एकाग्र मन से इसे धारण किया।",
              english: "Hearing these words, the glorious Rama was freed from all despondency; overjoyed and self-composed, He absorbed the hymn within His spirit."
            },
            {
              shlokaNum: 29,
              sanskrit: "आदित्यं प्रेक्ष्य जप्त्वा तु परं हर्षमवाप्तवान्।\nत्रिराचम्य शुचिर्भूत्वा धनुरादाय वीर्यवान्॥२९॥",
              hindi: "सूर्यदेव की ओर देखकर तीन बार आचमन कर पवित्र होकर, इस स्तोत्र का जप किया और अत्यंत हर्ष को प्राप्त कर पराक्रमी राम ने अपना धनुष उठाया।",
              english: "Gazing upon the Sun and chanting the hymn, He experienced supreme ecstasy; sipping water thrice in purification, the heroic Rama took up His mighty bow."
            },
            {
              shlokaNum: 30,
              sanskrit: "रावणं प्रेक्ष्य हृष्टात्मा युद्धाय समुपागमत्।\nसर्वयत्नेन महता वधे तस्य धृतोऽभवत्॥३०॥",
              hindi: "रावण को सामने देखकर अत्यंत उत्साहित मन से वे युद्ध के लिए आगे बढ़े, और संपूर्ण पराक्रम से उसके वध के लिए कृतसंकल्प हुए।",
              english: "Beholding Ravana, Rama advanced toward combat with a thrilled spirit, resolutely determined to destroy the titan with His entire might."
            },
            {
              shlokaNum: 31,
              sanskrit: "अथ रविरवदन्निरीक्ष्य रामं मुदितमनाः परमं प्रहृष्यमाणः।\nनिशिचरपतिसंक्षयं विदित्वा सुरगणमध्यगतो वचस्त्वरेति॥३१॥",
              hindi: "तब देवगणों के मध्य स्थित सूर्यदेव ने रावण के विनाश को निकट जानकर अत्यंत प्रसन्नचित्त होकर श्री राम को देखा और बोले: 'शीघ्र करो!'",
              english: "Then the Sun God in the midst of celestial deities, beholding Rama with a delighted heart and knowing the destruction of the demon king was at hand, proclaimed: 'Make haste!'"
            },
          ]
        )
      ]
    }
  ]
};

export const STOTRAS_CANON_BOOKS = [
  VISHNU_SAHASRANAMA_BOOK,
  SHIVA_TANDAVA_BOOK,
  ADITYA_HRIDAYA_BOOK
];
