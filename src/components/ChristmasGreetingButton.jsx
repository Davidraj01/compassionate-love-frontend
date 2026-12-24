import React from 'react';

/**
 * Handcrafted animated SVG emblem featuring a rich evergreen Christmas tree,
 * radiant golden star topper, twinkling ornaments, holly berries, and a gently
 * swinging brushed-gold bell — scaled cleanly from phones to 4K displays.
 */
const FestiveEmblemIcon = () => (
  <svg
    viewBox="0 0 64 64"
    className="xmas-emblem-svg"
    fill="none"
    aria-hidden="true"
  >
    <defs>
      <linearGradient id="xmasGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#FFFBE0" />
        <stop offset="42%" stopColor="#F0CB63" />
        <stop offset="78%" stopColor="#D4A22C" />
        <stop offset="100%" stopColor="#9A6D0F" />
      </linearGradient>

      <linearGradient id="xmasTreeLeft" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#35B879" />
        <stop offset="60%" stopColor="#177D4E" />
        <stop offset="100%" stopColor="#0D4B2F" />
      </linearGradient>

      <linearGradient id="xmasTreeDark" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#1E8A57" />
        <stop offset="100%" stopColor="#093822" />
      </linearGradient>

      <linearGradient id="xmasBellBody" x1="15%" y1="0%" x2="90%" y2="100%">
        <stop offset="0%" stopColor="#FFF7C8" />
        <stop offset="32%" stopColor="#F3CD68" />
        <stop offset="68%" stopColor="#C99220" />
        <stop offset="100%" stopColor="#8E600B" />
      </linearGradient>

      <linearGradient id="xmasBowRed" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#F43F5E" />
        <stop offset="55%" stopColor="#C01634" />
        <stop offset="100%" stopColor="#7F0F24" />
      </linearGradient>

      <radialGradient id="xmasStarHalo" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#FFF8CC" stopOpacity="0.95" />
        <stop offset="48%" stopColor="#F2CA5A" stopOpacity="0.38" />
        <stop offset="100%" stopColor="#D4AF37" stopOpacity="0" />
      </radialGradient>

      <radialGradient id="xmasGroundSnow" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F0F8FF" stopOpacity="0.92" />
        <stop offset="70%" stopColor="#CBDFF2" stopOpacity="0.55" />
        <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
      </radialGradient>
    </defs>

    {/* Soft snowy base cushion */}
    <ellipse cx="32" cy="54.5" rx="22" ry="3.8" fill="url(#xmasGroundSnow)" />

    {/* Glowing halo behind tree star topper */}
    <circle cx="24" cy="11.5" r="10.5" fill="url(#xmasStarHalo)" className="xmas-emblem-halo" />

    {/* Handcrafted Layered Evergreen Christmas Tree */}
    <g className="xmas-emblem-tree">
      {/* Trunk with gentle wood shading */}
      <rect x="21" y="47.2" width="6" height="6.8" rx="1.4" fill="#6D3D22" />
      <rect x="24" y="47.2" width="3" height="6.8" rx="0.8" fill="#4E2A16" />

      {/* Bottom tier (left lit + right shaded facet for hand-crafted depth) */}
      <path d="M24 25L7.5 48.5H40.5L24 25Z" fill="url(#xmasTreeLeft)" stroke="#08301D" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M24 25L40.5 48.5H24V25Z" fill="url(#xmasTreeDark)" opacity="0.48" />
      {/* Bottom tier soft snow tips */}
      <path d="M11 43.8Q14.5 45.2 17.5 43.4" stroke="#EBF6FF" strokeWidth="1.2" strokeLinecap="round" opacity="0.7" />
      <path d="M30 43.6Q33.5 45.2 37 43.8" stroke="#DCEEFF" strokeWidth="1.15" strokeLinecap="round" opacity="0.6" />

      {/* Middle tier */}
      <path d="M24 18L10.8 37.8H37.2L24 18Z" fill="url(#xmasTreeLeft)" stroke="#08301D" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M24 18L37.2 37.8H24V18Z" fill="url(#xmasTreeDark)" opacity="0.46" />

      {/* Top tier */}
      <path d="M24 11.8L15 26.8H33L24 11.8Z" fill="url(#xmasTreeLeft)" stroke="#08301D" strokeWidth="0.8" strokeLinejoin="round" />
      <path d="M24 11.8L33 26.8H24V11.8Z" fill="url(#xmasTreeDark)" opacity="0.44" />

      {/* Delicate golden garland drapes */}
      <path d="M16.2 26Q24 29.8 31.8 26" stroke="#F9E7A2" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />
      <path d="M12.4 36.8Q24 42.2 35.6 36.8" stroke="#F9E7A2" strokeWidth="1.3" strokeLinecap="round" opacity="0.9" />

      {/* Twinkling ruby, gold & pearl ornaments */}
      <circle cx="20.4" cy="22.8" r="1.8" fill="#FF5E73" stroke="#8F1228" strokeWidth="0.4" className="xmas-orb xmas-orb-1" />
      <circle cx="27.2" cy="24.2" r="1.5" fill="#FFF3B0" className="xmas-orb xmas-orb-2" />
      <circle cx="17.5" cy="33" r="1.9" fill="#FDE68A" className="xmas-orb xmas-orb-3" />
      <circle cx="25.5" cy="32" r="1.85" fill="#FF4F69" stroke="#8F1228" strokeWidth="0.4" className="xmas-orb xmas-orb-2" />
      <circle cx="31.5" cy="34.2" r="1.5" fill="#FFFFFF" className="xmas-orb xmas-orb-1" />
      <circle cx="15.2" cy="43.8" r="1.95" fill="#FF5E73" stroke="#8F1228" strokeWidth="0.4" className="xmas-orb xmas-orb-2" />
      <circle cx="24" cy="42.5" r="2.0" fill="#FFF3B0" className="xmas-orb xmas-orb-1" />
      <circle cx="31.8" cy="44.2" r="1.8" fill="#FDE68A" className="xmas-orb xmas-orb-3" />
    </g>

    {/* Radiant 5-Point Golden Star Topper */}
    <path
      d="M24 3.5L26 8.6L31.4 8.9L27.2 12.2L28.5 17.5L24 14.6L19.5 17.5L20.8 12.2L16.6 8.9L22 8.6L24 3.5Z"
      fill="url(#xmasGoldGrad)"
      stroke="#A07210"
      strokeWidth="0.55"
      strokeLinejoin="round"
      className="xmas-emblem-star"
    />

    {/* Sculpted Swinging Golden Christmas Bell with Crimson Holly Bow */}
    <g className="xmas-emblem-bell">
      {/* Holly leaves tucked behind bow */}
      <path d="M44.5 23C40.5 18.8 36 20 35.4 23.2C38.4 24.4 41.6 24.2 44.5 23Z" fill="#1E824C" stroke="#0C3E23" strokeWidth="0.5" />
      <path d="M44.5 23C48.5 18.8 53 20 53.6 23.2C50.6 24.4 47.4 24.2 44.5 23Z" fill="#186E40" stroke="#0C3E23" strokeWidth="0.5" />

      {/* Crimson Velvet Ribbon Bow */}
      <path d="M44.5 24.2C39.2 19.8 35.2 22.8 38.6 26.2L44.5 24.2Z" fill="url(#xmasBowRed)" stroke="#6B0B1D" strokeWidth="0.5" />
      <path d="M44.5 24.2C49.8 19.8 53.8 22.8 50.4 26.2L44.5 24.2Z" fill="url(#xmasBowRed)" stroke="#6B0B1D" strokeWidth="0.5" />
      <circle cx="44.5" cy="24.2" r="2.2" fill="#E11D48" stroke="#7F0F24" strokeWidth="0.5" />
      {/* Tiny holly berries */}
      <circle cx="41.8" cy="25.6" r="1.05" fill="#FF4D6D" />
      <circle cx="47.2" cy="25.6" r="1.05" fill="#FF4D6D" />

      {/* Brushed Gold Bell Body */}
      <path
        d="M44.5 26.5C38.8 26.5 36.2 31.6 35.8 38.4L33.2 44.2C32.9 44.9 33.4 45.6 34.2 45.6H54.8C55.6 45.6 56.1 44.9 55.8 44.2L53.2 38.4C52.8 31.6 50.2 26.5 44.5 26.5Z"
        fill="url(#xmasBellBody)"
        stroke="#7A5008"
        strokeWidth="0.85"
        strokeLinejoin="round"
      />
      {/* Rim lip */}
      <path d="M33.8 44H55.2" stroke="#FFF4BE" strokeWidth="1.2" strokeLinecap="round" opacity="0.85" />
      {/* Curved metallic specular highlight */}
      <path d="M39.8 31C38.7 33.5 38.2 36.2 38.0 39.8" stroke="#FFFDF0" strokeWidth="1.8" strokeLinecap="round" opacity="0.72" />
      {/* Bell clapper */}
      <circle cx="44.5" cy="48.2" r="3.1" fill="url(#xmasGoldGrad)" stroke="#7A5008" strokeWidth="0.75" className="xmas-bell-clapper" />
    </g>

    {/* Subtle floating stardust sparkle motes */}
    <path
      d="M11 16.5L12 19L14.5 20L12 21L11 23.5L10 21L7.5 20L10 19L11 16.5Z"
      fill="#FFF5C2"
      className="xmas-mote xmas-mote-1"
    />
    <path
      d="M52 12L52.7 13.7L54.4 14.4L52.7 15.1L52 16.8L51.3 15.1L49.6 14.4L51.3 13.7L52 12Z"
      fill="#FFE89C"
      className="xmas-mote xmas-mote-2"
    />
  </svg>
);

/**
 * Standalone floating Christmas Tree & Golden Bell emblem button pinned in the
 * bottom-left corner on all public pages. Clicking opens the greeting popup
 * and plays the 16-second Christmas BGM immediately.
 */
export const ChristmasGreetingButton = ({ onClick, isModalOpen = false }) => {
  if (isModalOpen) return null;

  return (
    <div className="xmas-fab-wrap">
      <button
        type="button"
        onClick={onClick}
        className="xmas-fab"
        aria-label="Open Merry Christmas Greeting"
        title="Merry Christmas Greeting"
      >
        <span className="xmas-fab-sheen" aria-hidden="true" />
        <span className="xmas-fab-emblem" aria-hidden="true">
          <FestiveEmblemIcon />
        </span>
      </button>

      <span className="xmas-fab-tooltip" role="tooltip">
        Merry Christmas Greeting
      </span>
    </div>
  );
};

export default ChristmasGreetingButton;
