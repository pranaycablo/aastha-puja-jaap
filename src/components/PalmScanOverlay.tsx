import React, { useState } from 'react';

interface PalmOutlineGuideSvgProps {
  hand: 'left' | 'right';
  className?: string;
}

/**
 * Clean luminous palm silhouette outline guide so users align their palm
 * inside the frame just like a pro scanner (without blocking taps).
 */
export const PalmOutlineGuideSvg: React.FC<PalmOutlineGuideSvgProps> = ({
  hand,
  className = ''
}) => {
  return (
    <svg
      viewBox="0 0 220 290"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`pointer-events-none select-none ${className}`}
      style={hand === 'left' ? { transform: 'scaleX(-1)' } : undefined}
      aria-hidden="true"
    >
      <defs>
        <filter id={`palmGlow-${hand}`} x="-20%" y="-20%" width="140%" height="140%">
          <feGaussianBlur stdDeviation="2.5" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* Outer subtle hand silhouette */}
      <path
        d="M52 252
           C48 228, 36 196, 26 164
           C20 144, 14 128, 22 118
           C30 109, 44 118, 52 136
           L60 156
           C61 124, 59 76, 60 56
           C61 42, 71 38, 79 41
           C87 44, 89 58, 89 80
           L90 120
           C92 84, 95 44, 98 28
           C101 15, 113 13, 121 18
           C128 23, 128 42, 127 68
           L126 118
           C130 88, 136 52, 141 38
           C145 26, 157 25, 164 31
           C170 37, 167 56, 162 84
           L155 126
           C163 108, 174 82, 182 72
           C189 63, 200 66, 203 75
           C206 84, 198 106, 188 134
           C177 166, 172 204, 158 236
           C149 256, 132 272, 102 274
           C74 276, 56 268, 52 252 Z"
        stroke={hand === 'left' ? '#0284C7' : '#EA580C'}
        strokeWidth="3"
        strokeDasharray="6 4"
        strokeOpacity="0.85"
        fill={hand === 'left' ? 'rgba(14,165,233,0.06)' : 'rgba(249,115,22,0.06)'}
        filter={`url(#palmGlow-${hand})`}
      />

      {/* Subtle corner reticle ticks */}
      <path d="M12 26 V12 H26 M194 12 H208 V26 M12 264 V278 H26 M194 278 H208 V264" stroke="#F59E0B" strokeWidth="2.5" strokeLinecap="round" opacity="0.7" />
    </svg>
  );
};

interface PalmLinesOverlayPreviewProps {
  imageSrc: string;
  bwImageSrc?: string | null;
  hand: 'left' | 'right';
  isHi: boolean;
}

/**
 * Displays the user's captured palm photo with toggleable visual views:
 *  - color_lines: Color-coded traditional palm-line guide overlay
 *  - creases: High-contrast crease view for easy manual inspection
 *  - original: Clean original photo
 */
