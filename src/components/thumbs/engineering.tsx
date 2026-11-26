import type {ReactNode} from 'react';

export const ENGINEERING_ART: Record<string, ReactNode> = {
  'dc-motor': (
    <>
      <g stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4">
        <line x1="92" y1="62" x2="228" y2="62" />
        <line x1="92" y1="84" x2="228" y2="84" />
        <line x1="92" y1="106" x2="228" y2="106" />
      </g>
      <rect x="46" y="42" width="42" height="84" rx="4" fill="#D9534F" stroke="#101614" strokeWidth="1.5" />
      <rect x="232" y="42" width="42" height="84" rx="4" fill="#3B6FD9" stroke="#101614" strokeWidth="1.5" />
      <polygon
        points="116,68 204,54 204,100 116,114"
        fill="none"
        stroke="#D97A3A"
        strokeWidth="5"
        strokeLinejoin="round"
      />
      <line x1="160" y1="24" x2="160" y2="144" stroke="#5F6A66" strokeWidth="4" strokeLinecap="round" />
      <path d="M148 122 A14 14 0 0 1 172 122" fill="none" stroke="#E8A838" strokeWidth="4" />
      <path d="M172 128 A14 14 0 0 1 148 128" fill="none" stroke="#E8A838" strokeWidth="4" />
      <rect x="136" y="119" width="9" height="12" rx="1.5" fill="#2E3432" />
      <rect x="175" y="119" width="9" height="12" rx="1.5" fill="#2E3432" />
      <g stroke="#4FAE5C" strokeWidth="2.5" strokeLinecap="round">
        <line x1="116" y1="114" x2="116" y2="144" />
        <polyline points="111,137 116,144 121,137" fill="none" />
        <line x1="204" y1="54" x2="204" y2="24" />
        <polyline points="199,31 204,24 209,31" fill="none" />
      </g>
    </>
  ),
  'planetary-gears': (
    <>
      <circle cx="160" cy="84" r="64" fill="none" stroke="#5F6A66" strokeWidth="6" />
      <circle cx="160" cy="84" r="57" fill="none" stroke="#46514D" strokeWidth="3" strokeDasharray="4 4" />
      <circle cx="160" cy="84" r="22" fill="#D97A3A" stroke="#101614" strokeWidth="1.5" />
      <g fill="#3B6FD9" stroke="#101614" strokeWidth="1.5">
        <circle cx="160" cy="44" r="14" />
        <circle cx="125" cy="104" r="14" />
        <circle cx="195" cy="104" r="14" />
      </g>
      <polygon
        points="160,44 125,104 195,104"
        fill="none"
        stroke="#4FAE5C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="160" cy="84" r="6" fill="#101614" />
    </>
  ),
  'warren-truss': (
    <>
      <line x1="48" y1="122" x2="272" y2="122" stroke="#8E9894" strokeWidth="5" strokeLinecap="round" />
      <g strokeWidth="3.5" strokeLinecap="round">
        <line x1="80" y1="50" x2="240" y2="50" stroke="#D9534F" />
        <line x1="54" y1="118" x2="266" y2="118" stroke="#3B6FD9" />
        <line x1="54" y1="118" x2="80" y2="50" stroke="#D9534F" />
        <line x1="80" y1="50" x2="107" y2="118" stroke="#3B6FD9" />
        <line x1="107" y1="118" x2="133" y2="50" stroke="#D9534F" />
        <line x1="133" y1="50" x2="160" y2="118" stroke="#3B6FD9" />
        <line x1="160" y1="118" x2="187" y2="50" stroke="#3B6FD9" />
        <line x1="187" y1="50" x2="213" y2="118" stroke="#D9534F" />
        <line x1="213" y1="118" x2="240" y2="50" stroke="#3B6FD9" />
        <line x1="240" y1="50" x2="266" y2="118" stroke="#D9534F" />
      </g>
      <g fill="#101614">
        {[
          [54, 118],
          [107, 118],
          [160, 118],
          [213, 118],
          [266, 118],
          [80, 50],
          [133, 50],
          [187, 50],
          [240, 50],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" />
        ))}
      </g>
      <g stroke="#F0AD4E" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <line x1="160" y1="74" x2="160" y2="110" />
        <polyline points="155,103 160,110 165,103" />
      </g>
      <g stroke="#4FAE5C" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <line x1="54" y1="152" x2="54" y2="128" />
        <polyline points="49,134 54,128 59,134" />
        <line x1="266" y1="152" x2="266" y2="128" />
        <polyline points="261,134 266,128 271,134" />
      </g>
    </>
  ),
  'four-stroke': (
    <>
      <rect x="118" y="32" width="84" height="80" fill="#9AA3A0" fillOpacity="0.2" stroke="#5F6A66" strokeWidth="2" />
      <line x1="140" y1="14" x2="140" y2="34" stroke="#3B6FD9" strokeWidth="3" />
      <line x1="132" y1="34" x2="148" y2="34" stroke="#3B6FD9" strokeWidth="3.5" strokeLinecap="round" />
      <line x1="180" y1="14" x2="180" y2="34" stroke="#D9534F" strokeWidth="3" />
      <line x1="172" y1="34" x2="188" y2="34" stroke="#D9534F" strokeWidth="3.5" strokeLinecap="round" />
      <rect x="156" y="12" width="8" height="22" fill="#8E9894" stroke="#101614" strokeWidth="1" />
      <circle cx="160" cy="39" r="4" fill="#F0AD4E" />
      <rect x="122" y="58" width="76" height="28" rx="3" fill="#9EA7A4" stroke="#46514D" strokeWidth="1.5" />
      <line x1="122" y1="64" x2="198" y2="64" stroke="#101614" strokeWidth="2" />
      <line x1="122" y1="70" x2="198" y2="70" stroke="#101614" strokeWidth="2" />
      <line x1="160" y1="76" x2="176" y2="126" stroke="#5F6A66" strokeWidth="6" strokeLinecap="round" />
      <circle cx="160" cy="136" r="18" fill="none" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="3 3" />
      <path d="M140 138 A20 20 0 0 0 172 152 L160 136 Z" fill="#46514D" />
      <circle cx="176" cy="126" r="5" fill="#8E9894" stroke="#101614" strokeWidth="1.2" />
      <circle cx="160" cy="136" r="5" fill="#101614" />
    </>
  ),
  'airfoil-lift': (
    <>
      <line x1="48" y1="92" x2="272" y2="92" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      <path d="M58 64 C 110 42, 165 44, 260 78" fill="none" stroke="#3B6FD9" strokeWidth="2" />
      <path d="M58 110 C 115 112, 175 114, 260 116" fill="none" stroke="#5FA8D3" strokeWidth="2" />
      <path
        d="M84 74 C 102 52, 164 56, 232 94 C 176 96, 108 98, 84 74 Z"
        fill="#7A8581"
        stroke="#101614"
        strokeWidth="1.8"
      />
      <path d="M126 92 A22 22 0 0 1 131 78" fill="none" stroke="#101614" strokeWidth="1.5" />
      <g strokeWidth="2.5" strokeLinecap="round" fill="none">
        <line x1="146" y1="68" x2="146" y2="20" stroke="#4FAE5C" />
        <polyline points="141,27 146,20 151,27" stroke="#4FAE5C" />
        <line x1="176" y1="84" x2="246" y2="84" stroke="#D9534F" />
        <polyline points="239,79 246,84 239,89" stroke="#D9534F" />
        <line x1="146" y1="96" x2="146" y2="146" stroke="#5F6A66" />
        <polyline points="141,139 146,146 151,139" stroke="#5F6A66" />
        <line x1="112" y1="84" x2="54" y2="84" stroke="#F0AD4E" />
        <polyline points="61,79 54,84 61,89" stroke="#F0AD4E" />
      </g>
    </>
  ),
  'cantilever-beam': (
    <>
      <rect x="44" y="28" width="28" height="112" fill="#5F6A66" stroke="#101614" strokeWidth="1.5" />
      <path d="M72 62 Q 165 64 258 84" fill="none" stroke="#3B6FD9" strokeWidth="6" />
      <path d="M72 102 Q 165 104 258 124" fill="none" stroke="#D9534F" strokeWidth="6" />
      <path d="M72 82 Q 165 84 258 104" fill="none" stroke="#7A8581" strokeWidth="28" opacity="0.45" />
      <path d="M72 82 Q 165 84 258 104" fill="none" stroke="#F0AD4E" strokeWidth="1.8" strokeDasharray="5 4" />
      <g stroke="#F0AD4E" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <line x1="258" y1="30" x2="258" y2="74" />
        <polyline points="253,67 258,74 263,67" />
      </g>
      <g stroke="#4FAE5C" strokeWidth="2.2" strokeLinecap="round" fill="none">
        <line x1="88" y1="148" x2="88" y2="114" />
        <polyline points="83,121 88,114 93,121" />
        <path d="M102 44 A22 22 0 0 0 82 64" />
        <polyline points="79,57 82,64 89,61" />
      </g>
    </>
  ),
  'centrifugal-pump': (
    <>
      <path
        d="M202 90 L202 28 L234 28 L234 94 A74 74 0 1 1 160 20 A60 60 0 0 1 202 90 Z"
        fill="#4A7C9B"
        fillOpacity="0.22"
        stroke="#46514D"
        strokeWidth="2"
      />
      <circle cx="152" cy="92" r="36" fill="none" stroke="#D99B3A" strokeWidth="2.5" />
      <circle cx="152" cy="92" r="14" fill="#3B6FD9" fillOpacity="0.3" stroke="#3B6FD9" strokeWidth="2.5" />
      <g stroke="#D99B3A" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d="M152 78 Q 168 64 182 72" />
        <path d="M164 85 Q 186 88 186 104" />
        <path d="M159 104 Q 166 122 148 128" />
        <path d="M145 104 Q 128 118 118 106" />
        <path d="M139 92 Q 120 84 122 68" />
        <path d="M144 80 Q 144 60 160 56" />
      </g>
      <g stroke="#4FAE5C" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <line x1="218" y1="74" x2="218" y2="16" />
        <polyline points="213,23 218,16 223,23" />
      </g>
    </>
  ),
  mosfet: (
    <>
      <rect x="56" y="88" width="208" height="54" rx="3" fill="#7B8694" stroke="#101614" strokeWidth="1.5" />
      <rect x="64" y="88" width="54" height="26" fill="#3B6FD9" stroke="#101614" strokeWidth="1.5" />
      <rect x="202" y="88" width="54" height="26" fill="#3B6FD9" stroke="#101614" strokeWidth="1.5" />
      <rect x="118" y="88" width="84" height="10" fill="#4FAE5C" />
      <rect x="112" y="76" width="96" height="12" fill="#F0AD4E" fillOpacity="0.8" stroke="#101614" strokeWidth="1.2" />
      <rect x="118" y="56" width="84" height="20" fill="#D9534F" stroke="#101614" strokeWidth="1.5" />
      <g stroke="#E8C547" strokeWidth="4" strokeLinecap="round">
        <line x1="91" y1="88" x2="91" y2="44" />
        <line x1="160" y1="56" x2="160" y2="26" />
        <line x1="229" y1="88" x2="229" y2="44" />
      </g>
      <g fill="#E8C547" stroke="#101614" strokeWidth="1.2">
        <circle cx="91" cy="44" r="5" />
        <circle cx="160" cy="26" r="5" />
        <circle cx="229" cy="44" r="5" />
      </g>
    </>
  ),
  'heat-exchanger': (
    <>
      <rect x="68" y="44" width="184" height="80" rx="18" fill="#7A929E" fillOpacity="0.22" stroke="#46514D" strokeWidth="2" />
      <line x1="86" y1="44" x2="86" y2="124" stroke="#46514D" strokeWidth="2.5" />
      <line x1="234" y1="44" x2="234" y2="124" stroke="#46514D" strokeWidth="2.5" />
      <g stroke="#D97A3A" strokeWidth="4">
        <line x1="82" y1="64" x2="238" y2="64" />
        <line x1="82" y1="84" x2="238" y2="84" />
        <line x1="82" y1="104" x2="238" y2="104" />
      </g>
      <g stroke="#46514D" strokeWidth="3">
        <line x1="124" y1="45" x2="124" y2="102" />
        <line x1="160" y1="66" x2="160" y2="123" />
        <line x1="196" y1="45" x2="196" y2="102" />
      </g>
      <g stroke="#D9534F" strokeWidth="2.4" strokeLinecap="round" fill="none">
        <line x1="34" y1="84" x2="64" y2="84" />
        <polyline points="57,79 64,84 57,89" />
        <line x1="256" y1="84" x2="286" y2="84" />
        <polyline points="279,79 286,84 279,89" />
      </g>
      <path
        d="M214 142 L214 112 L178 56 L142 112 L106 56 L106 26"
        fill="none"
        stroke="#3B6FD9"
        strokeWidth="2.2"
        strokeDasharray="4 3"
      />
      <polyline points="101,33 106,26 111,33" fill="none" stroke="#3B6FD9" strokeWidth="2.2" />
    </>
  ),
  'differential-gear': (
    <>
      <line x1="46" y1="84" x2="132" y2="84" stroke="#3B6FD9" strokeWidth="6" strokeLinecap="round" />
      <line x1="188" y1="84" x2="274" y2="84" stroke="#4FAE5C" strokeWidth="6" strokeLinecap="round" />
      <ellipse cx="116" cy="84" rx="14" ry="48" fill="#5F6A66" fillOpacity="0.35" stroke="#101614" strokeWidth="2" />
      <rect x="128" y="54" width="64" height="60" rx="8" fill="none" stroke="#7A8581" strokeWidth="3" />
      <line x1="160" y1="50" x2="160" y2="118" stroke="#46514D" strokeWidth="2.5" />
      <polygon points="146,56 174,56 168,70 152,70" fill="#F0AD4E" stroke="#101614" strokeWidth="1.3" />
      <polygon points="146,112 174,112 168,98 152,98" fill="#F0AD4E" stroke="#101614" strokeWidth="1.3" />
      <polygon points="130,68 144,74 144,94 130,100" fill="#3B6FD9" stroke="#101614" strokeWidth="1.3" />
      <polygon points="190,68 176,74 176,94 190,100" fill="#4FAE5C" stroke="#101614" strokeWidth="1.3" />
      <polygon points="94,132 114,132 110,118 98,118" fill="#D97A3A" stroke="#101614" strokeWidth="1.3" />
      <line x1="104" y1="132" x2="104" y2="154" stroke="#8E9894" strokeWidth="5" strokeLinecap="round" />
    </>
  ),
};
