/**
 * Central PDF & HTML security utility.
 * Context-appropriate escaping and validation for HTML text, attributes,
 * image sources, URLs, and filenames — while preserving Hindi, Sanskrit & Unicode.
 */

export function escapePdfHtml(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function escapePdfAttr(value: unknown): string {
  return escapePdfHtml(value).replace(/`/g, '&#96;');
}

/**
 * Validates image src URLs for PDF rendering.
 * Allows:
 * - data:image/(png|jpeg|jpg|webp);base64,...
 * - https://...
 * - Single-slash app-relative paths (/images/...)
 * Blocks:
 * - protocol-relative URLs (//evil.com/...)
 * - javascript:, vbscript:, data:text/html, data:image/svg+xml, http://
 */
export function sanitizePdfImageSrc(src: unknown): string {
  if (typeof src !== 'string') return '';
  const trimmed = src.trim();
  if (!trimmed) return '';
  if (/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed)) {
    return trimmed;
  }
  if (/^https:\/\/[^\s"'<>\\]+$/i.test(trimmed)) {
    return escapePdfAttr(trimmed);
  }
  if (/^\/(?!\/)[^\s"'<>\\]*$/.test(trimmed)) {
    return escapePdfAttr(trimmed);
  }
  return '';
}

export function sanitizePdfUrl(url: unknown): string {
  if (typeof url !== 'string') return '';
  const trimmed = url.trim();
  if (/^https:\/\/[^\s"'<>\\]+$/i.test(trimmed)) {
    return escapePdfAttr(trimmed);
  }
  return '';
}

export function sanitizePdfFilename(rawName: unknown): string {
  const input = typeof rawName === 'string' ? rawName : '';
  const cleaned = input
    .replace(/[^\x20-\x7E]/g, '_')
    .replace(/[/\\:*?"<>|]/g, '_')
    .replace(/\.\.+/g, '_')
    .replace(/[^a-zA-Z0-9._-]/g, '_')
    .replace(/_+/g, '_')
    .replace(/^[_.-]+|[_.-]+$/g, '');
  const base = cleaned || 'Aastha_Report';
  return base.toLowerCase().endsWith('.pdf') ? base : `${base}.pdf`;
}
