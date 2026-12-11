import React from 'react';
import { HERO_MAP } from '../data/heroes';
import { getAnimePortraitSpec } from '../data/animePortraits';

interface AnimePortraitSvgProps {
  heroId: string;
  size: number;
  className?: string;
  borderColor?: string;
}

const MOOD_BG: Record<string, [string, string, string]> = {
  eclipse: ['#240b3b', '#581c87', '#ffd166'],
  void: ['#120524', '#3b0764', '#ff2e63'],
  inferno: ['#2d0a0a', '#991b1b', '#ff7b3b'],
  frost: ['#08203e', '#0369a1', '#67e8f9'],
  storm: ['#0b193c', '#1d4ed8', '#38bdf8'],
  holy: ['#2a1e08', '#a16207', '#fde047'],
};

const BESPOKE_HD_ASSETS: Record<string, string> = {
  h_sec_aether: '/assets/hero_gojo.jpg',
  h_sec_nyx: '/assets/hero_jinwoo.jpg',
  h_sec_glacia: '/assets/hero_luffy.jpg',
  h_phoenixia: '/assets/hero_tanjiro.jpg',
};

export const AnimePortraitSvg: React.FC<AnimePortraitSvgProps> = ({
  heroId,
  size,
  className = '',
  borderColor,
}) => {
  const hdAsset = BESPOKE_HD_ASSETS[heroId];
  if (hdAsset) {
    return (
      <img
        src={hdAsset}
        alt={HERO_MAP[heroId]?.name ?? heroId}
        width={size}
        height={size}
        className={`hd-portrait-img ${className}`}
        style={{
          width: size,
          height: size,
          borderColor: borderColor ?? undefined,
        }}
      />
    );
  }

  const hero = HERO_MAP[heroId];
  if (!hero) return null;

  const spec = getAnimePortraitSpec(hero);
  const app = hero.appearance;
  const [c1, c2, glow] = MOOD_BG[spec.bgMood] ?? MOOD_BG.holy;
  const uid = `ap_${heroId.replace(/[^a-zA-Z0-9]/g, '')}`;

  const isIchigo = heroId === 'h_sec_zeus';
  const isNaruto = heroId === 'h_sec_ignis';
  const isSukuna = heroId === 'h_myth_crimson';
  const isSaber = heroId === 'h_myth_valkyria';
  const isDokja = heroId === 'h_myth_borealis';
  const isChungmyung = heroId === 'h_myth_zephyrus';
  const isZoro = heroId === 'h_chronos';
  const isSasuke = heroId === 'h_obsidian';
  const isNezuko = heroId === 'h_leg_kagura';
  const isSelena = heroId === 'h_selena_eclipse';
  const isDenji = heroId === 'h_leg_lucifer';

  const ink = '#140c24';
  const hairCol = isIchigo
    ? '#f97316'
    : isNaruto || isSaber
      ? '#fde047'
      : isSukuna
        ? '#fda4af'
        : isZoro
          ? '#4ade80'
          : isSasuke
            ? '#1e293b'
            : app.hair;
  const hairDark = isIchigo
    ? '#c2410c'
    : isNaruto || isSaber
      ? '#ca8a04'
      : isSukuna
        ? '#e11d48'
        : isZoro
          ? '#15803d'
          : '#0f172a';

  return (
    <svg
      viewBox="0 0 256 256"
      width={size}
      height={size}
      className={`hd-portrait-svg ${className}`}
      style={{
        width: size,
        height: size,
        borderColor: borderColor ?? undefined,
      }}
      aria-label={hero.name}
    >
      <defs>
        <linearGradient id={`${uid}_bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={c1} />
          <stop offset="100%" stopColor={c2} />
        </linearGradient>
        <radialGradient id={`${uid}_aura`} cx="50%" cy="46%" r="52%">
          <stop offset="0%" stopColor={glow} stopOpacity="0.6" />
          <stop offset="100%" stopColor={glow} stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`${uid}_hair`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={hairCol} />
          <stop offset="100%" stopColor={hairDark} />
        </linearGradient>
        <linearGradient id={`${uid}_eyeL`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isSasuke ? '#ef4444' : app.eye} />
          <stop offset="100%" stopColor={ink} />
        </linearGradient>
        <linearGradient id={`${uid}_eyeR`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={isSasuke ? '#a855f7' : spec.altEyeColor} />
          <stop offset="100%" stopColor={ink} />
        </linearGradient>
      </defs>

      {/* Backdrop + Anime Aura Ring */}
      <rect width="256" height="256" fill={`url(#${uid}_bg)`} />
      <circle cx="128" cy="118" r="118" fill={`url(#${uid}_aura)`} />
      <polygon points="168,0 256,0 110,256 42,256" fill="#ffffff" opacity="0.07" />

      {/* Back Props: Zoro 3 Katanas / Naruto Truth Orbs / Raijin Halo / Angel Halo / Horns */}
      {isZoro && (
        <g stroke={ink} strokeWidth="3">
          <line x1="28" y1="36" x2="226" y2="212" stroke="#e2e8f0" strokeWidth="8" />
          <line x1="226" y1="36" x2="28" y2="212" stroke="#4ade80" strokeWidth="8" />
          <circle cx="38" cy="46" r="10" fill="#ffd166" />
          <circle cx="218" cy="46" r="10" fill="#ffd166" />
        </g>
      )}
      {isNaruto && (
        <g>
          {[42, 74, 182, 214].map((ox, i) => (
            <circle
              key={ox}
              cx={ox}
              cy={i === 1 || i === 2 ? 52 : 90}
              r="11"
              fill="#0b0816"
              stroke="#ffd166"
              strokeWidth="2.5"
            />
          ))}
        </g>
      )}
      {(spec.accessory === 'raijin_halo' || spec.accessory2 === 'raijin_halo') && (
        <g>
          <circle cx="128" cy="132" r="96" fill="none" stroke="#ffd166" strokeWidth="7" opacity="0.9" />
          {[0, 60, 120, 180, 240, 300].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            return (
              <circle
                key={deg}
                cx={128 + Math.cos(rad) * 96}
                cy={132 + Math.sin(rad) * 96}
                r="13"
                fill="#ffd166"
                stroke={ink}
                strokeWidth="3"
              />
            );
          })}
        </g>
      )}
      {(spec.accessory === 'angel_halo' || isSelena || isSaber) && (
        <ellipse cx="128" cy="26" rx="54" ry="12" fill="none" stroke="#ffd166" strokeWidth="6" />
      )}

      {/* Back Hair Volume */}
      {(spec.hair === 'empress_long' || spec.hair === 'elf_braids' || isNezuko || isSelena || isDokja || isChungmyung) && (
        <path
          d="M 52 96 Q 42 180 34 256 L 222 256 Q 214 180 204 96 Q 190 42 128 40 Q 66 42 52 96 Z"
          fill={hairDark}
          stroke={ink}
          strokeWidth="4"
        />
      )}
      {isChungmyung && (
        <path
          d="M 128 38 C 166 10, 206 32, 224 94 C 202 82, 182 88, 160 68 Z"
          fill={hairDark}
          stroke={ink}
          strokeWidth="4"
        />
      )}
      {spec.hair === 'twin_tails' && (
        <g fill={`url(#${uid}_hair)`} stroke={ink} strokeWidth="4">
          <path d="M 66 86 Q 16 140 24 240 Q 54 210 72 140 Z" />
          <path d="M 190 86 Q 240 140 232 240 Q 202 210 184 140 Z" />
        </g>
      )}

      {/* Shoulders, Neck & Iconic Anime Outfits */}
      <path d="M 106 168 L 150 168 L 154 206 L 102 206 Z" fill={spec.skin} stroke={ink} strokeWidth="3.5" />
      <path d="M 106 174 Q 128 192 150 174 L 150 166 L 106 166 Z" fill="#000000" opacity="0.18" />

      {isDokja ? (
        // Kim Dokja: White Trench Coat over Black Suit
        <g stroke={ink} strokeWidth="4">
          <path d="M 30 256 Q 46 196 102 188 L 154 188 Q 210 196 226 256 Z" fill="#f8fafc" />
          <polygon points="104,190 128,256 152,190" fill="#18181b" />
          <polygon points="94,188 122,232 106,256 76,222" fill="#e2e8f0" />
          <polygon points="162,188 134,232 150,256 180,222" fill="#e2e8f0" />
        </g>
      ) : isIchigo ? (
        // Ichigo: Black Shihakusho High Collar + White Cross Strap
        <g stroke={ink} strokeWidth="4">
          <path d="M 28 256 Q 46 196 102 186 L 154 186 Q 210 196 228 256 Z" fill="#18181b" />
          <polygon points="92,164 114,218 82,218" fill="#18181b" />
          <polygon points="164,164 142,218 174,218" fill="#18181b" />
          <line x1="72" y1="256" x2="180" y2="196" stroke="#f8fafc" strokeWidth="10" />
        </g>
      ) : isNaruto ? (
        // Naruto: Glowing Golden Chakra Cloak + 6 Black Magatama
        <g stroke={ink} strokeWidth="4">
          <path d="M 26 256 Q 48 192 104 188 L 152 188 Q 208 192 230 256 Z" fill="#f59e0b" />
          <path d="M 88 190 Q 128 230 168 190 L 152 256 L 104 256 Z" fill="#fef08a" />
          {[96, 112, 144, 160].map((mx) => (
            <circle key={mx} cx={mx} cy={210} r="5" fill="#111827" stroke="none" />
          ))}
        </g>
      ) : isChungmyung ? (
        // Chungmyung: Black & White Mount Hua Martial Coat + Red Plum Stitch
        <g stroke={ink} strokeWidth="4">
          <path d="M 32 256 Q 50 194 102 188 L 154 188 Q 206 194 224 256 Z" fill="#1e293b" />
          <polygon points="96,188 128,248 160,188" fill="#f8fafc" />
          <circle cx="88" cy="226" r="7" fill="#fb7185" stroke="none" />
          <circle cx="168" cy="226" r="7" fill="#fb7185" stroke="none" />
        </g>
      ) : isSaber ? (
        // Saber: Royal Blue + Gleaming Silver Breastplate
        <g stroke={ink} strokeWidth="4">
          <path d="M 30 256 Q 48 194 102 188 L 154 188 Q 208 194 226 256 Z" fill="#1d4ed8" />
          <path d="M 68 200 L 188 200 L 176 256 L 80 256 Z" fill="#e2e8f0" />
          <path d="M 106 200 L 128 240 L 150 200" fill="none" stroke="#ffd166" strokeWidth="5" />
        </g>
      ) : (
        <g stroke={ink} strokeWidth="4">
          <path d="M 30 256 Q 48 194 102 188 L 154 188 Q 208 194 226 256 Z" fill={app.armorPrimary} />
          <polygon points="96,186 128,246 160,186" fill={app.trim} />
          <polygon points="106,186 128,228 150,186" fill={app.armorSecondary} />
        </g>
      )}

      {/* Ears (Elf or Human) */}
      {spec.accessory === 'elf_ears' ? (
        <g fill={spec.skin} stroke={ink} strokeWidth="3.5">
          <polygon points="74,116 38,104 74,136" />
          <polygon points="182,116 218,104 182,136" />
        </g>
      ) : (
        <g fill={spec.skin} stroke={ink} strokeWidth="3.5">
          <ellipse cx="72" cy="126" rx="8" ry="13" />
          <ellipse cx="184" cy="126" rx="8" ry="13" />
        </g>
      )}

      {/* Sculpted Anime Face & Jawline */}
      <path
        d="M 74 96 C 74 52, 182 52, 182 96 L 180 132 C 178 164, 146 184, 128 186 C 110 184, 78 164, 76 132 Z"
        fill={spec.skin}
        stroke={ink}
        strokeWidth="4"
      />

      {/* Rosy Anime Blush / Naruto Whiskers / Sukuna Tattoos / Hollow Half-Mask */}
      {(spec.accessory === 'blush' || spec.accessory2 === 'blush') && (
        <g fill="#fb7185" opacity="0.45">
          <ellipse cx="94" cy="142" rx="11" ry="5" />
          <ellipse cx="162" cy="142" rx="11" ry="5" />
        </g>
      )}
      {isNaruto && (
        <g stroke="#78350f" strokeWidth="3" strokeLinecap="round" opacity="0.75">
          <line x1="82" y1="132" x2="100" y2="134" />
          <line x1="82" y1="140" x2="100" y2="140" />
          <line x1="84" y1="148" x2="100" y2="146" />
          <line x1="174" y1="132" x2="156" y2="134" />
          <line x1="174" y1="140" x2="156" y2="140" />
          <line x1="172" y1="148" x2="156" y2="146" />
        </g>
      )}
      {isSukuna && (
        <g stroke={ink} strokeWidth="3.5" fill="none" strokeLinecap="round">
          <path d="M 102 82 L 154 82" />
          <path d="M 114 92 L 142 92" />
          <line x1="86" y1="138" x2="104" y2="148" />
          <line x1="170" y1="138" x2="152" y2="148" />
          {/* Sukuna's iconic second pair of lower crimson eyes! */}
          <ellipse cx="98" cy="134" rx="8" ry="3.5" fill="#dc2626" stroke={ink} strokeWidth="2" />
          <ellipse cx="158" cy="134" rx="8" ry="3.5" fill="#dc2626" stroke={ink} strokeWidth="2" />
        </g>
      )}
      {isZoro && (
        <line x1="90" y1="92" x2="106" y2="142" stroke="#991b1b" strokeWidth="4" strokeLinecap="round" />
      )}

      {/* ===== ULTRA-EXPRESSIVE HD ANIME EYES ===== */}
      <g>
        {/* Left Eye (Zoro scar-closed, otherwise detailed anime eye!) */}
        {isZoro ? (
          <path d="M 86 116 Q 100 122 114 114" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
        ) : (
          <g>
            <ellipse cx="101" cy="116" rx="15" ry="12" fill="#ffffff" stroke={ink} strokeWidth="3" />
            <ellipse cx="102" cy="117" rx="9.5" ry="10.5" fill={`url(#${uid}_eyeL)`} />
            <circle cx="102" cy="118" r="4.5" fill={ink} />
            {/* Rinnegan rings for Sasuke or Mystic eyes */}
            {isSasuke && (
              <>
                <circle cx="102" cy="118" r="7" fill="none" stroke="#140c24" strokeWidth="1.5" />
                <circle cx="102" cy="118" r="3" fill="#140c24" />
              </>
            )}
            <circle cx="98" cy="112" r="3.6" fill="#ffffff" />
            <circle cx="107" cy="122" r="1.8" fill="#ffffff" />
            <path d="M 84 111 Q 101 99 118 111" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
          </g>
        )}

        {/* Right Eye (Heterochromia on Sasuke/Selena, Rinnegan/Hollow glowing on Ichigo) */}
        <g>
          <ellipse
            cx="155"
            cy="116"
            rx="15"
            ry="12"
            fill={isIchigo ? '#18181b' : '#ffffff'}
            stroke={ink}
            strokeWidth="3"
          />
          <ellipse
            cx="154"
            cy="117"
            rx="9.5"
            ry="10.5"
            fill={isIchigo ? '#fbbf24' : `url(#${uid}_eyeR)`}
          />
          <circle cx="154" cy="118" r="4.5" fill={ink} />
          {isSasuke && (
            <>
              <circle cx="154" cy="118" r="7.5" fill="none" stroke="#140c24" strokeWidth="1.4" />
              <circle cx="154" cy="118" r="3.5" fill="none" stroke="#140c24" strokeWidth="1.4" />
            </>
          )}
          <circle cx="150" cy="112" r="3.6" fill="#ffffff" />
          <circle cx="159" cy="122" r="1.8" fill="#ffffff" />
          <path d="M 138 111 Q 155 99 172 111" fill="none" stroke={ink} strokeWidth="4.5" strokeLinecap="round" />
        </g>

        {/* Eyebrows */}
        <path d="M 84 98 Q 100 94 116 101" fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
        <path d="M 172 98 Q 156 94 140 101" fill="none" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
      </g>

      {/* Anime Glasses Option */}
      {spec.eyes === 'anime_glasses' && !isDokja && (
        <g stroke="#e2e8f0" strokeWidth="3" fill="rgba(255,255,255,0.12)">
          <rect x="82" y="106" width="38" height="22" rx="4" />
          <rect x="136" y="106" width="38" height="22" rx="4" />
          <line x1="120" y1="115" x2="136" y2="115" strokeWidth="3" />
        </g>
      )}

      {/* Eyepatch Option */}
      {spec.eyes === 'eyepatch_cool' && !isZoro && !isIchigo && (
        <g>
          <line x1="74" y1="92" x2="182" y2="128" stroke={ink} strokeWidth="4" />
          <rect x="83" y="103" width="35" height="26" rx="6" fill="#18122b" stroke={ink} strokeWidth="3" />
        </g>
      )}

      {/* Ichigo White Hollow Skull Half-Mask Overlay! */}
      {isIchigo && (
        <g stroke={ink} strokeWidth="3.5">
          <path d="M 132 76 C 170 76 184 102 180 144 C 170 164 148 176 130 178 L 134 140 L 128 110 Z" fill="#f8fafc" />
          <path d="M 142 88 L 170 102 M 148 134 L 174 142 M 136 154 L 164 166" stroke="#dc2626" strokeWidth="4" />
          <ellipse cx="155" cy="116" rx="14" ry="10" fill="#18181b" />
          <circle cx="154" cy="116" r="6" fill="#fbbf24" />
        </g>
      )}

      {/* Nose & Anime Mouth (or Nezuko Bamboo Muzzle / Masked) */}
      <path d="M 127 134 L 125 142 L 130 143" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" opacity="0.55" />
      {isNezuko ? (
        <g stroke={ink} strokeWidth="3.5">
          <line x1="74" y1="146" x2="182" y2="146" stroke="#ef4444" strokeWidth="5" />
          <rect x="104" y="142" width="48" height="20" rx="8" fill="#4ade80" />
          <line x1="128" y1="142" x2="128" y2="162" />
        </g>
      ) : spec.mouth === 'masked' ? (
        <path d="M 80 138 Q 128 152 176 138 L 172 178 Q 128 192 84 178 Z" fill={app.armorSecondary} stroke={ink} strokeWidth="4" />
      ) : spec.mouth === 'fang_grin' || isDenji ? (
        <g>
          <path d="M 108 156 Q 128 172 148 156 Z" fill="#881337" stroke={ink} strokeWidth="3" />
          <path d="M 112 157 L 144 157 L 140 163 L 116 163 Z" fill="#ffffff" />
          <polygon points="116,158 120,165 123,158" fill="#ffffff" />
          <polygon points="133,158 136,165 140,158" fill="#ffffff" />
        </g>
      ) : spec.mouth === 'smirk' ? (
        <path d="M 114 158 Q 130 164 144 154" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
      ) : spec.mouth === 'gentle_smile' ? (
        <path d="M 116 156 Q 128 166 140 156" fill="none" stroke="#9f1239" strokeWidth="3.5" strokeLinecap="round" />
      ) : (
        <line x1="116" y1="158" x2="140" y2="158" stroke={ink} strokeWidth="3.2" strokeLinecap="round" />
      )}

      {/* Crescent Moon Crest on Selena */}
      {(isSelena || spec.accessory === 'moon_crest') && (
        <path d="M 122 86 A 10 10 0 1 0 138 92 A 7 7 0 1 1 122 86 Z" fill="#ffd166" stroke={ink} strokeWidth="1.5" />
      )}

      {/* ===== FRONT HAIR BANGS & SILHOUETTES ===== */}
      <g fill={`url(#${uid}_hair)`} stroke={ink} strokeWidth="4" strokeLinejoin="round">
        {isIchigo || isNaruto || isSukuna || spec.hair === 'flame_spiky' || spec.hair === 'gojo_swept' ? (
          <path d="M 64 114 Q 56 64 90 42 L 78 24 L 112 40 L 128 14 L 146 40 L 178 22 L 168 44 Q 200 66 192 114 L 180 124 L 170 88 L 154 116 L 142 84 L 128 118 L 114 84 L 100 116 L 86 88 L 74 124 Z" />
        ) : spec.hair === 'asym_covered' || isSasuke ? (
          <path d="M 66 116 Q 62 56 128 46 Q 194 56 190 116 L 174 122 L 158 84 L 140 118 L 126 86 L 96 144 L 84 96 L 74 128 Z" />
        ) : (
          <path d="M 64 118 Q 60 52 128 44 Q 196 52 192 118 L 178 134 L 166 86 L 150 114 L 136 82 L 128 116 L 118 82 L 104 114 L 90 86 L 78 134 Z" />
        )}
      </g>

      {/* Glossy Anime Hair Highlight Arc */}
      <path
        d="M 88 74 Q 128 60 168 74"
        fill="none"
        stroke="#ffffff"
        strokeWidth="5"
        strokeLinecap="round"
        opacity="0.48"
      />

      {/* Saber Iconic Ahoge + Crown */}
      {isSaber && (
        <path
          d="M 128 46 Q 132 16 154 18 Q 138 28 134 46"
          fill="none"
          stroke={ink}
          strokeWidth="5"
          strokeLinecap="round"
        />
      )}
      {isSaber && (
        <path
          d="M 128 46 Q 132 16 154 18 Q 138 28 134 46"
          fill="none"
          stroke="#fde047"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
      )}

      {/* Top Accessories: Demon Horns, Dragon Horns, Kitsune Ears */}
      {(spec.accessory === 'demon_horns' || spec.accessory2 === 'demon_horns') && (
        <g fill="#ff2e63" stroke={ink} strokeWidth="3.5">
          <path d="M 84 62 Q 52 38 44 14 Q 68 30 96 52 Z" />
          <path d="M 172 62 Q 204 38 212 14 Q 188 30 160 52 Z" />
        </g>
      )}
      {(spec.accessory === 'dragon_horns' || spec.accessory2 === 'dragon_horns') && (
        <g fill="#ffd166" stroke={ink} strokeWidth="3.5">
          <path d="M 82 60 Q 48 44 36 22 Q 66 36 94 50 Z" />
          <path d="M 174 60 Q 208 44 220 22 Q 190 36 162 50 Z" />
        </g>
      )}
      {spec.accessory === 'kitsune_ears' && (
        <g stroke={ink} strokeWidth="3.5">
          <polygon points="74,68 62,16 106,46" fill={hairCol} />
          <polygon points="182,68 194,16 150,46" fill={hairCol} />
          <polygon points="76,60 70,28 96,46" fill="#fda4af" stroke="none" />
          <polygon points="180,60 186,28 160,46" fill="#fda4af" stroke="none" />
        </g>
      )}

      {/* Chungmyung Plum Blossom Petals Overlay! */}
      {isChungmyung && (
        <g fill="#ff70a6" opacity="0.9">
          <circle cx="42" cy="70" r="6" />
          <circle cx="212" cy="84" r="5" />
          <circle cx="52" cy="186" r="5" />
          <circle cx="204" cy="166" r="6" />
        </g>
      )}
    </svg>
  );
};
