import { LocalNotifications } from '@capacitor/local-notifications';
import { isNativePlatform, savePdfNative, sharePdfNative } from './nativePdfService';
import { sanitizePdfFilename } from './pdfHtmlSecurity';

let lastDownloadedPdf: { url: string; fileName: string; blob: Blob; nativeUri?: string; displayPath?: string } | null = null;
let listenerRegistered = false;

function ensureNotificationListener() {
  if (listenerRegistered) return;
  listenerRegistered = true;

  try {
    LocalNotifications.addListener('localNotificationActionPerformed', (event) => {
      const extra = event.notification?.extra;
      if (extra?.action === 'open_pdf' && lastDownloadedPdf) {
        openPdfFromMemory(lastDownloadedPdf);
      }
    });
  } catch {
    // Ignore on unsupported web environments
  }
}

function openPdfFromMemory(pdfData: { url: string; fileName: string; blob: Blob; nativeUri?: string }) {
  if (pdfData.nativeUri && isNativePlatform()) {
    sharePdfNative(pdfData.nativeUri, pdfData.fileName).catch(() => {});
    return;
  }
  try {
    const win = window.open(pdfData.url, '_blank');
    if (!win) {
      const link = document.createElement('a');
      link.href = pdfData.url;
      link.download = pdfData.fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  } catch {
    // Fallback
  }
}

export function sanitizePdfFileName(rawName: string): string {
  return sanitizePdfFilename(rawName);
}

/**
 * Downloads/saves a PDF Blob reliably on both Native Android (via @capacitor/filesystem
 * + @capacitor/share) and Web browsers, and sends a notification with the actual save location.
 */
export async function downloadPdfWithNotification(
  rawBlob: Blob,
  rawFileName: string,
  isHi = true
): Promise<{ fileName: string; url: string; displayPath?: string; nativeUri?: string }> {
  ensureNotificationListener();

  const pdfBlob =
    rawBlob.type === 'application/pdf'
      ? rawBlob
      : new Blob([rawBlob], { type: 'application/pdf' });

  const saveRes = await savePdfNative(pdfBlob, rawFileName);
  const fileName = saveRes.fileName;
  const url = saveRes.uri;

  // Keep latest PDF reference for notification tap action
  if (lastDownloadedPdf?.url && lastDownloadedPdf.url.startsWith('blob:')) {
    const oldUrl = lastDownloadedPdf.url;
    setTimeout(() => URL.revokeObjectURL(oldUrl), 30000);
  }
  lastDownloadedPdf = {
    url,
    fileName,
    blob: pdfBlob,
    nativeUri: saveRes.location !== 'web_blob' ? saveRes.uri : undefined,
    displayPath: saveRes.displayPath,
  };

  // Send Mobile Notification (Capacitor LocalNotifications) with Web fallback
  const title = isHi ? `📄 रिपोर्ट सहेजी गई` : `📄 Report Saved`;
  const body = isHi
    ? `${saveRes.displayPath} में सुरक्षित है। खोलने/शेयर करने के लिए टैप करें।`
    : `Saved to ${saveRes.displayPath}. Tap to open or share.`;

  try {
    const perm = await LocalNotifications.checkPermissions();
    let granted = perm.display === 'granted';
    if (!granted) {
      const req = await LocalNotifications.requestPermissions();
      granted = req.display === 'granted';
    }
    if (granted) {
      await LocalNotifications.schedule({
        notifications: [
          {
            id: Math.floor((Date.now() % 900000) + Math.floor(Math.random() * 99999)),
            title,
            body,
            schedule: { at: new Date(Date.now() + 300) },
            extra: { action: 'open_pdf', fileName },
          },
        ],
      });
    }
  } catch {
    // Web Notification fallback
    try {
      if ('Notification' in window) {
        if (Notification.permission === 'default') {
          await Notification.requestPermission();
        }
        if (Notification.permission === 'granted') {
          const notif = new Notification(title, { body });
          notif.onclick = () => {
            if (lastDownloadedPdf) openPdfFromMemory(lastDownloadedPdf);
          };
        }
      }
    } catch {
      // Ignore notification errors
    }
  }

  return {
    fileName,
    url,
    displayPath: saveRes.displayPath,
    nativeUri: saveRes.location !== 'web_blob' ? saveRes.uri : undefined,
  };
}
