import React, { useEffect, useState } from 'react';
import QRCode from 'qrcode';

interface LocalQrCodeProps {
  value: string;
  size?: number;
  className?: string;
  alt?: string;
}

/**
 * Generates a crisp UPI/payment QR code 100% locally in-browser using `qrcode`,
 * eliminating third-party QR API dependencies and payment metadata exposure.
 */
export const LocalQrCode: React.FC<LocalQrCodeProps> = ({
  value,
  size = 250,
  className = 'w-48 h-48 object-contain mx-auto rounded-xl',
  alt = 'UPI Payment QR Code'
}) => {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    if (!value) {
      setDataUrl(null);
      return;
    }

    QRCode.toDataURL(value, {
      width: size,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#1C1917',
        light: '#FFFFFF'
      }
    })
      .then((url) => {
        if (!cancelled) setDataUrl(url);
      })
      .catch(() => {
        if (!cancelled) setDataUrl(null);
      });

    return () => {
      cancelled = true;
    };
  }, [value, size]);

  if (!dataUrl) {
    return (
      <div
        className={`${className} bg-orange-50 animate-pulse flex items-center justify-center text-xs font-bold text-orange-700`}
        aria-label={alt}
      >
        QR...
      </div>
    );
  }

  return <img src={dataUrl} alt={alt} className={className} />;
};