export const PalmLinesOverlayPreview: React.FC<PalmLinesOverlayPreviewProps> = ({
  imageSrc,
  bwImageSrc,
  hand,
  isHi
}) => {
  const [viewMode, setViewMode] = useState<'color_lines' | 'creases' | 'original'>('color_lines');
  const activeSrc = viewMode === 'creases' && bwImageSrc ? bwImageSrc : imageSrc;
  const isLeft = hand === 'left';

  return (
    <div className="bg-stone-950 rounded-2xl p-2.5 border border-amber-400/50 shadow-md space-y-2">
      {/* Mode toggle chips */}
      <div className="flex flex-wrap items-center justify-between gap-1.5">
        <span className="text-[10.5px] font-black text-amber-200 px-1">
          {isLeft
            ? (isHi ? 'बायाँ हाथ (प्रारब्ध)' : 'Left Palm (Inherent)')
            : (isHi ? 'दायाँ हाथ (कर्म)' : 'Right Palm (Karma)')}
        </span>
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setViewMode('color_lines')}
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
              viewMode === 'color_lines' ? 'bg-amber-400 text-stone-950' : 'bg-white/10 text-amber-100'
            }`}
          >
            {isHi ? 'रेखाएँ' : 'Lines'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('creases')}
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
              viewMode === 'creases' ? 'bg-amber-400 text-stone-950' : 'bg-white/10 text-amber-100'
            }`}
          >
            {isHi ? 'स्पष्ट दर्शन' : 'Enhanced'}
          </button>
          <button
            type="button"
            onClick={() => setViewMode('original')}
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold transition-all cursor-pointer ${
              viewMode === 'original' ? 'bg-amber-400 text-stone-950' : 'bg-white/10 text-amber-100'
            }`}
          >
            {isHi ? 'मूल फोटो' : 'Original'}
          </button>
        </div>
      </div>

      {/* Image + Glowing Overlay */}
      <div className="relative w-full max-w-[260px] mx-auto aspect-[3/4] rounded-xl overflow-hidden bg-stone-900 border border-white/15">
        <img
          src={activeSrc}
          alt={isLeft ? 'Left Palm' : 'Right Palm'}
          className={`w-full h-full object-cover object-center ${
            viewMode === 'creases' && !bwImageSrc ? 'grayscale contrast-150 brightness-105' : ''
          }`}
        />

        {viewMode === 'color_lines' && (
          <svg
            viewBox="0 0 220 290"
            className="absolute inset-0 w-full h-full pointer-events-none"
            style={isLeft ? { transform: 'scaleX(-1)' } : undefined}
            aria-hidden="true"
          >
            <defs>
              <filter id={`lineGlow-${hand}`} x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="2" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            {/* Subtle luminous palm boundary */}
            <path
              d="M52 252 C48 228, 36 196, 26 164 C20 144, 14 128, 22 118 C30 109, 44 118, 52 136 L60 156 C61 124, 59 76, 60 56 C61 42, 71 38, 79 41 C87 44, 89 58, 89 80 L90 120 C92 84, 95 44, 98 28 C101 15, 113 13, 121 18 C128 23, 128 42, 127 68 L126 118 C130 88, 136 52, 141 38 C145 26, 157 25, 164 31 C170 37, 167 56, 162 84 L155 126 C163 108, 174 82, 182 72 C189 63, 200 66, 203 75 C206 84, 198 106, 188 134 C177 166, 172 204, 158 236 C149 256, 132 272, 102 274 C74 276, 56 268, 52 252 Z"
              stroke="#67E8F9"
              strokeWidth="1.5"
              strokeOpacity="0.45"
              fill="none"
            />

            {/* Heart Line (हृदय रेखा) - Cyan/Blue */}
            <path
              d="M168 152 Q132 158 92 146"
              stroke="#0EA5E9"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              filter={`url(#lineGlow-${hand})`}
            />

            {/* Head Line (मस्तिष्क रेखा) - Rose/Pink */}
            <path
              d="M72 162 Q112 178 152 198"
              stroke="#EC4899"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              filter={`url(#lineGlow-${hand})`}
            />

            {/* Life Line (जीवन रेखा) - Emerald/Green */}
            <path
              d="M72 162 Q92 198 94 242"
              stroke="#10B981"
              strokeWidth="3.5"
              strokeLinecap="round"
              fill="none"
              filter={`url(#lineGlow-${hand})`}
            />

            {/* Fate Line (भाग्य रेखा) - Gold/Amber */}
            <path
              d="M122 246 Q120 198 118 154"
              stroke="#F59E0B"
              strokeWidth="2.8"
              strokeDasharray="4 2"
              strokeLinecap="round"
              fill="none"
              filter={`url(#lineGlow-${hand})`}
            />
          </svg>
        )}
      </div>

      {/* Clear Color Legend */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-[10px] font-bold text-stone-100 pt-0.5">
        <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1">
          <span className="w-2.5 h-2.5 rounded-full bg-sky-400 shrink-0" />
          <span>{isHi ? 'हृदय रेखा' : 'Heart Line'}</span>
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1">
          <span className="w-2.5 h-2.5 rounded-full bg-pink-400 shrink-0" />
          <span>{isHi ? 'मस्तिष्क रेखा' : 'Head Line'}</span>
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 shrink-0" />
          <span>{isHi ? 'जीवन रेखा' : 'Life Line'}</span>
        </div>
        <div className="flex items-center gap-1 bg-white/5 rounded-lg px-2 py-1">
          <span className="w-2.5 h-2.5 rounded-full bg-amber-400 shrink-0" />
          <span>{isHi ? 'भाग्य रेखा' : 'Fate Line'}</span>
        </div>
      </div>

      <p className="text-[10px] text-amber-100/80 text-center leading-snug">
        {isHi
          ? 'रेखाओं की यह मार्गदर्शक स्थिति पारंपरिक सामुद्रिक अध्ययन के लिए है; स्पष्ट फोटो से सर्वोत्तम मिलान होता है।'
          : 'Illustrative guide showing traditional major line zones for palm study; clear lighting improves viewing.'}
      </p>
    </div>
  );
};
