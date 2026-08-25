import React from 'react';
import { CMSBranding } from '../../types.ts';

interface PlayBeatBrandLogoProps {
  branding?: CMSBranding;
  customHeight?: number;
  showDomain?: boolean;
  className?: string;
  variant?: 'full' | 'icon-only' | 'text-only';
  lightBg?: boolean;
  onClick?: () => void;
}

export const PlayBeatBrandLogo: React.FC<PlayBeatBrandLogoProps> = ({
  branding,
  customHeight,
  showDomain = true,
  className = '',
  variant = 'full',
  lightBg = false,
  onClick,
}) => {
  const height = customHeight || branding?.logoHeight || 38;
  const storeDomain = branding?.storeDomain || 'https://playbeat.digital';
  const storeName = branding?.storeName || 'PLAYBEAT';
  const logoUrl = branding?.logoUrl;
  const logoType = branding?.logoType || 'preset_chrome';

  // If a custom image URL/data URL is provided
  if (logoUrl && (logoType === 'custom_url' || logoType === 'upload' || !logoType.startsWith('preset_'))) {
    return (
      <div
        className={`flex items-center gap-2 cursor-pointer select-none ${className}`}
        onClick={onClick}
      >
        <img
          src={logoUrl}
          alt={storeName}
          style={{ height: `${height}px`, width: 'auto' }}
          className="object-contain max-w-full drop-shadow-md"
          referrerPolicy="no-referrer"
          onError={(e) => {
            // fallback if image fails
            (e.target as HTMLImageElement).style.display = 'none';
          }}
        />
        {showDomain && storeDomain && (
          <span className={`text-[10px] font-mono tracking-wider transition-colors ${
            lightBg ? 'text-slate-600 hover:text-blue-600' : 'text-cyan-400/80 hover:text-cyan-300'
          }`}>
            {storeDomain.replace(/^https?:\/\//, '')}
          </span>
        )}
      </div>
    );
  }

  // Preset 2: Clean Minimalist Vector
  if (logoType === 'preset_minimal') {
    return (
      <div
        className={`flex items-center gap-2.5 cursor-pointer select-none ${className}`}
        onClick={onClick}
      >
        <div
          style={{ height: `${Math.min(height, 42)}px`, width: `${Math.min(height, 42)}px` }}
          className="rounded-xl bg-gradient-to-tr from-blue-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-blue-500/25 shrink-0"
        >
          <svg viewBox="0 0 24 24" className="w-5 h-5 text-white fill-current">
            <polygon points="5,3 19,12 5,21" />
          </svg>
        </div>
        {variant !== 'icon-only' && (
          <div className="flex flex-col">
            <span className={`font-black tracking-tight leading-none ${
              lightBg ? 'text-slate-900' : 'text-white'
            }`} style={{ fontSize: `${Math.max(16, height * 0.45)}px` }}>
              {storeName}
            </span>
            {showDomain && (
              <span className={`text-[10px] font-mono font-medium tracking-wide mt-0.5 ${
                lightBg ? 'text-blue-600' : 'text-cyan-400'
              }`}>
                {storeDomain.replace(/^https?:\/\//, '')}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // Preset 3: Cyber Neon Purple & Cyan
  if (logoType === 'preset_cyber') {
    return (
      <div
        className={`flex items-center gap-2 cursor-pointer select-none ${className}`}
        onClick={onClick}
      >
        <div
          style={{ height: `${Math.min(height, 40)}px`, width: `${Math.min(height, 40)}px` }}
          className="rounded-lg bg-gradient-to-br from-fuchsia-600 via-purple-600 to-cyan-500 flex items-center justify-center shadow-lg shadow-fuchsia-500/30 shrink-0 border border-fuchsia-400/40"
        >
          <span className="font-black text-white text-sm tracking-tighter">PB</span>
        </div>
        {variant !== 'icon-only' && (
          <div className="flex flex-col">
            <span className="font-extrabold tracking-wider bg-gradient-to-r from-fuchsia-400 via-purple-300 to-cyan-400 bg-clip-text text-transparent leading-none"
              style={{ fontSize: `${Math.max(16, height * 0.45)}px` }}>
              {storeName}
            </span>
            {showDomain && (
              <span className="text-[10px] font-mono font-semibold text-cyan-400 mt-0.5">
                {storeDomain.replace(/^https?:\/\//, '')}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // Preset 4: VIP 24K Gold
  if (logoType === 'preset_gold') {
    return (
      <div
        className={`flex items-center gap-2 cursor-pointer select-none ${className}`}
        onClick={onClick}
      >
        <div
          style={{ height: `${Math.min(height, 40)}px`, width: `${Math.min(height, 40)}px` }}
          className="rounded-lg bg-gradient-to-br from-amber-400 via-yellow-500 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/30 shrink-0 border border-amber-300"
        >
          <span className="font-black text-slate-950 text-sm tracking-tighter">PB</span>
        </div>
        {variant !== 'icon-only' && (
          <div className="flex flex-col">
            <span className="font-black tracking-wider bg-gradient-to-r from-amber-200 via-yellow-400 to-amber-500 bg-clip-text text-transparent leading-none"
              style={{ fontSize: `${Math.max(16, height * 0.45)}px` }}>
              {storeName}
            </span>
            {showDomain && (
              <span className="text-[10px] font-mono font-semibold text-amber-400 mt-0.5">
                {storeDomain.replace(/^https?:\/\//, '')}
              </span>
            )}
          </div>
        )}
      </div>
    );
  }

  // DEFAULT / PRESET 1: Official PlayBeat 3D Electric Chrome Emblem (Exact match to official brand insignia)
  // Scalable SVG rendering with metallic chrome gradients, electric blue neon strokes, and the bottom domain banner with crown!
  const svgScale = height / 48;

  if (variant === 'icon-only') {
    return (
      <div
        className={`relative flex items-center justify-center cursor-pointer select-none shrink-0 ${className}`}
        style={{ height: `${height}px`, width: `${height}px` }}
        onClick={onClick}
      >
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_0_12px_rgba(0,149,255,0.6)]">
          <defs>
            <linearGradient id="pbIconGrad1" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#00E5FF" />
              <stop offset="50%" stopColor="#0066FF" />
              <stop offset="100%" stopColor="#002288" />
            </linearGradient>
            <linearGradient id="pbChromeMetal" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="30%" stopColor="#D8E8F8" />
              <stop offset="50%" stopColor="#7B9BB8" />
              <stop offset="70%" stopColor="#EBF5FF" />
              <stop offset="100%" stopColor="#3A506B" />
            </linearGradient>
          </defs>
          {/* Outer glow ring */}
          <circle cx="50" cy="50" r="44" fill="#080E1E" stroke="url(#pbIconGrad1)" strokeWidth="4" />
          {/* Metallic Play triangle */}
          <polygon points="36,26 74,50 36,74" fill="url(#pbChromeMetal)" stroke="#00D2FF" strokeWidth="2.5" />
          <polygon points="40,34 66,50 40,66" fill="#0066FF" opacity="0.4" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className={`relative inline-flex flex-col items-center justify-center cursor-pointer select-none group ${className}`}
      onClick={onClick}
      style={{ height: `${height + (showDomain ? 12 : 0)}px` }}
    >
      <svg
        viewBox="0 0 380 92"
        style={{ height: `${height}px`, width: 'auto' }}
        className="overflow-visible drop-shadow-[0_0_15px_rgba(0,170,255,0.45)] transition-transform group-hover:scale-[1.02] duration-200"
      >
        <defs>
          {/* Blue Neon Electric Glow Gradient */}
          <linearGradient id="pbNeonBlue" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#00C2FF" />
            <stop offset="50%" stopColor="#0066FF" />
            <stop offset="100%" stopColor="#38BDF8" />
          </linearGradient>

          {/* Chrome Metallic Specular Gradient */}
          <linearGradient id="pbChromeBody" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#FFFFFF" />
            <stop offset="25%" stopColor="#E2E8F0" />
            <stop offset="48%" stopColor="#64748B" />
            <stop offset="52%" stopColor="#1E293B" />
            <stop offset="75%" stopColor="#CBD5E1" />
            <stop offset="100%" stopColor="#94A3B8" />
          </linearGradient>

          {/* Electric Blue 3D Swirl Gradient */}
          <linearGradient id="pbSwirlGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#38BDF8" />
            <stop offset="35%" stopColor="#0284C7" />
            <stop offset="70%" stopColor="#0369A1" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          {/* Banner Gradient */}
          <linearGradient id="pbBannerBg" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#0284C7" />
            <stop offset="15%" stopColor="#031738" />
            <stop offset="50%" stopColor="#07132B" />
            <stop offset="85%" stopColor="#031738" />
            <stop offset="100%" stopColor="#0284C7" />
          </linearGradient>

          <filter id="pbGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Dynamic Curved Swirl Orbit */}
        <path
          d="M 20,42 C 60,-12 320,-8 360,38 C 375,54 340,68 280,68 C 190,68 110,65 50,54 C 25,48 10,44 20,42 Z"
          fill="none"
          stroke="url(#pbChromeBody)"
          strokeWidth="4.5"
          opacity="0.85"
        />
        <path
          d="M 22,42 C 62,-10 318,-6 358,38"
          fill="none"
          stroke="#00E5FF"
          strokeWidth="2"
          filter="url(#pbGlow)"
        />

        {/* Main "P" with Play Emblem */}
        <g transform="translate(10, 8)">
          {/* Blue 3D Border Layer */}
          <path
            d="M 12,6 L 46,6 C 58,6 66,14 66,26 C 66,38 58,46 46,46 L 28,46 L 28,62 L 12,62 Z"
            fill="#0369A1"
            stroke="#00C2FF"
            strokeWidth="3.5"
          />
          {/* Play Triangle Inside P */}
          <polygon points="26,18 42,26 26,34" fill="#00E5FF" filter="url(#pbGlow)" />
          {/* Metallic Chrome Inset */}
          <path
            d="M 16,10 L 44,10 C 53,10 60,16 60,26 C 60,35 53,42 44,42 L 24,42 L 24,58 L 16,58 Z"
            fill="url(#pbChromeBody)"
          />
        </g>

        {/* Wordmark "PLAYBEAT" */}
        <g transform="translate(78, 48)">
          <text
            x="0"
            y="0"
            fontFamily="Space Grotesk, sans-serif, system-ui"
            fontSize="44"
            fontWeight="900"
            letterSpacing="-0.02em"
            fontStyle="italic"
            stroke="#0284C7"
            strokeWidth="6"
            strokeLinejoin="miter"
            fill="#0284C7"
          >
            PLAYBEAT
          </text>
          <text
            x="0"
            y="0"
            fontFamily="Space Grotesk, sans-serif, system-ui"
            fontSize="44"
            fontWeight="900"
            letterSpacing="-0.02em"
            fontStyle="italic"
            stroke="#00E5FF"
            strokeWidth="2.5"
            strokeLinejoin="miter"
            fill="url(#pbChromeBody)"
            filter="drop-shadow(0 2px 4px rgba(0,0,0,0.8))"
          >
            PLAYBEAT
          </text>
        </g>

        {/* Bottom Sci-Fi Domain Banner Box */}
        {showDomain && (
          <g transform="translate(42, 62)">
            {/* Outer Hexagonal Glowing Border */}
            <polygon
              points="10,0 280,0 290,10 280,20 10,20 0,10"
              fill="url(#pbBannerBg)"
              stroke="#00C2FF"
              strokeWidth="2"
            />
            {/* Tech Wing Chevron Left */}
            <polyline points="4,10 8,6 12,6" fill="none" stroke="#00E5FF" strokeWidth="2" />
            {/* Tech Wing Chevron Right */}
            <polyline points="286,10 282,6 278,6" fill="none" stroke="#00E5FF" strokeWidth="2" />

            {/* Official Domain URL Text */}
            <text
              x="145"
              y="14"
              textAnchor="middle"
              fontFamily="Courier New, monospace, sans-serif"
              fontSize="12"
              fontWeight="800"
              fontStyle="italic"
              fill="#FFFFFF"
              letterSpacing="0.04em"
              filter="drop-shadow(0 0 6px #00E5FF)"
            >
              {storeDomain}
            </text>

            {/* Small Crown Accent */}
            <g transform="translate(141, 19) scale(0.6)">
              <path
                d="M 2,8 L 4,2 L 7,5 L 10,2 L 12,8 Z"
                fill="#00E5FF"
                stroke="#FFFFFF"
                strokeWidth="0.8"
                filter="url(#pbGlow)"
              />
            </g>
          </g>
        )}
      </svg>
    </div>
  );
};
