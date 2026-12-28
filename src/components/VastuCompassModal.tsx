import React, { useState } from 'react';
import { X, Compass, CheckCircle2, AlertTriangle, Sparkles } from 'lucide-react';
import { LanguageCode } from '../types';

interface VastuCompassModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: LanguageCode;
}

type VastuZoneId = 'N' | 'NNE' | 'NE' | 'ENE' | 'E' | 'ESE' | 'SE' | 'SSE' | 'S' | 'SSW' | 'SW' | 'WSW' | 'W' | 'WNW' | 'NW' | 'NNW';
type RoomType = 'main_door' | 'pooja' | 'kitchen' | 'master_bedroom' | 'toilet' | 'cash_locker' | 'study';

interface ZoneMeta {
  id: VastuZoneId;
  nameHi: string;
  nameEn: string;
  elementHi: string;
  deityHi: string;
  colorHi: string;
  idealRooms: RoomType[];
  avoidRooms: RoomType[];
}

const VASTU_ZONES: ZoneMeta[] = [
  { id: 'N', nameHi: 'उत्तर (North - कुबेर)', nameEn: 'North (Kubera)', elementHi: 'जल तत्व', deityHi: 'कुबेर व बुध', colorHi: 'हरा / हल्का नीला', idealRooms: ['cash_locker', 'main_door', 'study'], avoidRooms: ['kitchen', 'toilet'] },
  { id: 'NNE', nameHi: 'उत्तर-ईशान (NNE)', nameEn: 'North-North-East', elementHi: 'जल तत्व', deityHi: 'धन्वंतरि', colorHi: 'नीला / सफेद', idealRooms: ['pooja', 'study'], avoidRooms: ['kitchen', 'toilet'] },
  { id: 'NE', nameHi: 'ईशान कोण (North-East)', nameEn: 'North-East (Ishaan)', elementHi: 'जल + आकाश', deityHi: 'भगवान शिव व बृहस्पति', colorHi: 'पीला / क्रीम / सफेद', idealRooms: ['pooja', 'main_door', 'study'], avoidRooms: ['toilet', 'kitchen', 'master_bedroom'] },
  { id: 'ENE', nameHi: 'पूर्व-ईशान (ENE)', nameEn: 'East-North-East', elementHi: 'वायु + जल', deityHi: 'पर्जन्य व सूर्य', colorHi: 'हल्का हरा / पीला', idealRooms: ['pooja', 'study', 'main_door'], avoidRooms: ['toilet'] },
  { id: 'E', nameHi: 'पूर्व (East - सूर्य)', nameEn: 'East (Surya)', elementHi: 'वायु तत्व', deityHi: 'इन्द्र व सूर्यदेव', colorHi: 'सफेद / हल्का नारंगी', idealRooms: ['main_door', 'pooja', 'study'], avoidRooms: ['toilet'] },
  { id: 'ESE', nameHi: 'पूर्व-आग्नेय (ESE)', nameEn: 'East-South-East', elementHi: 'वायु तत्व', deityHi: 'मंथन क्षेत्र', colorHi: 'क्रीम / हल्का हरा', idealRooms: ['study'], avoidRooms: ['pooja', 'cash_locker', 'kitchen'] },
  { id: 'SE', nameHi: 'आग्नेय कोण (South-East)', nameEn: 'South-East (Agneya)', elementHi: 'अग्नि तत्व', deityHi: 'अग्निदेव व शुक्र', colorHi: 'लाल / गुलाबी / केसरिया', idealRooms: ['kitchen'], avoidRooms: ['pooja', 'toilet', 'cash_locker'] },
  { id: 'SSE', nameHi: 'दक्षिण-आग्नेय (SSE)', nameEn: 'South-South-East', elementHi: 'अग्नि तत्व', deityHi: 'शक्ति व बल', colorHi: 'लाल / कॉपर', idealRooms: ['kitchen', 'master_bedroom'], avoidRooms: ['pooja'] },
  { id: 'S', nameHi: 'दक्षिण (South - यम)', nameEn: 'South (Yama)', elementHi: 'अग्नि + पृथ्वी', deityHi: 'यम व मंगल', colorHi: 'लाल / भूरा', idealRooms: ['master_bedroom'], avoidRooms: ['pooja', 'main_door'] },
  { id: 'SSW', nameHi: 'दक्षिण-नैऋत्य (SSW)', nameEn: 'South-South-West', elementHi: 'पृथ्वी तत्व', deityHi: 'विसर्जन क्षेत्र', colorHi: 'पीला / मिट्टी रंग', idealRooms: ['toilet'], avoidRooms: ['pooja', 'kitchen', 'cash_locker'] },
  { id: 'SW', nameHi: 'नैऋत्य कोण (South-West)', nameEn: 'South-West (Nairitya)', elementHi: 'पृथ्वी तत्व', deityHi: 'पितृ व राहु', colorHi: 'पीला / भूरा / गोल्डन', idealRooms: ['master_bedroom', 'cash_locker'], avoidRooms: ['pooja', 'toilet', 'main_door'] },
  { id: 'WSW', nameHi: 'पश्चिम-नैऋत्य (WSW)', nameEn: 'West-South-West', elementHi: 'पृथ्वी + आकाश', deityHi: 'विद्या व बचत', colorHi: 'सफेद / पीला', idealRooms: ['study', 'cash_locker'], avoidRooms: ['toilet'] },
  { id: 'W', nameHi: 'पश्चिम (West - वरुण)', nameEn: 'West (Varuna)', elementHi: 'आकाश तत्व', deityHi: 'वरुण देव व शनि', colorHi: 'सफेद / नीला', idealRooms: ['main_door', 'study', 'cash_locker', 'master_bedroom'], avoidRooms: ['kitchen'] },
  { id: 'WNW', nameHi: 'पश्चिम-वायव्य (WNW)', nameEn: 'West-North-West', elementHi: 'आकाश तत्व', deityHi: 'शोधन क्षेत्र', colorHi: 'सफेद / ग्रे', idealRooms: ['toilet'], avoidRooms: ['pooja', 'cash_locker', 'master_bedroom'] },
  { id: 'NW', nameHi: 'वायव्य कोण (North-West)', nameEn: 'North-West (Vayavya)', elementHi: 'आकाश तत्व', deityHi: 'वायुदेव व चन्द्रमा', colorHi: 'सफेद / क्रीम', idealRooms: ['study'], avoidRooms: ['master_bedroom', 'toilet'] },
  { id: 'NNW', nameHi: 'उत्तर-वायव्य (NNW)', nameEn: 'North-North-West', elementHi: 'जल + वायु', deityHi: 'रति व आकर्षण', colorHi: 'नीला / सफेद', idealRooms: ['master_bedroom'], avoidRooms: ['pooja'] },
];

