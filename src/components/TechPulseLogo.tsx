import React from 'react';

interface TechPulseLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showTagline?: boolean;
  isDark?: boolean;
  className?: string;
}

export const TechPulseLogo: React.FC<TechPulseLogoProps> = ({
  size = 'md',
  showTagline = false,
  isDark = false,
  className = '',
}) => {
  // Dimensions per size
  const iconDimensions = {
    sm: 'w-7 h-7 min-w-[28px]',
    md: 'w-8 h-8 sm:w-9 sm:h-9 min-w-[32px] sm:min-w-[36px]',
    lg: 'w-10 h-10 min-w-[40px]',
    xl: 'w-12 h-12 min-w-[48px]',
  }[size];

  const titleSizes = {
    sm: 'text-base font-black',
    md: 'text-lg sm:text-xl font-black',
    lg: 'text-2xl font-black',
    xl: 'text-3xl font-black',
  }[size];

  return (
    <div className={`flex items-center space-x-2.5 select-none group cursor-pointer ${className}`}>
      {/* High-Tech TP Emblem with Unmistakable Monogram & Pulse Wave */}
      <div
        className={`relative ${iconDimensions} rounded-xl bg-gradient-to-br from-[#0B1120] via-[#111C35] to-[#0A0F1D] p-[1.5px] shadow-sm shadow-blue-600/15 group-hover:shadow-md group-hover:shadow-blue-500/30 transition-all duration-300 transform group-hover:scale-105`}
      >
        {/* Subtle Outer Neon Border Glow */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-[#2F54D6] via-[#00D2FF] to-[#3B82F6] rounded-xl opacity-40 group-hover:opacity-85 blur-[2.5px] transition duration-300 -z-10" />

        {/* Inner Emblem Canvas */}
        <div className="w-full h-full bg-[#0B1222] rounded-[10px] flex items-center justify-center relative overflow-hidden border border-blue-400/25">
          
          {/* Subtle Grid texture */}
          <div className="absolute inset-0 bg-[radial-gradient(#2F54D6_1px,transparent_1px)] [background-size:5px_5px] opacity-25 pointer-events-none" />

          {/* Unmistakable "TP" Monogram + Tech Pulse SVG */}
          <svg
            viewBox="0 0 44 44"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-[85%] h-[85%] drop-shadow-[0_0_8px_rgba(0,210,255,0.4)]"
          >
            <defs>
              <linearGradient id="tGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="60%" stopColor="#60A5FA" />
                <stop offset="100%" stopColor="#2F54D6" />
              </linearGradient>

              <linearGradient id="pGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#00F0FF" />
                <stop offset="60%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#2563EB" />
              </linearGradient>

              <linearGradient id="pulseNeon" x1="0%" y1="50%" x2="100%" y2="50%">
                <stop offset="0%" stopColor="#00F0FF" stopOpacity="0.3" />
                <stop offset="35%" stopColor="#00F0FF" stopOpacity="1" />
                <stop offset="70%" stopColor="#3DD598" stopOpacity="1" />
                <stop offset="100%" stopColor="#3DD598" stopOpacity="0.4" />
              </linearGradient>
            </defs>

            {/* LETTER 'T' - Bold, Clear, Geometric Cut */}
            {/* T Top Bar */}
            <path
              d="M4 10C4 8.89543 4.89543 8 6 8H23C24.1046 8 25 8.89543 25 10V13C25 14.1046 24.1046 15 23 15H17.5V34C17.5 35.1046 16.6046 36 15.5 36H11.5C10.3954 36 9.5 35.1046 9.5 34V15H6C4.89543 15 4 14.1046 4 13V10Z"
              fill="url(#tGrad)"
            />

            {/* LETTER 'P' - Bold, Clear, Modern Interlocking */}
            {/* P Stem and Rounded Loop */}
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M23 8C21.8954 8 21 8.89543 21 10V34C21 35.1046 21.8954 36 23 36H27C28.1046 36 29 35.1046 29 34V25H33.5C37.6421 25 41 21.6421 41 17.5V15.5C41 11.3579 37.6421 8 33.5 8H23ZM29 14.5V18.5H33.5C34.3284 18.5 35 17.8284 35 17V16C35 15.1716 34.3284 14.5 33.5 14.5H29Z"
              fill="url(#pGrad)"
            />

            {/* CATHY TECH PULSE WAVE - Striking Electro Heartbeat through the TP Monogram */}
            <path
              d="M2 24.5H9L12.5 17.5L16.5 31.5L21 19.5L25 28.5L29 24.5H42"
              stroke="url(#pulseNeon)"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Glowing Pulse Nodes for Tech Vibe */}
            <circle cx="16.5" cy="31.5" r="1.8" fill="#00F0FF" className="animate-ping opacity-60" />
            <circle cx="16.5" cy="31.5" r="1.6" fill="#00F0FF" />
            <circle cx="25" cy="28.5" r="1.4" fill="#3DD598" />
          </svg>
        </div>
      </div>

      {/* Typography with High Legibility and Premium Contrast */}
      <div className="flex flex-col justify-center leading-none">
        <div className="flex items-center tracking-tight">
          <span
            className={`${titleSizes} tracking-tight font-black ${
              isDark ? 'text-white' : 'text-[#1B1E23]'
            }`}
          >
            TECH
          </span>
          <span
            className={`${titleSizes} font-black tracking-tight bg-gradient-to-r from-[#2F54D6] via-[#2563EB] to-[#00C2FF] bg-clip-text text-transparent`}
          >
            PULSE
          </span>
          
          {/* Live Tech Signal Indicator */}
          <span className="relative flex h-2 w-2 ml-1 mb-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#00F0FF] opacity-80" />
            <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2F54D6]" />
          </span>
        </div>

        {showTagline && (
          <div className="flex items-center space-x-1.5 mt-0.5">
            <span className="text-[11px] font-black tracking-wider uppercase text-[#5B6270]">
              GENUINE TECH
            </span>
            <span className="w-1.5 h-1.5 rounded-full bg-[#3DD598]" />
            <span className="text-[11px] font-bold text-[#1F7A5C] tracking-wide">
              ELECTRONICS STORE
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
