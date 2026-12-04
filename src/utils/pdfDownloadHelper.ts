import { LocalNotifications } from '@capacitor/local-notifications';

let lastDownloadedPdf: { url: string; fileName: string; blob: Blob } | null = null;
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

function openPdfFromMemory(pdfData: { url: string; fileName: string; blob: Blob }) {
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
  const cleaned = rawName
    .replace(/[^\x20-\x7E]/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^_+|_+$/g, '');
  const base = cleaned || 'Aastha_Report';
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}

/**
 * Downloads a PDF Blob reliably (without premature URL revocation that corrupts files)
 * and sends a mobile/desktop notification that opens the PDF when tapped.
 */
export async function downloadPdfWithNotification(
  rawBlob: Blob,
  rawFileName: string,
  isHi = true
): Promise<{ fileName: string; url: string }> {
  ensureNotificationListener();

  const fileName = sanitizePdfFileName(rawFileName);
  const pdfBlob =
    rawBlob.type === 'application/pdf'
      ? rawBlob
      : new Blob([rawBlob], { type: 'application/pdf' });

  const url = URL.createObjectURL(pdfBlob);

  // Keep latest PDF in memory for notification tap action
  if (lastDownloadedPdf?.url) {
    const oldUrl = lastDownloadedPdf.url;
    setTimeout(() => URL.revokeObjectURL(oldUrl), 30000);
  }
  lastDownloadedPdf = { url, fileName, blob: pdfBlob };

  // Trigger reliable browser/WebView download
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  // Send Mobile Notification (Capacitor LocalNotifications) with Web fallback
  const title = isHi ? `📄 रिपोर्ट डाउनलोड पूर्ण` : `📄 Report Downloaded`;
  const body = isHi
    ? `${fileName} तैयार है। देखने के लिए यहाँ टैप करें।`
    : `${fileName} is ready. Tap here to open.`;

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
            id: Math.floor(Date.now() % 1000000),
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

  return { fileName, url };
}
