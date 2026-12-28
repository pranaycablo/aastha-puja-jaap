import { Capacitor, registerPlugin } from '@capacitor/core';

export interface WidgetPinPluginInterface {
  isPinSupported(): Promise<{ supported: boolean }>;
  pinPanchangWidget(): Promise<{ supported: boolean; requested: boolean }>;
}

export const WidgetPin = registerPlugin<WidgetPinPluginInterface>('WidgetPinPlugin');

export async function checkIsWidgetPinSupported(): Promise<boolean> {
  try {
    const res = await WidgetPin.isPinSupported();
    return Boolean(res?.supported);
  } catch (e) {
    return false;
  }
}

export async function requestAutoPinWidget(isHi = true): Promise<{ success: boolean; message: string }> {
  if (!Capacitor.isNativePlatform()) {
    return {
      success: false,
      message: isHi
        ? 'ऑटो-विजेट सुविधा केवल एंड्रॉइड ऐप पर उपलब्ध है। वेब ब्राउज़र में नीचे दिए गए 3 चरणों का पालन करें।'
        : 'Auto-pin widget is available in the Android app only. On web browsers, follow the 3 steps below.'
    };
  }
  try {
    const isSupported = await checkIsWidgetPinSupported();
    if (!isSupported) {
      return {
        success: false,
        message: isHi
          ? 'इस डिवाइस या लांचर में ऑटो-पिन विजेट समर्थित नहीं है। कृपया नीचे दिए गए 3 चरणों से विजेट लगाएं।'
          : 'Auto-pin widget is not supported on this device or launcher. Please add it using the 3 manual steps below.'
      };
    }

    const res = await WidgetPin.pinPanchangWidget();
    if (res?.requested) {
      return {
        success: true,
        message: isHi
          ? 'विजेट जोड़ने की अनुमति स्क्रीन पर आ गई है। कृपया "जोड़ें / Add" पर टैप करें।'
          : 'Widget prompt opened on your screen. Tap "Add" to place it on your home screen.'
      };
    }
    return {
      success: false,
      message: isHi
        ? 'सिस्टम द्वारा विजेट अनुमति अनुरोध प्रारंभ नहीं हो सका। कृपया मैनुअल विधि अपनाएं।'
        : 'Could not start the system widget prompt. Please use the manual steps below.'
    };
  } catch (err: any) {
    console.warn('Widget auto pin failed:', err);
    return {
      success: false,
      message: isHi
        ? 'विजेट जोड़ने में समस्या आई। कृपया नीचे दिए गए 3 चरणों से मैनुअल विजेट जोड़ें।'
        : 'Could not pin widget automatically. Please add it using the 3 manual steps below.'
    };
  }
}
