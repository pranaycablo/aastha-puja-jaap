/**
 * VEDIC ANKA GYAN DIRECT PDF EXPORT UTILITY
 * 100% Offline - Direct PDF Download (Zero window.print)
 */

import { generateAndDownloadVedicReport } from './vedicReportPdfEngine';

export function openPrintableAnkaReport(config: any) {
  // Direct PDF download only, no browser print window
  if (typeof generateAndDownloadVedicReport === 'function') {
    generateAndDownloadVedicReport(config);
  }
}
