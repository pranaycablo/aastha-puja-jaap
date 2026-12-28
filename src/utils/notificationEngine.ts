import { LocalNotifications } from '@capacitor/local-notifications';
import { UserProfile, LanguageCode, DeityType, MantraItem } from '../types';
import { DEITY_CONFIG, DEITY_CONFIG_EN } from '../data/mantraDatabase';
import { getPersonalizedSadhanaPlan } from './mantraSuggestionEngine';
import { sadhanaHistoryManager } from './sadhanaHistoryManager';
import { getUserMorningRashifal } from './dailyRashifalEngine';

export type NotificationCategory = 'all' | 'muhurta' | 'sadhana' | 'astrology' | 'report';

export interface SavedPdfReportPayload {
  reportType: 'hast_rekha';
  tier: 0 | 19 | 197;
  title: string;
  userName: string;
  generatedAt: string;
  summaryLines: string[];
  analysisData: any;
  rightHandImage?: string | null;
  leftHandImage?: string | null;
}

export interface DivineNotification {
  id: number;
  title: string;
  body: string;
  category: 'muhurta' | 'sadhana' | 'astrology' | 'report';
  muhurtaType: 'brahma' | 'madhyahna' | 'sandhya' | 'shayan' | 'streak' | 'special' | 'pdf_report';
  timestamp: string;
  read: boolean;
  deityIcon: string;
  actionLabel?: string;
  actionType?: 'jaap' | 'aaj_ka_din' | 'kundali' | 'chalisa' | 'pdf_report';
  suggestedMantra?: MantraItem;
  pdfReportPayload?: SavedPdfReportPayload;
}

const NOTIFICATION_HISTORY_KEY = 'aastha_jaap_notification_history';
const SAVED_PDF_REPORTS_KEY = 'aastha_saved_pdf_reports';

class NotificationEngine {
  private hasPermission: boolean = false;

  constructor() {
    this.checkPermissionStatus();
  }

  async checkPermissionStatus(): Promise<boolean> {
    try {
      const status = await LocalNotifications.checkPermissions();
      this.hasPermission = status.display === 'granted';
      return this.hasPermission;
    } catch {
      // In Web browser or non-supported environment
      if ('Notification' in window) {
        this.hasPermission = Notification.permission === 'granted';
        return this.hasPermission;
      }
      return false;
    }
  }

  async requestPermission(): Promise<boolean> {
    try {
      const res = await LocalNotifications.requestPermissions();
      this.hasPermission = res.display === 'granted';
      return this.hasPermission;
    } catch {
      if ('Notification' in window) {
        const res = await Notification.requestPermission();
        this.hasPermission = res === 'granted';
        return this.hasPermission;
      }
      return false;
    }
  }

