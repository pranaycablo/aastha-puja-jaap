/**
 * Central Native Android PDF Save & Share Service.
 * Uses @capacitor/filesystem and @capacitor/share (Capacitor 8) on Android/iOS
 * with scoped-storage-safe Directory.Cache (sharing) and Directory.Documents
 * (app-accessible export), plus web browser download fallback.
 *
 * No broad storage permissions are requested.
 */

import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { sanitizePdfFilename } from './pdfHtmlSecurity';

export interface NativePdfSaveResult {
  fileName: string;
  location: 'native_documents' | 'native_cache' | 'web_blob';
  uri: string;
  displayPath: string;
}

export async function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(new Error('PDF_BASE64_CONVERSION_FAILED'));
    reader.readAsDataURL(blob);
  });
}

async function resolveUniqueNativeFileName(
  baseFileName: string,
  directory: Directory
): Promise<string> {
  const safeName = sanitizePdfFilename(baseFileName);
  const dotIdx = safeName.lastIndexOf('.');
  const stem = dotIdx > 0 ? safeName.slice(0, dotIdx) : safeName;
  const ext = dotIdx > 0 ? safeName.slice(dotIdx) : '.pdf';

  let candidate = safeName;
  for (let i = 1; i <= 20; i++) {
    try {
      await Filesystem.stat({ path: `AasthaReports/${candidate}`, directory });
      candidate = `${stem}_${i}${ext}`;
    } catch {
      return candidate;
    }
  }
  return `${stem}_${Date.now()}${ext}`;
}

export function isNativePlatform(): boolean {
  try {
    return typeof Capacitor !== 'undefined' && Capacitor.isNativePlatform();
  } catch {
    return false;
  }
}

/**
 * Saves a PDF Blob to Android app-accessible Documents directory (scoped-storage safe)
 * or falls back to a browser blob download on web.
 * Does NOT claim the file is in public Downloads unless actually saved there.
 */
export async function savePdfNative(
  rawBlob: Blob,
  rawFileName: string
): Promise<NativePdfSaveResult> {
  const pdfBlob =
    rawBlob.type === 'application/pdf'
      ? rawBlob
      : new Blob([rawBlob], { type: 'application/pdf' });

  if (!isNativePlatform()) {
    const fileName = sanitizePdfFilename(rawFileName);
    const url = URL.createObjectURL(pdfBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.rel = 'noopener';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return {
      fileName,
      location: 'web_blob',
      uri: url,
      displayPath: fileName,
    };
  }

  const base64Data = await blobToBase64(pdfBlob);
  // Use Directory.External (getExternalFilesDir) which is covered by FileProvider's
  // <external-files-path> in file_paths.xml and requires ZERO broad storage permissions.
  const uniqueName = await resolveUniqueNativeFileName(rawFileName, Directory.External);
  const relativePath = `AasthaReports/${uniqueName}`;

  try {
    const writeRes = await Filesystem.writeFile({
      path: relativePath,
      data: base64Data,
      directory: Directory.External,
      recursive: true,
    });
    return {
      fileName: uniqueName,
      location: 'native_documents',
      uri: writeRes.uri,
      displayPath: `App Files/${relativePath}`,
    };
  } catch {
    // Fallback to private cache directory if Documents write fails (e.g. scoped storage constraint)
    const cacheName = await resolveUniqueNativeFileName(rawFileName, Directory.Cache);
    const cachePath = `AasthaReports/${cacheName}`;
    const cacheRes = await Filesystem.writeFile({
      path: cachePath,
      data: base64Data,
      directory: Directory.Cache,
      recursive: true,
    });
    return {
      fileName: cacheName,
      location: 'native_cache',
      uri: cacheRes.uri,
      displayPath: `App Storage/${cachePath}`,
    };
  }
}

/**
 * Shares a saved PDF URI via the native Android Share sheet.
 * Returns 'shared' | 'cancelled' | 'unsupported'.
 */
export async function sharePdfNative(
  uri: string,
  title: string,
  dialogTitle?: string
): Promise<'shared' | 'cancelled' | 'unsupported'> {
  if (!isNativePlatform()) {
    return 'unsupported';
  }
  try {
    await Share.share({
      title,
      text: title,
      url: uri,
      dialogTitle: dialogTitle || title,
    });
    return 'shared';
  } catch (err: any) {
    const msg = String(err?.message || err || '').toLowerCase();
    if (msg.includes('cancel') || msg.includes('abort')) {
      return 'cancelled';
    }
    return 'unsupported';
  }
}
