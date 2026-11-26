import type {ReactNode} from 'react';

export const MATH_ART: Record<string, ReactNode> = {
  'spherical-coords': (
    <>
      <circle cx="160" cy="84" r="56" fill="#9AA3A0" fillOpacity="0.1" stroke="#46514D" strokeWidth="1.5" />
      <ellipse cx="160" cy="84" rx="56" ry="18" fill="none" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      <g stroke="#5F6A66" strokeWidth="1.4" strokeLinecap="round">
        <line x1="160" y1="18" x2="160" y2="150" />
        <line x1="92" y1="84" x2="228" y2="84" />
        <line x1="192" y1="54" x2="128" y2="114" />
      </g>
      <g stroke="#4FAE5C" strokeWidth="1.6" strokeDasharray="3 3">
        <line x1="160" y1="84" x2="196" y2="96" />
        <line x1="196" y1="96" x2="196" y2="48" />
      </g>
      <path d="M 160 56 A 28 28 0 0 1 182 64" fill="none" stroke="#3B6FD9" strokeWidth="2.2" />
      <path d="M 184 84 A 24 10 0 0 1 178 91" fill="none" stroke="#F08C2E" strokeWidth="2.2" />
      <line x1="160" y1="84" x2="196" y2="48" stroke="#D9534F" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="196" cy="48" r="5" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
    </>
  ),
  'conic-sections': (
    <>
      <g fill="#9AA3A0" fillOpacity="0.12" stroke="#46514D" strokeWidth="1.5" strokeLinejoin="round">
        <polygon points="118,22 202,22 160,84" />
        <polygon points="160,84 118,146 202,146" />
      </g>
      <ellipse cx="160" cy="36" rx="32" ry="7" fill="none" stroke="#3B6FD9" strokeWidth="2.6" />
      <ellipse
        cx="160"
        cy="58"
        rx="20"
        ry="6.5"
        transform="rotate(-18 160 58)"
        fill="none"
        stroke="#4FAE5C"
        strokeWidth="2.6"
      />
      <path d="M 128 144 Q 146 102 166 144" fill="none" stroke="#F08C2E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 184 26 Q 174 56 184 68" fill="none" stroke="#D9534F" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 184 142 Q 174 112 184 100" fill="none" stroke="#D9534F" strokeWidth="2.6" strokeLinecap="round" />
    </>
  ),
  'cross-product': (
    <>
      <polygon
        points="110,122 206,122 238,94 142,94"
        fill="#3B6FD9"
        fillOpacity="0.15"
        stroke="#46514D"
        strokeWidth="1.4"
      />
      <g stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 3">
        <polyline points="142,94 162,40 258,40 238,94" fill="none" />
        <polyline points="110,122 130,68 226,68 206,122" fill="none" />
        <line x1="130" y1="68" x2="162" y2="40" />
        <line x1="226" y1="68" x2="258" y2="40" />
      </g>
      <path d="M 138 122 A 28 14 0 0 0 130 106" fill="none" stroke="#101614" strokeWidth="1.8" />
      <g strokeWidth="2.8" strokeLinecap="round">
        <line x1="110" y1="122" x2="142" y2="94" stroke="#3B6FD9" />
        <line x1="110" y1="122" x2="206" y2="122" stroke="#4FAE5C" />
        <line x1="110" y1="122" x2="110" y2="30" stroke="#D9534F" />
        <line x1="110" y1="122" x2="130" y2="68" stroke="#F08C2E" />
      </g>
      <polygon points="110,24 105,35 115,35" fill="#D9534F" />
    </>
  ),
  'platonic-duals': (
    <>
      <g fill="none" stroke="#46514D" strokeWidth="1.5">
        <rect x="66" y="46" width="76" height="76" />
        <rect x="92" y="28" width="76" height="76" strokeDasharray="4 4" stroke="#B7BDBA" />
        <line x1="66" y1="46" x2="92" y2="28" />
        <line x1="142" y1="46" x2="168" y2="28" />
        <line x1="66" y1="122" x2="92" y2="104" strokeDasharray="4 4" stroke="#B7BDBA" />
        <line x1="142" y1="122" x2="168" y2="104" />
      </g>
      <polygon
        points="117,37 155,75 117,113 79,75"
        fill="#F08C2E"
        fillOpacity="0.28"
        stroke="#D97A3A"
        strokeWidth="2"
      />
      <g fill="#D9534F" stroke="#101614" strokeWidth="1">
        <circle cx="117" cy="37" r="4" />
        <circle cx="155" cy="75" r="4" />
        <circle cx="117" cy="113" r="4" />
        <circle cx="79" cy="75" r="4" />
      </g>
      <g fill="#4FAE5C" fillOpacity="0.32" stroke="#2C6B33" strokeWidth="1.8" strokeLinejoin="round">
        <polygon points="228,36 192,116 264,116" />
        <line x1="228" y1="36" x2="236" y2="96" />
        <line x1="192" y1="116" x2="236" y2="96" strokeDasharray="3 3" />
        <line x1="264" y1="116" x2="236" y2="96" />
      </g>
    </>
  ),
  'frenet-helix': (
    <>
      <line x1="148" y1="16" x2="148" y2="152" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      <path
        d="M 106 144 C 196 132, 196 106, 148 96 C 100 86, 100 62, 192 50 C 192 36, 128 28, 114 20"
        fill="none"
        stroke="#46514D"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <ellipse
        cx="148"
        cy="72"
        rx="42"
        ry="18"
        transform="rotate(-12 148 72)"
        fill="none"
        stroke="#F08C2E"
        strokeWidth="2"
      />
      <g strokeWidth="2.6" strokeLinecap="round">
        <line x1="184" y1="62" x2="218" y2="42" stroke="#3B6FD9" />
        <line x1="184" y1="62" x2="146" y2="68" stroke="#D9534F" />
        <line x1="184" y1="62" x2="180" y2="22" stroke="#4FAE5C" />
      </g>
      <circle cx="184" cy="62" r="5" fill="#101614" />
    </>
  ),
  'saddle-surface': (
    <>
      <g fill="none" stroke="#3B6FD9" strokeWidth="1.8">
        <path d="M 76 58 Q 160 112 244 58" />
        <path d="M 88 78 Q 160 124 232 78" />
        <path d="M 100 98 Q 160 136 220 98" />
      </g>
      <g fill="none" stroke="#4FAE5C" strokeWidth="1.8">
        <path d="M 84 114 Q 160 54 236 114" />
        <path d="M 104 128 Q 160 66 216 128" />
      </g>
      <g stroke="#F08C2E" strokeWidth="2" strokeLinecap="round">
        <line x1="94" y1="66" x2="226" y2="110" />
        <line x1="226" y1="66" x2="94" y2="110" />
      </g>
      <circle cx="160" cy="88" r="5.5" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
    </>
  ),
  'gaussian-bell': (
    <>
      <g stroke="#B7BDBA" strokeWidth="1.1">
        <line x1="56" y1="126" x2="264" y2="126" />
        <line x1="96" y1="106" x2="224" y2="146" />
        <line x1="224" y1="106" x2="96" y2="146" />
      </g>
      <path
        d="M 62 126 C 102 126, 124 28, 160 28 C 196 28, 218 126, 258 126"
        fill="#3B6FD9"
        fillOpacity="0.14"
        stroke="#3B6FD9"
        strokeWidth="2.6"
      />
      <path
        d="M 96 126 C 122 126, 134 28, 160 28 C 186 28, 198 126, 224 126"
        fill="none"
        stroke="#5F8AE0"
        strokeWidth="1.6"
      />
      <ellipse cx="160" cy="64" rx="28" ry="8" fill="none" stroke="#F08C2E" strokeWidth="2.2" />
      <ellipse cx="160" cy="112" rx="56" ry="13" fill="none" stroke="#4FAE5C" strokeWidth="2.2" />
      <circle cx="160" cy="28" r="5" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
    </>
  ),
  'volume-revolution': (
    <>
      <line x1="48" y1="84" x2="274" y2="84" stroke="#101614" strokeWidth="1.5" strokeDasharray="5 3" />
      <g fill="#3B6FD9" fillOpacity="0.16" stroke="#3B6FD9" strokeWidth="1.4">
        <ellipse cx="94" cy="84" rx="10" ry="32" />
        <ellipse cx="122" cy="84" rx="11" ry="38" />
        <ellipse cx="150" cy="84" rx="12" ry="44" />
        <ellipse cx="206" cy="84" rx="13" ry="52" />
        <ellipse cx="234" cy="84" rx="14" ry="56" />
      </g>
      <ellipse cx="178" cy="84" rx="13" ry="48" fill="#F08C2E" fillOpacity="0.48" stroke="#D97A3A" strokeWidth="2.2" />
      <ellipse cx="178" cy="84" rx="6" ry="20" fill="#46514D" fillOpacity="0.55" stroke="#101614" strokeWidth="1.2" />
      <path d="M 86 52 Q 160 36 240 28" fill="none" stroke="#3B6FD9" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 86 72 Q 160 66 240 60" fill="none" stroke="#46514D" strokeWidth="2" strokeLinecap="round" />
      <line x1="178" y1="84" x2="178" y2="36" stroke="#D9534F" strokeWidth="2.5" strokeLinecap="round" />
    </>
  ),
  'trig-helix': (
    <>
      <circle cx="72" cy="84" r="36" fill="none" stroke="#46514D" strokeWidth="2" />
      <line x1="72" y1="84" x2="108" y2="84" stroke="#B7BDBA" strokeWidth="1.2" />
      <line x1="72" y1="84" x2="94" y2="55" stroke="#D9534F" strokeWidth="2.4" strokeLinecap="round" />
      <path d="M 88 84 A 16 16 0 0 0 82 72" fill="none" stroke="#F08C2E" strokeWidth="2" />
      <circle cx="94" cy="55" r="4.5" fill="#D9534F" />
      <path
        d="M 94 55 C 122 36, 146 118, 178 118 C 210 118, 232 48, 266 56"
        fill="none"
        stroke="#F08C2E"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M 126 52 C 152 34, 178 126, 214 126 C 246 126, 264 58, 286 54"
        fill="none"
        stroke="#3B6FD9"
        strokeWidth="2"
        strokeDasharray="4 3"
      />
      <path
        d="M 126 138 C 158 148, 192 126, 224 138 C 254 148, 272 134, 286 138"
        fill="none"
        stroke="#4FAE5C"
        strokeWidth="2"
      />
    </>
  ),
  'eigenvectors-3d': (
    <>
      <circle cx="160" cy="84" r="46" fill="#9AA3A0" fillOpacity="0.14" stroke="#5F6A66" strokeWidth="1.4" />
      <ellipse cx="160" cy="84" rx="84" ry="28" fill="#3B6FD9" fillOpacity="0.18" stroke="#3B6FD9" strokeWidth="2" />
      <line x1="160" y1="84" x2="244" y2="84" stroke="#D9534F" strokeWidth="2.8" strokeLinecap="round" />
      <circle cx="206" cy="84" r="3.8" fill="#D9534F" />
      <line x1="160" y1="84" x2="160" y2="38" stroke="#B7BDBA" strokeWidth="1.6" strokeDasharray="3 3" />
      <line x1="160" y1="84" x2="160" y2="56" stroke="#4FAE5C" strokeWidth="2.8" strokeLinecap="round" />
      <line x1="160" y1="84" x2="188" y2="48" stroke="#5F6A66" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="160" y1="84" x2="212" y2="66" stroke="#F08C2E" strokeWidth="2.6" strokeLinecap="round" />
      <path d="M 180 58 A 32 32 0 0 1 192 71" fill="none" stroke="#101614" strokeWidth="1.8" />
    </>
  ),
};