  /**
   * Schedule recurring divine notifications customized for the user's Isht Devta & Name
   */
  async scheduleDailyDivineReminders(profile: UserProfile): Promise<void> {
    if (!profile.isProfileSet) {
      try {
        const pending = await LocalNotifications.getPending();
        if (pending.notifications.length > 0) {
          await LocalNotifications.cancel({ notifications: pending.notifications });
        }
      } catch {
        // Ignore on web
      }
      return;
    }

    const isHindi = profile.language === 'hi';
    const deityList = isHindi ? DEITY_CONFIG : DEITY_CONFIG_EN;
    const deity = (deityList && deityList[profile.ishtDevta]) ? deityList[profile.ishtDevta] : (deityList ? deityList.shiva : { label: 'महादेव' });
    const deityLabel = deity?.label ? deity.label.split('(')[0].trim() : 'महादेव';
    const hasName = Boolean(profile.name && profile.name.trim() !== '' && profile.name !== 'साधक');
    const userDisplayName = hasName ? profile.name.trim() : '';

    try {
      // Check runtime notification permission cleanly (do NOT schedule if denied)
      const hasPerm = await this.checkPermissionStatus();
      if (!hasPerm) {
        const granted = await this.requestPermission();
        if (!granted) {
          this.populateNotificationHistory(profile);
          return;
        }
      }

      // Clear previous pending reminders to prevent duplicate stacking
      const pending = await LocalNotifications.getPending();
      if (pending.notifications.length > 0) {
        await LocalNotifications.cancel({ notifications: pending.notifications });
      }

      const plan = getPersonalizedSadhanaPlan(profile, profile.language);

      // 1. Brahma Muhurta Reminder (05:00 AM) - Single-Focus Primary Isht Mantra
      const brahmaTitle = isHindi
        ? (hasName ? `🔱 ब्रह्म मुहूर्त: ${userDisplayName} • ${plan.primaryIshtMantra.nameHi}` : `🔱 ब्रह्म मुहूर्त: ${plan.primaryIshtMantra.nameHi}`)
        : (hasName ? `🔱 Sacred Dawn: ${userDisplayName} • ${plan.primaryIshtMantra.nameHi}` : `🔱 Sacred Dawn: ${plan.primaryIshtMantra.nameHi}`);
      const brahmaBody = isHindi
        ? `ब्रह्म मुहूर्त का समय अमृततुल्य है। अपने इष्ट ${plan.ishtDevtaNameHi} का ध्यान कर "${plan.primaryIshtMantra.nameHi}" की 1 नित्य माला (108 जप) करें।`
        : `Brahma Muhurta is intensely auspicious. Meditate upon ${plan.ishtDevtaNameHi} and chant 1 sacred mala.`;

      // 2. Madhyahna Abhijit Muhurta (12:00 PM) - Midday peace
      const madhyahnaTitle = isHindi
        ? `☀️ मध्याह्न विजय वेला • आज ${plan.optionalDayAlignment.dayNameHi}`
        : `☀️ Midday Abhijit Muhurta`;
      const madhyahnaBody = isHindi
        ? `${plan.optionalDayAlignment.noteHi} मन को एकाग्र कर ॐकार का मानसिक जप करें।`
        : `The most victorious window of the day is here. Recite sacred mantras.`;

      // 3. Sandhya Aarti Kaal Reminder (06:30 PM) - Primary Isht Paath
      const sandhyaTitle = isHindi
        ? `🪔 सांध्य वेला: ${plan.primaryIshtPaath.titleHi}`
        : (hasName ? `🪔 Twilight Aarti: ${userDisplayName}` : `🪔 Twilight Aarti`);
      const sandhyaBody = isHindi
        ? (hasName
            ? `${userDisplayName}, गोधूलि वेला में नित्य सांध्य दीप प्रज्वलित कर "${plan.primaryIshtPaath.titleHi}" का पाठ अथवा इष्ट नाम स्मरण करें।`
            : `गोधूलि वेला में नित्य सांध्य दीप प्रज्वलित कर "${plan.primaryIshtPaath.titleHi}" का पाठ अथवा इष्ट नाम स्मरण करें।`)
        : `Twilight chanting grants profound tranquility. Light the sacred evening lamp.`;

      // 4. Streak Protector Reminder (08:30 PM)
      const streakTitle = isHindi
        ? `🔥 अखंड साधना संकल्प (${profile.dailyStreak || 1} दिन पूर्ण)`
        : `🔥 Sadhana Streak (${profile.dailyStreak || 1} Days Active)`;
      const streakBody = isHindi
        ? (hasName
            ? `${userDisplayName}, आज की दैनिक साधना पूर्ण कर अपनी अविरल निरंतरता (Streak) सुरक्षित रखें।`
            : `आज की दैनिक साधना पूर्ण कर अपनी अविरल निरंतरता (Streak) सुरक्षित रखें।`)
        : (hasName
            ? `${userDisplayName}, complete today's sacred chanting to keep your unbroken streak alive!`
            : `Complete today's sacred chanting to keep your unbroken streak alive!`);

      // 5. Ratri Shayan Shanti Jaap (09:45 PM)
      const ratriTitle = isHindi
        ? `🌙 रात्रि विश्राम पूर्व शान्ति जाप`
        : `🌙 Night Peace & Tranquility Chanting`;
      const ratriBody = isHindi
        ? `शयन से पूर्व 108 मणकों का जाप दिनभर के तनाव, चिंता व नकारात्मक विचारों का शमन करता है।`
        : `Chant for 5 tranquil minutes to release all stress and surrender into peaceful sleep.`;

      // 6. Daily Morning Newspaper Rashifal Alert (07:00 AM)
      // Use an evergreen personalized morning hook so repeating alarms never show a stale day's headline
      const morningRashifal = getUserMorningRashifal(profile);
      const rashifalTitle = isHindi
        ? `🌅 आज का राशिफल • ${morningRashifal.rashiNameHi} राशि`
        : `🌅 Today's Horoscope • ${morningRashifal.rashiNameEn}`;
      const rashifalBody = isHindi
        ? `सुप्रभात! आज का ताज़ा राशिफल, शुभ रंग, शुभ अंक व सरल उपाय देखने के लिए ऐप खोलें।`
        : `Good morning! Open the app to see today's fresh horoscope, lucky color, number & tip.`;

      // Create Android Notification Channel for Android 8.0+ (API 26+)
      try {
        await LocalNotifications.createChannel({
          id: 'aastha_jaap_reminders',
          name: isHindi ? 'आस्था : पूजा जाप' : 'Aastha : Puja Jaap Reminders',
          description: isHindi ? 'दैनिक वैदिक साधना, मुहूर्त व ग्रह गोचर अलर्ट' : 'Daily sadhana, auspicious muhurta & astrological reminders',
          importance: 4,
          visibility: 1
        });
      } catch (channelErr) {
        // Ignored on Web/iOS platforms
      }

      // Schedule notifications respecting user's reminder toggles (default ON)
      let brahmaOn = true;
      let aartiOn = true;
      let rashifalOn = true;
      try {
        if (localStorage.getItem('aastha_rem_brahma') === 'false') brahmaOn = false;
        if (localStorage.getItem('aastha_rem_aarti') === 'false') aartiOn = false;
        if (localStorage.getItem('aastha_rem_rashifal') === 'false') rashifalOn = false;
      } catch {
        // Ignore storage read errors
      }

      const toSchedule = [
        brahmaOn && {
          id: 101,
          title: brahmaTitle,
          body: brahmaBody,
          channelId: 'aastha_jaap_reminders',
          schedule: { on: { hour: 5, minute: 0 }, repeats: true, allowWhileIdle: true },
          smallIcon: 'ic_launcher'
        },
        {
          id: 102,
          title: madhyahnaTitle,
          body: madhyahnaBody,
          channelId: 'aastha_jaap_reminders',
          schedule: { on: { hour: 12, minute: 0 }, repeats: true, allowWhileIdle: true },
          smallIcon: 'ic_launcher'
        },
        aartiOn && {
          id: 103,
          title: sandhyaTitle,
          body: sandhyaBody,
          channelId: 'aastha_jaap_reminders',
          schedule: { on: { hour: 18, minute: 30 }, repeats: true, allowWhileIdle: true },
          smallIcon: 'ic_launcher'
        },
        {
          id: 104,
          title: streakTitle,
          body: streakBody,
          channelId: 'aastha_jaap_reminders',
          schedule: { on: { hour: 20, minute: 30 }, repeats: true, allowWhileIdle: true },
          smallIcon: 'ic_launcher'
        },
        {
          id: 105,
          title: ratriTitle,
          body: ratriBody,
          channelId: 'aastha_jaap_reminders',
          schedule: { on: { hour: 21, minute: 45 }, repeats: true, allowWhileIdle: true },
          smallIcon: 'ic_launcher'
        },
        rashifalOn && {
          id: 106,
          title: rashifalTitle,
          body: rashifalBody,
          channelId: 'aastha_jaap_reminders',
          schedule: { on: { hour: 7, minute: 0 }, repeats: true, allowWhileIdle: true },
          smallIcon: 'ic_launcher'
        }
      ].filter(Boolean) as Array<any>;

      if (toSchedule.length > 0) {
        await LocalNotifications.schedule({ notifications: toSchedule });
      }

      // Populate notification history in Notification Center
      this.populateNotificationHistory(profile);
      await this.checkAndNotifyMissedJaap(profile);
    } catch (e) {
      console.warn('Could not schedule native notifications:', e);
      this.populateNotificationHistory(profile);
    }
  }

