/**
 * Generates a 1080x1350 (4:5) premium royal maroon & gold PNG Divine Status Card
 * with centered Deity image, radial aura, ornate borders, blessing, user name,
 * and Play Store app link badge.
 *
 * Note: PNG/JPG pixels cannot contain clickable hyperlinks; the clickable URL
 * is embedded in the WhatsApp/share caption (`shareText`) alongside the image.
 */

import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';

export const PLAY_STORE_APP_URL =
  'https://play.google.com/store/apps/details?id=com.aasthapujajaap.app';

export interface StatusCardSharePayload {
  deityImageSrc: string;
  deityName: string;
  weekdayName: string;
  mantraText: string;
  userName: string;
  dedicationLine: string;
  blessingLine: string;
  appBrandLine: string;
  shareText: string;
  appUrl?: string;
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (e) => reject(e);
    img.src = src;
  });
}

export async function generateStatusCardPngBlob(
  payload: StatusCardSharePayload
): Promise<Blob | null> {
  if (typeof document === 'undefined') return null;

  const W = 1080;
  const H = 1350;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  // Luminous Satvik Sunrise Saffron & Warm Cream gradient background (positive & uplifting)
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#FFFDF7');
  bg.addColorStop(0.38, '#FFF0D1');
  bg.addColorStop(0.74, '#FFE0B0');
  bg.addColorStop(1, '#FFD093');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Warm radiant golden halo behind deity portrait
  const aura = ctx.createRadialGradient(W / 2, 415, 60, W / 2, 415, 430);
  aura.addColorStop(0, 'rgba(255, 255, 255, 0.90)');
  aura.addColorStop(0.50, 'rgba(251, 191, 36, 0.28)');
  aura.addColorStop(1, 'rgba(245, 158, 11, 0)');
  ctx.fillStyle = aura;
  ctx.fillRect(0, 0, W, 900);

  // Double ornate saffron-gold borders
  ctx.strokeStyle = 'rgba(217, 119, 6, 0.72)';
  ctx.lineWidth = 6;
  ctx.strokeRect(26, 26, W - 52, H - 52);

  ctx.strokeStyle = 'rgba(234, 88, 12, 0.30)';
  ctx.lineWidth = 2;
  ctx.strokeRect(42, 42, W - 84, H - 84);

  // Corner ornaments
  const corners: Array<[number, number]> = [
    [42, 42],
    [W - 42, 42],
    [42, H - 42],
    [W - 42, H - 42]
  ];
  ctx.fillStyle = '#D97706';
  for (const [cx, cy] of corners) {
    ctx.beginPath();
    ctx.arc(cx, cy, 8, 0, Math.PI * 2);
    ctx.fill();
  }

  // Top Weekday Pill with warm saffron gradient
  const pillW = 400;
  const pillH = 58;
  const pillX = (W - pillW) / 2;
  const pillGrad = ctx.createLinearGradient(pillX, 66, pillX + pillW, 124);
  pillGrad.addColorStop(0, '#EA580C');
  pillGrad.addColorStop(0.5, '#F97316');
  pillGrad.addColorStop(1, '#EA580C');
  ctx.fillStyle = pillGrad;
  ctx.beginPath();
  ctx.roundRect(pillX, 66, pillW, pillH, 29);
  ctx.fill();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = 'bold 34px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`✦ ${payload.weekdayName} ✦`, W / 2, 108);

  // Centered Complete Deity Image with soft golden frame
  const imgBoxSize = 480;
  const imgX = (W - imgBoxSize) / 2;
  const imgY = 154;

  ctx.save();
  ctx.shadowColor = 'rgba(217, 119, 6, 0.28)';
  ctx.shadowBlur = 28;
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgBoxSize, imgBoxSize, 38);
  ctx.fillStyle = '#FFF7ED';
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgBoxSize, imgBoxSize, 38);
  ctx.clip();
  ctx.fillStyle = '#FFF7ED';
  ctx.fillRect(imgX, imgY, imgBoxSize, imgBoxSize);

  try {
    const img = await loadImage(payload.deityImageSrc);
    const scale = Math.min(imgBoxSize / img.width, imgBoxSize / img.height);
    const drawW = img.width * scale;
    const drawH = img.height * scale;
    const drawX = imgX + (imgBoxSize - drawW) / 2;
    const drawY = imgY + (imgBoxSize - drawH) / 2;
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } catch {
    ctx.fillStyle = '#FDE68A';
    ctx.font = 'bold 120px sans-serif';
    ctx.fillText('🕉️', W / 2, imgY + imgBoxSize / 2 + 40);
  }
  ctx.restore();

  // Double gold frame around Image
  ctx.strokeStyle = '#D97706';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(imgX, imgY, imgBoxSize, imgBoxSize, 38);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(imgX - 8, imgY - 8, imgBoxSize + 16, imgBoxSize + 16, 44);
  ctx.stroke();

  // Deity Name (larger & bolder for WhatsApp Status)
  ctx.fillStyle = '#7C2D12';
  ctx.font = 'bold 56px sans-serif';
  ctx.fillText(payload.deityName, W / 2, 708);

  // Ornate divider
  const divGrad = ctx.createLinearGradient(180, 0, W - 180, 0);
  divGrad.addColorStop(0, 'rgba(217, 119, 6, 0)');
  divGrad.addColorStop(0.5, 'rgba(217, 119, 6, 0.8)');
  divGrad.addColorStop(1, 'rgba(217, 119, 6, 0)');
  ctx.strokeStyle = divGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(180, 732);
  ctx.lineTo(W - 180, 732);
  ctx.stroke();

  // Mantra (bigger & crisper)
  ctx.fillStyle = '#9A3412';
  ctx.font = 'bold 36px serif';
  const mantraLines = wrapTextLines(ctx, `"${payload.mantraText}"`, W - 130).slice(0, 2);
  let yCursor = 782;
  for (const mLine of mantraLines) {
    ctx.fillText(mLine, W / 2, yCursor);
    yCursor += 46;
  }

  // Luminous Cream Card Panel for Dedication + Blessing + User Name
  const panelX = 64;
  const panelY = Math.max(yCursor + 12, 840);
  const panelW = W - 128;
  const panelH = 300;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.82)';
  ctx.beginPath();
  ctx.roundRect(panelX, panelY, panelW, panelH, 28);
  ctx.fill();
  ctx.strokeStyle = 'rgba(234, 88, 12, 0.28)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#291810';
  ctx.font = 'bold 36px sans-serif';
  const dedLines = wrapTextLines(ctx, payload.dedicationLine, panelW - 60).slice(0, 2);
  let textY = panelY + 66;
  for (const line of dedLines) {
    ctx.fillText(line, W / 2, textY);
    textY += 46;
  }

  ctx.fillStyle = '#B45309';
  ctx.font = 'bold 33px sans-serif';
  const blessLines = wrapTextLines(ctx, payload.blessingLine, panelW - 60).slice(0, 2);
  textY += 14;
  for (const line of blessLines) {
    ctx.fillText(line, W / 2, textY);
    textY += 44;
  }

  // User Name
  ctx.fillStyle = '#7C2D12';
  ctx.font = 'bold 40px sans-serif';
  ctx.fillText(`— ${payload.userName} 🙏`, W / 2, panelY + panelH - 34);

  // Clean App Brand & Play Store Link Footer Badge
  const appUrl = (payload.appUrl || PLAY_STORE_APP_URL).replace(/^https?:\/\//, '');
  const badgeW = W - 152;
  const badgeH = 92;
  const badgeX = 76;
  const badgeY = H - 156;
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 24);
  ctx.fill();
  ctx.strokeStyle = 'rgba(234, 88, 12, 0.42)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.fillStyle = '#C2410C';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`📲 ${payload.appBrandLine} • Google Play Store`, W / 2, badgeY + 38);

  ctx.fillStyle = '#5C4030';
  ctx.font = '600 19px sans-serif';
  ctx.fillText(appUrl, W / 2, badgeY + 70);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = String(reader.result || '');
      const commaIdx = result.indexOf(',');
      resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result);
    };
    reader.onerror = () => reject(reader.error || new Error('Failed to read image blob'));
    reader.readAsDataURL(blob);
  });
}

