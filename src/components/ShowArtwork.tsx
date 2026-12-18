import React, { useState } from 'react';
import { GENERATED_ART_URLS } from '../data/shows';
import type { ArtKey, ShowDef } from '../types';

interface ShowArtworkProps {
  show: Pick<ShowDef, 'title' | 'artKey' | 'artOverlay' | 'artCropClass'>;
  className?: string;
}

const OVERLAY_STYLES: Record<NonNullable<ShowDef['artOverlay']>, string> = {
  indigo: 'bg-indigo-950/48 mix-blend-multiply',
  sepia: 'bg-amber-950/45 sepia-[0.55]',
  'rose-amber': 'bg-gradient-to-tr from-rose-900/50 via-amber-700/25 to-rose-500/25',
  gold: 'bg-gradient-to-br from-amber-700/35 via-yellow-900/20 to-amber-950/55',
  'coral-rose': 'bg-gradient-to-tr from-rose-700/45 via-orange-500/20 to-pink-500/30',
};

function VectorArt({ artKey }: { artKey: ArtKey }) {
  switch (artKey) {
    case 'gothic_chateau':
      return (
        <svg viewBox="0 0 800 600" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="gc-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#07130F" />
              <stop offset="55%" stopColor="#0D261D" />
              <stop offset="100%" stopColor="#060B09" />
            </linearGradient>
            <radialGradient id="gc-glow" cx="50%" cy="48%" r="48%">
              <stop offset="0%" stopColor="#34D399" stopOpacity="0.45" />
              <stop offset="45%" stopColor="#059669" stopOpacity="0.18" />
              <stop offset="100%" stopColor="#060B09" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="gc-candle" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.95" />
              <stop offset="35%" stopColor="#34D399" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#064E3B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="600" fill="url(#gc-bg)" />
          <rect width="800" height="600" fill="url(#gc-glow)" />
          {/* Tall gothic arches */}
          {[120, 310, 500, 680].map((cx) => (
            <g key={cx} opacity="0.5">
              <path d={`M${cx - 65} 480 L${cx - 65} 210 Q${cx - 65} 95 ${cx} 65 Q${cx + 65} 95 ${cx + 65} 210 L${cx + 65} 480 Z`} fill="#071A14" stroke="#1F4D3D" strokeWidth="3" />
              <path d={`M${cx - 42} 450 L${cx - 42} 225 Q${cx - 42} 130 ${cx} 105 Q${cx + 42} 130 ${cx + 42} 225 L${cx + 42} 450 Z`} fill="#0F2E24" opacity="0.65" />
            </g>
          ))}
          {/* Stone pillars */}
          {[45, 215, 405, 595, 755].map((x) => (
            <rect key={x} x={x - 16} y="0" width="32" height="500" fill="#0A1411" stroke="#1A3A2E" strokeWidth="1.5" />
          ))}
          {/* Long banquet round-table silhouette */}
          <ellipse cx="400" cy="485" rx="340" ry="62" fill="#09110E" stroke="#1E4B3B" strokeWidth="2.5" />
          <ellipse cx="400" cy="472" rx="310" ry="44" fill="#10211B" />
          {/* Hanging emerald chandelier */}
          <line x1="400" y1="0" x2="400" y2="120" stroke="#2D5F4E" strokeWidth="4" />
          <path d="M270 165 Q400 205 530 165" fill="none" stroke="#3D7A64" strokeWidth="4" />
          {[285, 340, 400, 460, 515].map((cx) => (
            <g key={cx}>
              <circle cx={cx} cy="152" r="24" fill="url(#gc-candle)" />
              <rect x={cx - 3} y="150" width="6" height="16" fill="#D1FAE5" />
              <ellipse cx={cx} cy="146" rx="4" ry="8" fill="#FEF3C7" />
            </g>
          ))}
          {/* Table candles */}
          {[180, 270, 355, 445, 530, 620].map((cx, i) => {
            const cy = 448 + (i === 0 || i === 5 ? 16 : i === 2 || i === 3 ? -6 : 4);
            return (
              <g key={cx}>
                <circle cx={cx} cy={cy - 18} r="44" fill="url(#gc-candle)" opacity="0.85" />
                <rect x={cx - 4} y={cy - 14} width="8" height="22" rx="2" fill="#D1FAE5" />
                <ellipse cx={cx} cy={cy - 19} rx="4" ry="9" fill="#FEF08A" />
              </g>
            );
          })}
          {/* Subtle floor vignette */}
          <rect y="500" width="800" height="100" fill="#050807" opacity="0.7" />
        </svg>
      );

    case 'chef_kitchen':
      return (
        <svg viewBox="0 0 800 600" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="ck-bg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#14181F" />
              <stop offset="50%" stopColor="#262D38" />
              <stop offset="100%" stopColor="#12151B" />
            </linearGradient>
            <linearGradient id="ck-steel" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="35%" stopColor="#475569" />
              <stop offset="100%" stopColor="#1E293B" />
            </linearGradient>
            <linearGradient id="ck-copper" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#7C2D12" />
              <stop offset="38%" stopColor="#F97316" />
              <stop offset="65%" stopColor="#FDBA74" />
              <stop offset="100%" stopColor="#7C2D12" />
            </linearGradient>
            <radialGradient id="ck-spot" cx="50%" cy="18%" r="55%">
              <stop offset="0%" stopColor="#FFF7ED" stopOpacity="0.32" />
              <stop offset="100%" stopColor="#12151B" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="600" fill="url(#ck-bg)" />
          <rect width="800" height="600" fill="url(#ck-spot)" />
          {/* Tiled wall grid */}
          <g stroke="#334155" strokeWidth="1" opacity="0.45">
            {[100, 160, 220, 280, 340].map((y) => (
              <line key={y} x1="0" y1={y} x2="800" y2={y} />
            ))}
            {[100, 200, 300, 400, 500, 600, 700].map((x) => (
              <line key={x} x1={x} y1="60" x2={x} y2="380" />
            ))}
          </g>
          {/* Overhead pot rack */}
          <rect x="110" y="96" width="580" height="12" rx="4" fill="#64748B" />
          <line x1="160" y1="0" x2="160" y2="96" stroke="#475569" strokeWidth="5" />
          <line x1="640" y1="0" x2="640" y2="96" stroke="#475569" strokeWidth="5" />
          {/* Hanging copper pans */}
          {[200, 305, 415, 520, 605].map((x, idx) => {
            const r = idx % 2 === 0 ? 34 : 26;
            const stem = idx % 2 === 0 ? 85 : 68;
            return (
              <g key={x}>
                <rect x={x - 3} y="106" width="6" height={stem} rx="2" fill="#334155" />
                <circle cx={x} cy={106 + stem + r - 6} r={r} fill="url(#ck-copper)" />
                <circle cx={x} cy={106 + stem + r - 6} r={r - 7} fill="#9A3412" opacity="0.35" />
                <ellipse cx={x - r * 0.28} cy={106 + stem + r * 0.6} rx={r * 0.2} ry={r * 0.35} fill="#FFEDD5" opacity="0.35" />
              </g>
            );
          })}
          {/* Warm pendant lamps */}
          {[260, 540].map((x) => (
            <g key={x}>
              <line x1={x} y1="0" x2={x} y2="54" stroke="#1E293B" strokeWidth="3" />
              <path d={`M${x - 40} 86 Q${x} 38 ${x + 40} 86 Z`} fill="#1E293B" />
              <ellipse cx={x} cy="86" rx="36" ry="7" fill="#FED7AA" />
            </g>
          ))}
          {/* Stainless steel central island */}
          <rect x="60" y="388" width="680" height="24" rx="3" fill="#CBD5E1" />
          <rect x="60" y="412" width="680" height="188" fill="url(#ck-steel)" />
          <line x1="286" y1="412" x2="286" y2="600" stroke="#1E293B" strokeWidth="3" />
          <line x1="514" y1="412" x2="514" y2="600" stroke="#1E293B" strokeWidth="3" />
          {/* Countertop copper pot + plating cloche */}
          <rect x="190" y="334" width="110" height="54" rx="6" fill="url(#ck-copper)" />
          <ellipse cx="245" cy="334" rx="55" ry="9" fill="#FDBA74" />
          <path d="M480 388 A68 58 0 0 1 616 388 Z" fill="#E2E8F0" />
          <path d="M494 388 A54 45 0 0 1 602 388 Z" fill="#94A3B8" opacity="0.45" />
          <circle cx="548" cy="324" r="9" fill="#F8FAFC" />
          {/* Subtle flame glow */}
          <rect x="335" y="383" width="108" height="5" fill="#38BDF8" opacity="0.7" />
        </svg>
      );

    case 'glass_villa':
      return (
        <svg viewBox="0 0 800 600" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="gv-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#09071A" />
              <stop offset="60%" stopColor="#1E143E" />
              <stop offset="100%" stopColor="#0B1B2B" />
            </linearGradient>
            <linearGradient id="gv-cyan" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#06B6D4" />
              <stop offset="100%" stopColor="#3B82F6" />
            </linearGradient>
            <linearGradient id="gv-violet" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#A855F7" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#06B6D4" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="gv-pool" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0891B2" />
              <stop offset="50%" stopColor="#155E75" />
              <stop offset="100%" stopColor="#082F49" />
            </linearGradient>
          </defs>
          <rect width="800" height="600" fill="url(#gv-sky)" />
          {/* Ambient neon haze */}
          <circle cx="240" cy="240" r="220" fill="#7C3AED" opacity="0.22" />
          <circle cx="590" cy="270" r="210" fill="#06B6D4" opacity="0.22" />
          {/* Villa architecture */}
          <rect x="90" y="135" width="620" height="16" fill="#0F172A" />
          <rect x="115" y="151" width="570" height="135" fill="url(#gv-violet)" stroke="#67E8F9" strokeWidth="2" strokeOpacity="0.45" />
          {/* Upper floor mullions */}
          {[220, 330, 440, 550].map((x) => (
            <line key={x} x1={x} y1="151" x2={x} y2="286" stroke="#0F172A" strokeWidth="6" />
          ))}
          {/* Mid slab with neon edge */}
          <rect x="60" y="286" width="680" height="22" fill="#0B1120" />
          <rect x="60" y="305" width="680" height="4" fill="url(#gv-cyan)" />
          {/* Lower glass facade */}
          <rect x="135" y="309" width="530" height="132" fill="#0F172A" opacity="0.88" />
          <rect x="160" y="318" width="180" height="118" fill="#6D28D9" opacity="0.42" />
          <rect x="360" y="318" width="150" height="118" fill="#0891B2" opacity="0.45" />
          <rect x="530" y="318" width="110" height="118" fill="#A855F7" opacity="0.32" />
          {/* Iconic keyhole / eye silhouette motif (minimal abstract) */}
          <circle cx="435" cy="368" r="28" fill="none" stroke="#67E8F9" strokeWidth="2.5" opacity="0.7" />
          <circle cx="435" cy="368" r="8" fill="#F0ABFC" opacity="0.85" />
          {/* Terrace & illuminated pool */}
          <polygon points="0,441 800,441 800,600 0,600" fill="#0F172A" />
          <polygon points="105,465 695,465 760,575 40,575" fill="url(#gv-pool)" stroke="#22D3EE" strokeWidth="2.5" opacity="0.92" />
          {/* Pool reflections */}
          <rect x="190" y="485" width="140" height="6" rx="3" fill="#C084FC" opacity="0.45" />
          <rect x="390" y="510" width="190" height="5" rx="2.5" fill="#67E8F9" opacity="0.55" />
          <rect x="260" y="538" width="210" height="5" rx="2.5" fill="#22D3EE" opacity="0.38" />
        </svg>
      );

    case 'wedding_terrace':
      return (
        <svg viewBox="0 0 800 600" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="wt-sky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#3B1D4A" />
              <stop offset="42%" stopColor="#C2594A" />
              <stop offset="72%" stopColor="#F5A65B" />
              <stop offset="100%" stopColor="#FCE1A8" />
            </linearGradient>
            <linearGradient id="wt-sea" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8C4E62" />
              <stop offset="50%" stopColor="#3F4F6B" />
              <stop offset="100%" stopColor="#1F334A" />
            </linearGradient>
            <linearGradient id="wt-terrace" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#E6D8C5" />
              <stop offset="100%" stopColor="#B8A28A" />
            </linearGradient>
          </defs>
          <rect width="800" height="360" fill="url(#wt-sky)" />
          {/* Warm sunset sun */}
          <circle cx="400" cy="278" r="76" fill="#FFF3D1" opacity="0.88" />
          <circle cx="400" cy="278" r="126" fill="#FBBF24" opacity="0.22" />
          {/* Mediterranean sea horizon */}
          <rect y="310" width="800" height="145" fill="url(#wt-sea)" />
          {/* Sun shimmer on water */}
          {[328, 344, 362, 382, 405].map((y, i) => (
            <rect key={y} x={400 - (70 - i * 8)} y={y} width={(70 - i * 8) * 2} height="4" rx="2" fill="#FDE68A" opacity={0.55 - i * 0.08} />
          ))}
          {/* Stone terrace & balustrade */}
          <rect y="432" width="800" height="168" fill="url(#wt-terrace)" />
          <rect y="422" width="800" height="12" fill="#F5EFE6" />
          {/* Floral ceremonial arch */}
          <path d="M270 462 L270 250 A130 130 0 0 1 530 250 L530 462" fill="none" stroke="#FFFBF5" strokeWidth="10" />
          {/* Drapery & floral clusters */}
          {[
            [274, 240, 26], [302, 185, 22], [350, 140, 20],
            [450, 140, 22], [500, 188, 24], [526, 244, 22],
          ].map(([cx, cy, r], idx) => (
            <g key={idx}>
              <circle cx={cx} cy={cy} r={r} fill={idx % 2 === 0 ? '#FFF1F2' : '#FECDD3'} opacity="0.92" />
              <circle cx={cx + 8} cy={cy + 6} r={r * 0.55} fill="#6B8E6E" opacity="0.65" />
            </g>
          ))}
          {/* Subtle string lights */}
          <path d="M0 95 Q200 185 400 110 Q600 185 800 95" fill="none" stroke="#5A392F" strokeWidth="1.5" opacity="0.45" />
          {[60, 140, 220, 300, 380, 460, 540, 620, 700].map((x, i) => {
            const y = 112 + Math.sin(i * 0.9) * 32;
            return <circle key={x} cx={x} cy={y} r="5" fill="#FEF3C7" />;
          })}
          {/* Cypress silhouettes on sides */}
          <path d="M68 440 Q52 330 78 190 Q104 330 88 440 Z" fill="#2A332A" opacity="0.82" />
          <path d="M712 440 Q696 320 726 175 Q756 320 736 440 Z" fill="#2A332A" opacity="0.82" />
        </svg>
      );

    case 'drag_runway':
      return (
        <svg viewBox="0 0 800 600" className="w-full h-full object-cover" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="dr-bg" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1B0628" />
              <stop offset="50%" stopColor="#4A0E4E" />
              <stop offset="100%" stopColor="#19051F" />
            </linearGradient>
            <linearGradient id="dr-catwalk" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE047" stopOpacity="0.85" />
              <stop offset="40%" stopColor="#EC4899" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#7E22CE" stopOpacity="0.95" />
            </linearGradient>
            <radialGradient id="dr-arch" cx="50%" cy="40%" r="46%">
              <stop offset="0%" stopColor="#FBCFE8" stopOpacity="0.58" />
              <stop offset="55%" stopColor="#DB2777" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#1B0628" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="800" height="600" fill="url(#dr-bg)" />
          <rect width="800" height="600" fill="url(#dr-arch)" />
          {/* Diagonal volumetric beams */}
          <polygon points="100,0 240,0 440,600 320,600" fill="#FDE047" opacity="0.09" />
          <polygon points="560,0 700,0 480,600 360,600" fill="#F472B6" opacity="0.12" />
          {/* Concentric runway portal rings */}
          {[220, 175, 130].map((r, i) => (
            <circle key={r} cx="400" cy="255" r={r} fill="none" stroke={i === 1 ? '#FDE047' : '#F472B6'} strokeWidth={i === 0 ? 5 : 3} opacity={0.75 - i * 0.14} />
          ))}
          {/* Curtain pleats */}
          {[80, 140, 200, 600, 660, 720].map((x) => (
            <rect key={x} x={x - 20} y="0" width="40" height="365" fill="#701A75" opacity="0.35" />
          ))}
          {/* Shimmering catwalk runway perspective */}
          <polygon points="315,345 485,345 690,600 110,600" fill="url(#dr-catwalk)" />
          <polygon points="335,345 465,345 630,600 170,600" fill="#FFFFFF" opacity="0.14" />
          {/* Runway edge bulbs */}
          {[0.15, 0.3, 0.48, 0.68, 0.88].map((t) => {
            const y = 345 + t * 255;
            const spread = 85 + t * 205;
            return (
              <g key={t}>
                <circle cx={400 - spread} cy={y} r={4 + t * 4} fill="#FEF08A" />
                <circle cx={400 + spread} cy={y} r={4 + t * 4} fill="#FEF08A" />
              </g>
            );
          })}
          {/* Subtle gold sparkle stars */}
          {[
            [180, 110, 6], [625, 135, 7], [295, 80, 4], [520, 95, 5],
            [120, 280, 5], [685, 290, 6], [400, 155, 8],
          ].map(([cx, cy, r], i) => (
            <path key={i} d={`M${cx} ${cy - r} L${cx + r * 0.25} ${cy - r * 0.25} L${cx + r} ${cy} L${cx + r * 0.25} ${cy + r * 0.25} L${cx} ${cy + r} L${cx - r * 0.25} ${cy + r * 0.25} L${cx - r} ${cy} L${cx - r * 0.25} ${cy - r * 0.25} Z`} fill="#FEF9C3" opacity="0.85" />
          ))}
        </svg>
      );

    default:
      return (
        <div className="w-full h-full bg-gradient-to-br from-[#212127] via-[#17171B] to-[#0D0D0F]" />
      );
  }
}

export const ShowArtwork: React.FC<ShowArtworkProps> = ({ show, className = '' }) => {
  const [imgFailed, setImgFailed] = useState(false);
  const url = GENERATED_ART_URLS[show.artKey];

  if (!url || imgFailed) {
    return (
      <div className={`relative overflow-hidden bg-[#17171B] ${className}`}>
        <VectorArt artKey={show.artKey} />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#17171B] ${className}`}>
      <img
        src={url}
        alt={`Illustration originale — ${show.title}`}
        referrerPolicy="no-referrer"
        loading="lazy"
        onError={() => setImgFailed(true)}
        className={`w-full h-full object-cover transition-transform duration-300 ${show.artCropClass ?? 'object-center'}`}
      />
      {show.artOverlay && (
        <div className={`absolute inset-0 pointer-events-none ${OVERLAY_STYLES[show.artOverlay]}`} />
      )}
    </div>
  );
};