  /**
   * Check if user has missed today's Jaap or has an active pending sankalp,
   * and fire or schedule an urgent divine notification to keep their streak & punya intact.
   */
  async checkAndNotifyMissedJaap(profile: UserProfile): Promise<boolean> {
    const isHindi = profile.language === 'hi';
    const hasName = Boolean(profile.name && profile.name.trim() !== '' && profile.name !== 'साधक');
    const userDisplayName = hasName ? profile.name.trim() : '';

    const chantedToday = sadhanaHistoryManager.hasChantedToday();
    const todayTotals = sadhanaHistoryManager.getTodayTotals();
    const activeSankalp = sadhanaHistoryManager.getActiveSankalp();

    // If user has fulfilled their daily target (at least 1 mala or their sankalp quota), no reminder needed
    if (chantedToday && (!activeSankalp || todayTotals.malas >= activeSankalp.dailyTargetMalas)) {
      return false;
    }

    const plan = getPersonalizedSadhanaPlan(profile, profile.language);
    const targetMalas = activeSankalp ? activeSankalp.dailyTargetMalas : 1;
    const remainingMalas = Math.max(1, targetMalas - todayTotals.malas);

    const alertTitle = isHindi
      ? (hasName ? `🔔 ${userDisplayName}: आज का जप शेष है!` : `🔔 आज का पावन जप शेष है!`)
      : (hasName ? `🔔 ${userDisplayName}: Today's Chanting Incomplete!` : `🔔 Today's Chanting Incomplete!`);

    const alertBody = isHindi
      ? activeSankalp
        ? `आपके "${activeSankalp.planName}" का आज का लक्ष्य (${remainingMalas} माला) अभी शेष है। सोने से पूर्व "${plan.primaryIshtMantra.nameHi}" का जप कर पुण्य अर्जित करें।`
        : `आज आपने अभी तक नित्य जप पूर्ण नहीं किया है। अपनी अखंड निरंतरता (${profile.dailyStreak || 1} दिन) सुरक्षित रखने हेतु 1 माला अवश्य फेरें।`
      : `You have pending chanting for today. Complete your sacred mala to maintain your daily streak!`;

    // 1. In-App Notification Center alert: prepend to history
    try {
      const history = this.getNotificationHistory();
      const existingAlert = history.find((h) => h.id === 999);
      if (!existingAlert) {
        const missedNotification: DivineNotification = {
          id: 999,
          title: alertTitle,
          body: alertBody,
          category: 'sadhana',
          muhurtaType: 'streak',
          timestamp: isHindi ? 'आज सांध्य स्मरण' : 'Today Evening Alert',
          read: false,
          deityIcon: '📿',
          actionLabel: isHindi ? '📿 अभी जप पूरा करें' : 'Chant Now',
          actionType: 'jaap',
          suggestedMantra: plan.primaryIshtMantra.mantraItem
        };
        localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify([missedNotification, ...history]));
      }
    } catch (e) {
      console.warn(e);
    }