const ROOM_OPTIONS: { id: RoomType; labelHi: string; labelEn: string }[] = [
  { id: 'main_door', labelHi: '🚪 मुख्य द्वार (Main Entrance)', labelEn: 'Main Entrance' },
  { id: 'pooja', labelHi: '🛕 पूजा घर / मंदिर', labelEn: 'Pooja Room' },
  { id: 'kitchen', labelHi: '🔥 रसोई घर (Kitchen)', labelEn: 'Kitchen' },
  { id: 'master_bedroom', labelHi: '🛏️ मुख्य शयनकक्ष (Bedroom)', labelEn: 'Master Bedroom' },
  { id: 'cash_locker', labelHi: '💰 तिजोरी / धन स्थान', labelEn: 'Cash / Locker' },
  { id: 'study', labelHi: '📚 अध्ययन / ऑफिस कक्ष', labelEn: 'Study / Office' },
  { id: 'toilet', labelHi: '🚿 शौचालय (Toilet)', labelEn: 'Toilet' },
];

export const VastuCompassModal: React.FC<VastuCompassModalProps> = ({ isOpen, onClose, language = 'hi' }) => {
  const isHi = language === 'hi';
  const [selectedZone, setSelectedZone] = useState<VastuZoneId>('NE');
  const [selectedRoom, setSelectedRoom] = useState<RoomType>('pooja');

  if (!isOpen) return null;

  const zone = VASTU_ZONES.find((z) => z.id === selectedZone) || VASTU_ZONES[2];
  const isIdeal = zone.idealRooms.includes(selectedRoom);
  const isAvoid = zone.avoidRooms.includes(selectedRoom);

  const score = isIdeal ? 96 : isAvoid ? 32 : 70;
  const verdictText = isHi
    ? (isIdeal
      ? 'अति उत्तम (शास्त्र सम्मत वास्तु)'
      : isAvoid
        ? 'वास्तु दोष (बिना तोड़-फोड़ उपाय करें)'
        : 'सामान्य स्थिति (रंग व धातु से संतुलन करें)')
    : (isIdeal
      ? 'Highly Auspicious (Vastu Aligned)'
      : isAvoid
        ? 'Vastu Imbalance (Apply Non-Demolition Remedy)'
        : 'Moderate Alignment (Balance with Color & Metal)');

  const remedyText = isHi
    ? (isIdeal
      ? `इस दिशा में ${zone.colorHi} रंग का उपयोग शुभ फल को बढ़ाएगा। नित्य प्रातः स्वच्छता और दीपक जलाएं।`
      : isAvoid
        ? `बिना तोड़-फोड़ उपाय: इस स्थान पर ${zone.colorHi} रंग की पट्टी/बल्ब लगाएं, एक तांबे/पीतल का वास्तु पिरामिड रखें और सात्विक कपूर जलाएं।`
        : `संतुलन उपाय: यहाँ ${zone.colorHi} रंग का प्रयोग बढ़ाएं और ${zone.deityHi} का स्मरण करें।`)
    : (isIdeal
      ? 'Keep this zone clean, bright, and light a daily morning diya for auspicious results.'
      : isAvoid
        ? 'Non-demolition remedy: Place a brass/copper Vastu pyramid, use balanced zone colors, and burn pure camphor.'
        : 'Keep this zone clutter-free and enhance natural light for steady harmony.');

  return (
    <div
      role="dialog"
      aria-modal="true" className="fixed inset-0 z-50 bg-[#FFFDF9] flex flex-col w-full h-full pb-[env(safe-area-inset-bottom,0px)] overflow-hidden animate-fadeIn">
      <div className="bg-gradient-to-r from-[#7C2D12] via-[#9A3412] to-[#7C2D12] border-b-2 border-amber-400/90 text-white px-4 py-2.5 pt-[max(0.6rem,env(safe-area-inset-top,0px))] flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-amber-300" />
          <h2 className="text-sm sm:text-base font-black">
            {isHi ? '16-ज़ोन वैदिक वास्तु' : '16-Zone Vastu'}
          </h2>
        </div>
        <button type="button" onClick={onClose} className="p-1.5 rounded-full bg-white/15 hover:bg-white/25">
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-3 sm:p-4 space-y-4 max-w-2xl mx-auto w-full">
        <div className="bg-white border border-amber-200 rounded-2xl p-3.5 shadow-2xs space-y-3">
          <div>
            <label className="block text-xs font-black text-orange-950 mb-1.5">
              {isHi ? '1. कौन-सा स्थान / कमरा जांचना है?' : '1. Select Room / Placement'}
            </label>
            <select
              value={selectedRoom}
              onChange={(e) => setSelectedRoom(e.target.value as RoomType)}
              className="w-full p-2.5 rounded-xl border border-amber-300 bg-amber-50/40 text-sm font-bold text-gray-900"
            >
              {ROOM_OPTIONS.map((r) => (
                <option key={r.id} value={r.id}>{isHi ? r.labelHi : r.labelEn}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-black text-orange-950 mb-1.5">
              {isHi ? '2. 16-दिशा ज़ोन चुनें:' : '2. Select 16-Direction Zone:'}
            </label>
            <div className="grid grid-cols-4 gap-1.5">
              {VASTU_ZONES.map((z) => (
                <button
                  key={z.id}
                  type="button"
                  onClick={() => setSelectedZone(z.id)}
                  className={`py-2 px-1 rounded-xl border text-xs font-black transition-all ${
                    selectedZone === z.id
                      ? 'bg-orange-600 text-white border-orange-700 shadow-sm'
                      : 'bg-amber-50/60 text-amber-950 border-amber-200 hover:bg-amber-100'
                  }`}
                >
                  {z.id}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className={`rounded-2xl p-4 border-2 shadow-sm space-y-2.5 ${
          isIdeal ? 'bg-emerald-50 border-emerald-300' : isAvoid ? 'bg-rose-50 border-rose-300' : 'bg-amber-50 border-amber-300'
        }`}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {isIdeal ? <CheckCircle2 className="w-5 h-5 text-emerald-600" /> : <AlertTriangle className={`w-5 h-5 ${isAvoid ? 'text-rose-600' : 'text-amber-600'}`} />}
              <h3 className="text-sm font-black text-gray-900">{isHi ? zone.nameHi : zone.nameEn}</h3>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white text-xs font-black shadow-2xs">
              {isHi ? `स्कोर: ${score}/100` : `Score: ${score}/100`}
            </span>
          </div>

          <p className="text-xs font-black text-gray-800">{verdictText}</p>
          <div className="grid grid-cols-2 gap-2 text-xs bg-white/80 p-2.5 rounded-xl border border-black/5">
            <div><strong>{isHi ? 'तत्व:' : 'Element:'}</strong> {isHi ? zone.elementHi : zone.elementHi.replace('जल तत्व', 'Water').replace('वायु तत्व', 'Air').replace('अग्नि तत्व', 'Fire').replace('पृथ्वी तत्व', 'Earth').replace('आकाश तत्व', 'Space').replace('जल', 'Water').replace('वायु', 'Air').replace('अग्नि', 'Fire').replace('पृथ्वी', 'Earth').replace('आकाश', 'Space')}</div>
            <div><strong>{isHi ? 'अधिपति:' : 'Deity:'}</strong> {isHi ? zone.deityHi : zone.deityHi.replace('कुबेर व बुध', 'Kubera & Mercury').replace('धन्वंतरि', 'Dhanvantari').replace('भगवान शिव व बृहस्पति', 'Lord Shiva & Jupiter').replace('पर्जन्य व सूर्य', 'Parjanya & Sun').replace('इन्द्र व सूर्यदेव', 'Indra & Sun').replace('मंथन क्षेत्र', 'Churning / Analysis Zone').replace('अग्निदेव व शुक्र', 'Agni & Venus').replace('शक्ति व बल', 'Strength & Power').replace('यम व मंगल', 'Yama & Mars').replace('विसर्जन क्षेत्र', 'Disposal Zone').replace('पितृ व राहु', 'Ancestors & Rahu').replace('विद्या व बचत', 'Education & Savings').replace('वरुण देव व शनि', 'Varuna & Saturn').replace('शोधन क्षेत्र', 'Release / Detox Zone').replace('वायुदेव व चन्द्रमा', 'Vayu & Moon').replace('रति व आकर्षण', 'Attraction Zone')}</div>
            <div className="col-span-2"><strong>{isHi ? 'शुभ रंग:' : 'Auspicious Color:'}</strong> {isHi ? zone.colorHi : zone.colorHi.replace('हल्का नीला', 'Light Blue').replace('हल्का हरा', 'Light Green').replace('हल्का नारंगी', 'Light Orange').replace('मिट्टी रंग', 'Earthy Brown').replace('हरा', 'Green').replace('नीला', 'Blue').replace('सफेद', 'White').replace('पीला', 'Yellow').replace('क्रीम', 'Cream').replace('लाल', 'Red').replace('गुलाबी', 'Pink').replace('केसरिया', 'Saffron').replace('कॉपर', 'Copper').replace('भूरा', 'Brown').replace('गोल्डन', 'Golden').replace('ग्रे', 'Grey')}</div>
          </div>
          <div className="text-xs text-gray-800 bg-white/90 p-2.5 rounded-xl border border-black/5 flex items-start gap-2">
            <Sparkles className="w-4 h-4 text-orange-600 shrink-0 mt-0.5" />
            <span><strong>{isHi ? 'शास्त्रोक्त उपाय:' : 'Vedic Remedy:'}</strong> {remedyText}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
