import React from 'react';

interface Props {
  size?: number;
  speaking?: boolean;
  listening?: boolean;
  level?: number; // 0..1 live voice amplitude from Web Audio AnalyserNode
  className?: string;
}

/**
 * Animated Aadvik AI Mascot Avatar.
 * Displays the official uploaded Aadvik AI robot portrait with a real-time
 * audio-synced glowing mouth overlay and subtle organic head motion while talking.
 */
export const AadvikAiAvatar: React.FC<Props> = ({
  size = 48,
  speaking = false,
  listening = false,
  level = 0,
  className = '',
}) => {
  const clamped = Math.max(0, Math.min(1, level));
  // Smooth open-mouth scaling driven by real voice energy
  const mouthOpenPx = speaking ? Math.max(2, Math.round(clamped * size * 0.14)) : 0;
  const mouthWidthPct = speaking ? 13 + Math.round(clamped * 7) : 14;
  const bobY = speaking ? -(clamped * 2.5) : 0;
  const scaleAmt = speaking ? 1 + clamped * 0.035 : 1;

  return (
    <div
      className={`relative rounded-full overflow-hidden shrink-0 select-none bg-white transition-transform duration-75 ${
        listening ? 'ring-2 ring-rose-500 ring-offset-2' : speaking ? 'ring-2 ring-[#FF6B00] ring-offset-1' : 'ring-1 ring-slate-200'
      } ${className}`}
      style={{
        width: size,
        height: size,
        transform: `translateY(${bobY}px) scale(${scaleAmt})`,
        boxShadow: speaking
          ? `0 0 ${10 + clamped * 16}px rgba(255, 107, 0, ${0.28 + clamped * 0.4})`
          : undefined,
      }}
    >
      <img
        src="/ai/aadvik-ai-avatar.jpg"
        alt="Aadvik AI"
        className="w-full h-full object-cover object-[50%_40%] scale-125 pointer-events-none"
      />

      {/* Audio-synced animated glowing mouth overlay positioned right over the visor smile */}
      {speaking && (
        <div
          aria-hidden="true"
          className="absolute left-1/2 -translate-x-1/2 pointer-events-none flex items-center justify-center"
          style={{
            top: '63.5%',
            width: `${mouthWidthPct}%`,
            height: `${Math.max(4, mouthOpenPx + 3)}px`,
          }}
        >
          {/* Dark inner mouth cavity when speaking aloud */}
          <div
            className="w-full h-full rounded-full transition-all duration-75"
            style={{
              backgroundColor: clamped > 0.15 ? '#0F172A' : '#1E293B',
              border: '1.5px solid #FFA040',
              boxShadow: `0 0 ${4 + clamped * 8}px rgba(255, 140, 40, 0.9)`,
            }}
          />
        </div>
      )}
    </div>
  );
};