    // Aggressive 10-second launch notification (id: 999) removed to respect user experience & retention.
    return true;
  }

  getSavedPdfReportNotifications(): DivineNotification[] {
    try {
      const saved = localStorage.getItem(SAVED_PDF_REPORTS_KEY);
      if (saved) return JSON.parse(saved);
    } catch {
      // ignore
    }
    return [];
  }

  addSavedPdfReportNotification(payload: SavedPdfReportPayload): DivineNotification {
    const isHi = (localStorage.getItem('aastha_preferred_language') || 'hi') !== 'en';
    const newNotif: DivineNotification = {
      id: Date.now(),
      title: `📜 ${payload.title} (₹${payload.tier})`,
      body: isHi
        ? `${payload.userName} के लिए तैयार रिपोर्ट ऐप में सेव हो चुकी है। आप इसे कभी भी ऐप में पढ़ सकते हैं या PDF डाउनलोड कर सकते हैं।`
        : `Your report for ${payload.userName} is saved in the app. You can read it anytime or download the PDF.`,
      category: 'report',
      muhurtaType: 'pdf_report',
      timestamp: payload.generatedAt,
      read: false,
      deityIcon: '📜',
      actionLabel: isHi ? '📖 ऐप में पढ़ें / डाउनलोड' : '📖 Read / Download PDF',
      actionType: 'pdf_report',
      pdfReportPayload: payload,
    };

    try {
      const existingReports = this.getSavedPdfReportNotifications();
      const updatedReports = [newNotif, ...existingReports].slice(0, 20);
      // Persist full payload (including base64 images) in IndexedDB to avoid localStorage 5MB QuotaExceededError
      import('./pdfStorageDb')
        .then(({ savePdfRecord }) =>
          savePdfRecord({
            id: newNotif.id,
            createdAt: newNotif.id,
            payload: newNotif as unknown as Record<string, unknown>
          })
        )
        .catch(() => {});

      // Keep lightweight metadata only in localStorage so notifications stay fast & never overflow
      const lightweight = updatedReports.map((n) =>
        n.pdfReportPayload
          ? {
              ...n,
              pdfReportPayload: {
                ...n.pdfReportPayload,
                rightHandImage: null,
                leftHandImage: null
              }
            }
          : n
      );
      localStorage.setItem(SAVED_PDF_REPORTS_KEY, JSON.stringify(lightweight));

      const history = this.getNotificationHistory().filter((n) => n.id !== newNotif.id);
      const lightweightNew = lightweight[0] || newNotif;
      localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify([lightweightNew, ...history]));
    } catch (e) {
      console.warn(e);
    }
    return newNotif;
  }

  /**
   * Populate notification history for in-app Divine Notification Center
   */
  populateNotificationHistory(profile: UserProfile): DivineNotification[] {
    const savedReports = this.getSavedPdfReportNotifications();

    // Do NOT generate Jaap/Muhurta notifications if user has not entered their profile data
    if (!profile.isProfileSet) {
      return savedReports;
    }

    const isHindi = profile.language === 'hi';
    const plan = getPersonalizedSadhanaPlan(profile, profile.language);
    const hasName = Boolean(plan.userName && plan.userName.trim() !== '' && plan.userName !== 'साधक');
    const userDisplayName = hasName ? plan.userName.trim() : '';

    const sampleNotifications: DivineNotification[] = [
      {
        id: 1,
        title: isHindi
          ? (hasName ? `🔱 प्रातः ब्रह्म मुहूर्त: ${userDisplayName} • ${plan.primaryIshtMantra.nameHi}` : `🔱 प्रातः ब्रह्म मुहूर्त: ${plan.primaryIshtMantra.nameHi}`)
          : (hasName ? `🔱 Sacred Dawn: ${userDisplayName} • Daily Mantra` : `🔱 Sacred Dawn: Daily Mantra`),
        body: isHindi
          ? `आज ${plan.dayInfo.dayNameHi.split('(')[0]} का अमृत काल है। अपने इष्ट ${plan.ishtDevtaNameHi} का ध्यान कर "${plan.primaryIshtMantra.nameHi}" की 1 नित्य माला (108 जप) करें।`
          : `Auspicious Brahma Muhurta. Chant 1 sacred mala (108 repetitions) of your daily chosen mantra for inner peace and divine grace.`,
        category: 'muhurta',
        muhurtaType: 'brahma',
        timestamp: isHindi ? 'आज प्रातः 5:00 बजे' : 'Today 5:00 AM',
        read: false,
        deityIcon: '📿',
        actionLabel: isHindi ? `📿 "${plan.primaryIshtMantra.nameHi.slice(0, 14)}..." जपें` : 'Chant Now',
        actionType: 'jaap',
        suggestedMantra: plan.primaryIshtMantra.mantraItem
      },
      {
        id: 2,
        title: isHindi
          ? `☀️ मध्याह्न विजय वेला • आज ${plan.optionalDayAlignment.dayNameHi}`
          : `☀️ Midday Abhijit Muhurta`,
        body: isHindi
          ? `${plan.optionalDayAlignment.noteHi} मन को एकाग्र कर ॐकार का मानसिक जप करें।`
          : `Midday astrological window. Meditate upon supreme consciousness.`,
        category: 'muhurta',
        muhurtaType: 'madhyahna',
        timestamp: isHindi ? 'दोपहर 12:00 बजे' : 'Today 12:00 PM',
        read: false,
        deityIcon: '☀️',
        actionLabel: isHindi ? `📿 ध्यान व जप` : 'Chant Now',
        actionType: 'jaap'
      },
      {
        id: 3,
        title: isHindi
          ? `📖 सांध्य वेला: ${plan.primaryIshtPaath.titleHi}`
          : `📖 Twilight Devotion: Evening Prayer`,
        body: isHindi
          ? (hasName
              ? `${userDisplayName}, गोधूलि वेला में नित्य सांध्य दीप प्रज्वलित कर "${plan.primaryIshtPaath.titleHi}" का पाठ अथवा इष्ट नाम स्मरण करें।`
              : `गोधूलि वेला में नित्य सांध्य दीप प्रज्वलित कर "${plan.primaryIshtPaath.titleHi}" का पाठ अथवा इष्ट नाम स्मरण करें।`)
          : `Twilight Aarti hour. Light the sacred lamp and recite your daily evening prayer.`,
        category: 'muhurta',
        muhurtaType: 'sandhya',
        timestamp: isHindi ? 'आज सायं 6:30 बजे' : 'Today 6:30 PM',
        read: false,
        deityIcon: '📖',
        actionLabel: isHindi ? `📖 ${plan.primaryIshtPaath.titleHi.slice(0, 14)}...` : 'Read Paath',
        actionType: 'chalisa'
      },
      {
        id: 4,
        title: isHindi
          ? `🪐 आज का दिन: व्यक्तिगत पंचांग व ग्रह-गोचर`
          : `🪐 Today's Outlook: Personalized Panchang`,
        body: isHindi
          ? (hasName && profile.dob
              ? `${userDisplayName}, आज आपके मूलांक ${plan.moolank} के अनुसार शुभ रंग (${plan.dayInfo.auspiciousColorHi}), अंक व दिशा शूल की गणना उपलब्ध है।`
              : `जन्म विवरण (नाम व जन्म तिथि) दर्ज करने पर आपका व्यक्तिगत शुभ रंग, शुभ अंक व पंचांग मार्गदर्शन उपलब्ध होगा।`)
          : (hasName && profile.dob
              ? `${userDisplayName}, your personalized lucky color, numbers and cosmic muhurtas are ready.`
              : `Enter your birth details to unlock your personal lucky color, number, and cosmic guide.`),
        category: 'astrology',
        muhurtaType: 'special',
        timestamp: isHindi ? 'आज प्रातः 7:00 बजे' : 'Today 7:00 AM',
        read: false,
        deityIcon: '🪐',
        actionLabel: isHindi ? '🌅 आज का दिन देखें' : 'View Today\'s Guide',
        actionType: 'aaj_ka_din'
      },
      {
        id: 5,
        title: isHindi
          ? `🔥 अखंड साधना संकल्प (${profile.dailyStreak || 1} दिन पूर्ण)`
          : `🔥 Sadhana Streak (${profile.dailyStreak || 1} Days Active)`,
        body: isHindi
          ? `आपकी साधना अविरल चल रही है। कुल ${profile.totalMalasCompletedAllTime || 0} मालाएं पूर्ण हो चुकी हैं। आज का नित्य लक्ष्य पूर्ण कर अपनी ऊर्जा को अखंड रखें।`
          : `Your sadhana is unbroken. Total ${profile.totalMalasCompletedAllTime || 0} malas completed. Keep your sacred devotion alive!`,
        category: 'sadhana',
        muhurtaType: 'streak',
        timestamp: isHindi ? 'आज सायं 8:30 बजे' : 'Today 8:30 PM',
        read: true,
        deityIcon: '🔥',
        actionLabel: isHindi ? '📿 लक्ष्य पूर्ण करें' : 'Complete Daily Goal',
        actionType: 'jaap'
      },
      {
        id: 6,
        title: isHindi
          ? `🌙 रात्रि शान्ति व आत्म-समर्पण जप`
          : `🌙 Night Calm & Meditative Surrender`,
        body: isHindi
          ? `शयन से पूर्व 108 मणकों का जाप दिनभर के तनाव, चिंता व नकारात्मक विचारों का शमन कर सुखद निद्रा प्रदान करता है।`
          : `Chanting 108 beads before sleep dissolves worldly anxiety and brings deep meditative tranquility.`,
        category: 'sadhana',
        muhurtaType: 'shayan',
        timestamp: isHindi ? 'कल रात्रि 9:45 बजे' : 'Yesterday 9:45 PM',
        read: true,
        deityIcon: '✨',
        actionLabel: isHindi ? '📿 शांति जप' : 'Night Chanting',
        actionType: 'jaap'
      }
    ];

    try {
      const todayDateKey = `${new Date().toDateString()}_${isHindi ? 'hi' : 'en'}`;
      const existingDate = localStorage.getItem('aastha_notification_date_key');
      if (existingDate !== todayDateKey) {
        const merged = [...savedReports, ...sampleNotifications];
        localStorage.setItem('aastha_notification_date_key', todayDateKey);
        localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(merged));
        return merged;
      }
      const existing = localStorage.getItem(NOTIFICATION_HISTORY_KEY);
      if (!existing) {
        const merged = [...savedReports, ...sampleNotifications];
        localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(merged));
        return merged;
      }
      const parsed: DivineNotification[] = JSON.parse(existing);
      const existingIds = new Set(parsed.map((p) => p.id));
      const missingReports = savedReports.filter((r) => !existingIds.has(r.id));
      return [...missingReports, ...parsed];
    } catch {
      return [...savedReports, ...sampleNotifications];
    }
  }

  getNotificationHistory(): DivineNotification[] {
    try {
      const saved = localStorage.getItem(NOTIFICATION_HISTORY_KEY);
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.warn(e);
    }
    return [];
  }

  getUnreadCount(): number {
    const list = this.getNotificationHistory();
    return list.filter((n) => !n.read).length;
  }

  markAllAsRead(): void {
    try {
      const list = this.getNotificationHistory();
      const updated = list.map((n) => ({ ...n, read: true }));
      localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  }

  markAsRead(id: number): void {
    try {
      const list = this.getNotificationHistory();
      const updated = list.map((n) => (n.id === id ? { ...n, read: true } : n));
      localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  }

  deleteNotification(id: number): void {
    try {
      const list = this.getNotificationHistory();
      const updated = list.filter((n) => n.id !== id);
      localStorage.setItem(NOTIFICATION_HISTORY_KEY, JSON.stringify(updated));
    } catch (e) {
      console.warn(e);
    }
  }

  clearHistory(): void {
    try {
      localStorage.removeItem(NOTIFICATION_HISTORY_KEY);
    } catch (e) {
      console.warn(e);
    }
  }
}

export const notificationEngine = new NotificationEngine();
