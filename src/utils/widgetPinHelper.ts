import { registerPlugin } from '@capacitor/core';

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

export async function requestAutoPinWidget(): Promise<{ success: boolean; message: string }> {
  try {
    const isSupported = await checkIsWidgetPinSupported();
    if (!isSupported) {
      return {
        success: false,
        message: 'इस डिवाइस या लांचर में ऑटो-पिन विजेट समर्थित नहीं है। कृपया नीचे दिए गए 3 चरणों से विजेट लगाएं।'
      };
    }

    const res = await WidgetPin.pinPanchangWidget();
    if (res?.requested) {
      return {
        success: true,
        message: 'विजेट जोड़ने की अनुमति स्क्रीन पर आ गई है। कृपया "Add" या "जोड़ें" पर टैप करें।'
      };
    } else {
      return {
        success: false,
        message: 'सिस्टम द्वारा विजेट अनुमति अनुरोध प्रारंभ नहीं हो सका। कृपया मैनुअल विधि अपनाएं।'
      };
    }
  } catch (err: any) {
    console.warn('Widget auto pin failed:', err);
    return {
      success: false,
      message: 'ऑटो-विजेट सुविधा केवल एंड्रॉइड ऐप पर उपलब्ध है। वेब ब्राउज़र में नीचे दिए गए 3 चरणों का पालन करें।'
    };
  }
}