export async function shareDivineStatusCard(
  payload: StatusCardSharePayload
): Promise<'shared_with_image' | 'downloaded_and_whatsapp'> {
  const blob = await generateStatusCardPngBlob(payload);

  // 1. NATIVE ANDROID / iOS: Write PNG to Cache & share via native FileProvider (ALWAYS attaches image!)
  if (blob && Capacitor.isNativePlatform()) {
    try {
      const base64Data = await blobToBase64(blob);
      const fileName = `aastha-daily-status-${Date.now()}.png`;
      const saved = await Filesystem.writeFile({
        path: fileName,
        data: base64Data,
        directory: Directory.Cache
      });
      await Share.share({
        title: payload.deityName,
        text: payload.shareText,
        files: [saved.uri],
        dialogTitle: payload.deityName
      });
      return 'shared_with_image';
    } catch (err: any) {
      const msg = String(err?.message || '').toLowerCase();
      if (msg.includes('cancel') || msg.includes('abort')) {
        return 'shared_with_image';
      }
      // Fall through to web share / download fallback only if native share truly fails
    }
  }

  // 2. WEB / PWA: Share PNG file via Web Share API Level 2
  if (blob && typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
    try {
      const file = new File([blob], 'aastha-daily-status.png', { type: 'image/png' });
      const navAny = navigator as any;
      if (!navAny.canShare || navAny.canShare({ files: [file] })) {
        await navigator.share({
          files: [file],
          title: payload.deityName,
          text: payload.shareText
        });
        return 'shared_with_image';
      }
    } catch (err: any) {
      // If user explicitly cancelled the share sheet, do not force download/WhatsApp redirect
      if (err?.name === 'AbortError' || String(err?.message || '').toLowerCase().includes('abort')) {
        return 'shared_with_image';
      }
      // File share unsupported — fall through cleanly to download + WhatsApp caption
    }
  }

  // Fallback: Download complete PNG image + open WhatsApp with full text
  if (blob) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'aastha-daily-status.png';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 3000);
  }

  window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(payload.shareText)}`, '_blank');
  return 'downloaded_and_whatsapp';
}
