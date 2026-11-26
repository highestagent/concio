import type {ReactNode} from 'react';

export const EARTH_ART: Record<string, ReactNode> = {
  'earth-interior': (
    <>
      <circle cx="160" cy="84" r="68" fill="#6FA8F5" fillOpacity="0.22" stroke="#4D88E5" strokeWidth="1.2" strokeDasharray="4 4" />
      <circle cx="160" cy="84" r="60" fill="#5F6A66" stroke="#101614" strokeWidth="1.6" />
      <circle cx="160" cy="84" r="54" fill="#C96B4B" stroke="#46514D" strokeWidth="1.2" />
      <path d="M160 84 L160 24 A60 60 0 0 1 220 84 Z" fill="#D9534F" stroke="#101614" strokeWidth="1.4" />
      <path d="M160 84 L160 44 A40 40 0 0 1 200 84 Z" fill="#F08C2E" stroke="#101614" strokeWidth="1.2" />
      <circle cx="160" cy="84" r="18" fill="#F4D35E" stroke="#101614" strokeWidth="1.4" />
    </>
  ),
  'axial-tilt': (
    <>
      <ellipse cx="160" cy="88" rx="88" ry="18" fill="none" stroke="#5F6A66" strokeWidth="1.4" />
      <line x1="160" y1="16" x2="160" y2="154" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      <g transform="rotate(23.4 160 88)">
        <line x1="160" y1="18" x2="160" y2="156" stroke="#101614" strokeWidth="2.4" strokeLinecap="round" />
        <circle cx="160" cy="88" r="36" fill="#3B6FD9" stroke="#101614" strokeWidth="1.6" />
        <ellipse cx="160" cy="88" rx="58" ry="13" fill="none" stroke="#3B6FD9" strokeWidth="1.6" />
      </g>
      <path d="M160 36 A52 52 0 0 1 180 40" fill="none" stroke="#F04A0E" strokeWidth="2" />
      <g stroke="#F0AD4E" strokeWidth="2.2" strokeLinecap="round">
        <line x1="274" y1="54" x2="228" y2="54" />
        <line x1="274" y1="88" x2="228" y2="88" />
        <line x1="274" y1="122" x2="228" y2="122" />
      </g>
    </>
  ),
  'subduction-zone': (
    <>
      <rect x="40" y="92" width="240" height="54" fill="#D96B43" fillOpacity="0.32" stroke="#B7BDBA" strokeWidth="1" />
      <path d="M40 66 L142 66 L142 86 L40 86 Z" fill="#3B6FD9" fillOpacity="0.36" />
      <path d="M40 84 L120 84 L218 148 L194 148 L112 96 L40 96 Z" fill="#3D4643" stroke="#101614" strokeWidth="1.4" />
      <rect x="144" y="64" width="136" height="28" fill="#C4A47C" stroke="#101614" strokeWidth="1.4" />
      <path d="M188 122 C194 102, 200 84, 204 64" fill="none" stroke="#F04A0E" strokeWidth="4" strokeLinecap="round" />
      <polygon points="186,64 204,32 222,64" fill="#5F6A66" stroke="#101614" strokeWidth="1.4" />
      <polygon points="222,64 236,40 250,64" fill="#5F6A66" stroke="#101614" strokeWidth="1.4" />
    </>
  ),
  'mid-ocean-ridge': (
    <>
      <rect x="38" y="34" width="244" height="58" fill="#3B6FD9" fillOpacity="0.22" />
      <path d="M142 146 L142 98 L124 88 L196 88 L178 98 L178 146 Z" fill="#F04A0E" fillOpacity="0.88" stroke="#101614" strokeWidth="1.2" />
      <g stroke="#101614" strokeWidth="1.2">
        <rect x="52" y="92" width="22" height="22" fill="#D8DDD9" />
        <rect x="74" y="88" width="22" height="22" fill="#2C3330" />
        <rect x="96" y="84" width="22" height="22" fill="#D8DDD9" />
        <rect x="118" y="80" width="22" height="22" fill="#2C3330" />
        <rect x="180" y="80" width="22" height="22" fill="#2C3330" />
        <rect x="202" y="84" width="22" height="22" fill="#D8DDD9" />
        <rect x="224" y="88" width="22" height="22" fill="#2C3330" />
        <rect x="246" y="92" width="22" height="22" fill="#D8DDD9" />
      </g>
      <path d="M140 80 L148 94 L172 94 L180 80" fill="none" stroke="#46514D" strokeWidth="2.4" />
      <g stroke="#F04A0E" strokeWidth="2.6" strokeLinecap="round">
        <line x1="132" y1="62" x2="72" y2="62" />
        <line x1="188" y1="62" x2="248" y2="62" />
      </g>
    </>
  ),
  stratovolcano: (
    <>
      <circle cx="160" cy="40" r="14" fill="#B7BDBA" />
      <circle cx="144" cy="30" r="11" fill="#8E9894" />
      <circle cx="176" cy="28" r="12" fill="#9AA3A0" />
      <ellipse cx="160" cy="144" rx="46" ry="12" fill="#E5483B" stroke="#101614" strokeWidth="1.4" />
      <polygon points="84,132 150,58 170,58 236,132" fill="#5F6A66" stroke="#101614" strokeWidth="1.5" />
      <polygon points="104,132 152,68 168,68 216,132" fill="#8C3B2B" stroke="#46514D" strokeWidth="1" />
      <polygon points="122,132 154,78 166,78 198,132" fill="#9AA3A0" stroke="#46514D" strokeWidth="1" />
      <line x1="160" y1="138" x2="160" y2="56" stroke="#F04A0E" strokeWidth="6" />
      <line x1="160" y1="112" x2="112" y2="92" stroke="#F06529" strokeWidth="3.5" />
    </>
  ),
  'atmosphere-layers': (
    <>
      <rect x="64" y="134" width="192" height="18" fill="#3D9A6B" stroke="#101614" strokeWidth="1.4" />
      <rect x="64" y="108" width="192" height="26" fill="#8EC5FC" fillOpacity="0.45" stroke="#46514D" strokeWidth="1" />
      <rect x="64" y="82" width="192" height="26" fill="#4D88E5" fillOpacity="0.38" stroke="#46514D" strokeWidth="1" />
      <rect x="64" y="92" width="192" height="7" fill="#4FAE5C" fillOpacity="0.7" />
      <rect x="64" y="56" width="192" height="26" fill="#3655B3" fillOpacity="0.34" stroke="#46514D" strokeWidth="1" />
      <line x1="196" y1="62" x2="132" y2="76" stroke="#F0AD4E" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="64" y="30" width="192" height="26" fill="#2A3575" fillOpacity="0.28" stroke="#46514D" strokeWidth="1" />
      <path d="M90 46 Q128 36 162 46 T232 42" fill="none" stroke="#4FAE5C" strokeWidth="2.4" strokeLinecap="round" />
      <line x1="64" y1="16" x2="256" y2="16" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
    </>
  ),
  'global-circulation': (
    <>
      <circle cx="160" cy="84" r="46" fill="#3B6FD9" stroke="#101614" strokeWidth="1.6" />
      <line x1="114" y1="84" x2="206" y2="84" stroke="#101614" strokeWidth="1.2" />
      <line x1="120" y1="61" x2="200" y2="61" stroke="#D8DDD9" strokeWidth="1" strokeDasharray="3 3" />
      <line x1="120" y1="107" x2="200" y2="107" stroke="#D8DDD9" strokeWidth="1" strokeDasharray="3 3" />
      <path d="M206 84 C232 84, 230 62, 200 61" fill="none" stroke="#E5483B" strokeWidth="2.8" />
      <path d="M200 61 C222 52, 212 36, 184 44" fill="none" stroke="#4FAE5C" strokeWidth="2.8" />
      <path d="M184 44 C194 28, 174 22, 160 38" fill="none" stroke="#8E5BD0" strokeWidth="2.8" />
      <path d="M114 84 C88 84, 90 62, 120 61" fill="none" stroke="#E5483B" strokeWidth="2.8" />
      <path d="M120 61 C98 52, 108 36, 136 44" fill="none" stroke="#4FAE5C" strokeWidth="2.8" />
      <path d="M136 44 C126 28, 146 22, 160 38" fill="none" stroke="#8E5BD0" strokeWidth="2.8" />
      <path d="M206 84 C232 84, 230 106, 200 107" fill="none" stroke="#E5483B" strokeWidth="2.8" />
      <path d="M114 84 C88 84, 90 106, 120 107" fill="none" stroke="#E5483B" strokeWidth="2.8" />
      <path d="M174 72 L144 80" stroke="#F0AD4E" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M144 50 L176 42" stroke="#F0AD4E" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  'water-cycle': (
    <>
      <rect x="44" y="106" width="102" height="32" fill="#3B6FD9" stroke="#101614" strokeWidth="1.4" />
      <rect x="146" y="106" width="130" height="22" fill="#4FAE5C" stroke="#101614" strokeWidth="1.4" />
      <rect x="146" y="128" width="130" height="16" fill="#264B96" stroke="#101614" strokeWidth="1.2" />
      <polygon points="194,106 232,48 270,106" fill="#7A8581" stroke="#101614" strokeWidth="1.4" />
      <polygon points="218,70 232,48 246,70" fill="#F4F5F4" stroke="#46514D" strokeWidth="1" />
      <g stroke="#F08C2E" strokeWidth="2.2" strokeLinecap="round">
        <line x1="76" y1="100" x2="76" y2="58" />
        <line x1="106" y1="100" x2="106" y2="58" />
      </g>
      <circle cx="96" cy="40" r="14" fill="#F4F5F4" stroke="#5F6A66" strokeWidth="1.2" />
      <circle cx="204" cy="36" r="15" fill="#F4F5F4" stroke="#5F6A66" strokeWidth="1.2" />
      <g stroke="#4D88E5" strokeWidth="2" strokeLinecap="round">
        <line x1="192" y1="54" x2="186" y2="84" />
        <line x1="208" y1="54" x2="202" y2="84" />
      </g>
      <path d="M210 86 Q178 96 146 106" fill="none" stroke="#3B6FD9" strokeWidth="3.2" strokeLinecap="round" />
    </>
  ),
  'moon-phases': (
    <>
      <g stroke="#F0AD4E" strokeWidth="2.2" strokeLinecap="round">
        <line x1="28" y1="56" x2="64" y2="56" />
        <line x1="28" y1="84" x2="64" y2="84" />
        <line x1="28" y1="112" x2="64" y2="112" />
      </g>
      <polygon points="160,70 278,84 160,98" fill="#101614" fillOpacity="0.22" />
      <ellipse cx="160" cy="84" rx="86" ry="38" fill="none" stroke="#5F6A66" strokeWidth="1.5" strokeDasharray="4 4" transform="rotate(-5 160 84)" />
      <circle cx="160" cy="84" r="14" fill="#3B6FD9" stroke="#101614" strokeWidth="1.4" />
      {[
        [74, 92],
        [160, 122],
        [246, 76],
        [160, 46],
      ].map(([cx, cy], i) => (
        <g key={i}>
          <circle cx={cx} cy={cy} r="9" fill="#2C3330" stroke="#101614" strokeWidth="1.2" />
          <path d={`M${cx} ${cy - 9} A9 9 0 0 0 ${cx} ${cy + 9} Z`} fill="#F4F5F4" />
        </g>
      ))}
    </>
  ),
  'tectonic-fault': (
    <>
      <polygon points="56,40 162,40 132,124 56,124" fill="#9AA3A0" stroke="#101614" strokeWidth="1.5" />
      <polygon points="56,64 153,64 147,82 56,82" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
      <polygon points="172,62 264,62 264,142 144,142" fill="#8E9894" stroke="#101614" strokeWidth="1.5" />
      <polygon points="163,86 264,86 264,104 157,104" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
      <line x1="176" y1="24" x2="132" y2="148" stroke="#F08C2E" strokeWidth="3" />
      <line x1="172" y1="36" x2="216" y2="36" stroke="#101614" strokeWidth="1.2" strokeDasharray="3 3" />
      <path d="M196 36 A24 24 0 0 1 182 58" fill="none" stroke="#101614" strokeWidth="1.4" />
      <line x1="158" y1="54" x2="146" y2="88" stroke="#F04A0E" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
};
