import type {ReactNode} from 'react';

export const PHYSICS_ART: Record<string, ReactNode> = {
  'em-wave': (
    <>
      <line x1="32" y1="84" x2="288" y2="84" stroke="#46514D" strokeWidth="2" />
      <polygon points="288,84 278,79 278,89" fill="#46514D" />
      <g stroke="#3B6FD9" strokeWidth="1.5" opacity="0.75">
        <line x1="72" y1="84" x2="62" y2="96" />
        <line x1="100" y1="84" x2="86" y2="104" />
        <line x1="184" y1="84" x2="198" y2="64" />
        <line x1="212" y1="84" x2="222" y2="72" />
      </g>
      <path
        d="M44 84 C 68 128, 112 128, 144 84 S 220 40, 244 84"
        fill="none"
        stroke="#3B6FD9"
        strokeWidth="2.5"
        strokeLinecap="round"
        opacity="0.85"
      />
      <g stroke="#D9534F" strokeWidth="1.5">
        <line x1="72" y1="84" x2="72" y2="48" />
        <line x1="94" y1="84" x2="94" y2="42" />
        <line x1="116" y1="84" x2="116" y2="48" />
        <line x1="172" y1="84" x2="172" y2="120" />
        <line x1="194" y1="84" x2="194" y2="126" />
        <line x1="216" y1="84" x2="216" y2="120" />
      </g>
      <path
        d="M44 84 C 68 28, 120 28, 144 84 S 220 140, 244 84"
        fill="none"
        stroke="#D9534F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <line x1="94" y1="24" x2="256" y2="24" stroke="#4FAE5C" strokeWidth="2" />
      <circle cx="94" cy="24" r="3.5" fill="#4FAE5C" />
      <circle cx="256" cy="24" r="3.5" fill="#4FAE5C" />
      <line x1="94" y1="24" x2="94" y2="42" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="3 3" />
    </>
  ),

  'bar-magnet': (
    <>
      <g fill="none" stroke="#4FAE5C" strokeWidth="1.8">
        <path d="M214 74 C 260 22, 60 22, 106 74" />
        <path d="M214 94 C 260 146, 60 146, 106 94" />
        <path d="M218 68 C 288 8, 32 8, 102 68" strokeDasharray="5 3" opacity="0.7" />
        <path d="M218 100 C 288 160, 32 160, 102 100" strokeDasharray="5 3" opacity="0.7" />
      </g>
      <polygon points="154,35 164,31 164,39" fill="#2C6B33" />
      <polygon points="154,133 164,129 164,137" fill="#2C6B33" />
      <rect x="92" y="70" width="68" height="28" rx="2" fill="#3B6FD9" fillOpacity="0.82" stroke="#244B9E" strokeWidth="1.5" />
      <rect x="160" y="70" width="68" height="28" rx="2" fill="#D9534F" fillOpacity="0.82" stroke="#9C2A1F" strokeWidth="1.5" />
      <line x1="112" y1="84" x2="206" y2="84" stroke="#F0AD4E" strokeWidth="2.5" />
      <polygon points="212,84 202,79 202,89" fill="#F0AD4E" />
      <circle cx="160" cy="24" r="10" fill="#fff" stroke="#46514D" strokeWidth="1.5" />
      <line x1="153" y1="24" x2="167" y2="24" stroke="#D9534F" strokeWidth="2.5" strokeLinecap="round" />
      <polygon points="151,24 157,21 157,27" fill="#D9534F" />
    </>
  ),

  'lorentz-force': (
    <>
      <g stroke="#3B6FD9" strokeWidth="1.8" opacity="0.75">
        <line x1="56" y1="48" x2="262" y2="48" />
        <line x1="56" y1="106" x2="262" y2="106" />
        <line x1="56" y1="134" x2="262" y2="134" />
      </g>
      <g fill="#3B6FD9">
        <polygon points="268,48 258,44 258,52" />
        <polygon points="268,106 258,102 258,110" />
        <polygon points="268,134 258,130 258,138" />
      </g>
      <line x1="120" y1="106" x2="120" y2="26" stroke="#F0AD4E" strokeWidth="3.5" />
      <polygon points="120,18 114,30 126,30" fill="#F0AD4E" />
      <line x1="120" y1="106" x2="210" y2="144" stroke="#4FAE5C" strokeWidth="3" />
      <polygon points="218,147 205,148 210,137" fill="#4FAE5C" />
      <path d="M168 106 A 48 48 0 0 1 161 124" fill="none" stroke="#101614" strokeWidth="1.6" />
      <circle cx="120" cy="106" r="12" fill="#D9534F" stroke="#9C2A1F" strokeWidth="1.5" />
    </>
  ),

  'convex-lens': (
    <>
      <line x1="26" y1="84" x2="294" y2="84" stroke="#5F6A66" strokeWidth="1.4" strokeDasharray="4 4" />
      <ellipse cx="160" cy="84" rx="14" ry="56" fill="#6BAED6" fillOpacity="0.4" stroke="#3B6FD9" strokeWidth="1.8" />
      <circle cx="110" cy="84" r="3.5" fill="#F0AD4E" />
      <circle cx="210" cy="84" r="3.5" fill="#F0AD4E" />
      <polyline points="68,46 160,46 272,130" fill="none" stroke="#4FAE5C" strokeWidth="2" />
      <line x1="68" y1="46" x2="272" y2="130" stroke="#F0AD4E" strokeWidth="1.8" />
      <polyline points="68,46 160,130 272,130" fill="none" stroke="#8E5BD0" strokeWidth="1.8" />
      <line x1="68" y1="84" x2="68" y2="52" stroke="#3B6FD9" strokeWidth="3" />
      <polygon points="68,44 63,54 73,54" fill="#3B6FD9" />
      <line x1="272" y1="84" x2="272" y2="124" stroke="#D9534F" strokeWidth="3" />
      <polygon points="272,132 267,122 277,122" fill="#D9534F" />
    </>
  ),

  'prism-dispersion': (
    <>
      <line x1="42" y1="100" x2="128" y2="80" stroke="#46514D" strokeWidth="3" />
      <line x1="98" y1="68" x2="154" y2="92" stroke="#B7BDBA" strokeWidth="1.4" strokeDasharray="3 3" />
      <polygon
        points="160,28 100,134 220,134"
        fill="#8ECAE6"
        fillOpacity="0.35"
        stroke="#46514D"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <polyline points="128,80 192,84 276,102" fill="none" stroke="#D9534F" strokeWidth="2.4" />
      <polyline points="128,80 194,88 272,120" fill="none" stroke="#4FAE5C" strokeWidth="2.4" />
      <polyline points="128,80 197,94 260,144" fill="none" stroke="#8E5BD0" strokeWidth="2.4" />
    </>
  ),

  solenoid: (
    <>
      <path d="M84 44 C 120 12, 200 12, 236 44" fill="none" stroke="#4FAE5C" strokeWidth="1.8" />
      <path d="M84 124 C 120 156, 200 156, 236 124" fill="none" stroke="#4FAE5C" strokeWidth="1.8" />
      <polygon points="154,20 164,16 164,24" fill="#2C6B33" />
      <polygon points="154,148 164,144 164,152" fill="#2C6B33" />
      <rect x="66" y="64" width="188" height="40" rx="4" fill="#7A8581" fillOpacity="0.32" stroke="#5F6A66" strokeWidth="1.5" />
      <g stroke="#3B6FD9" strokeWidth="2">
        <line x1="78" y1="76" x2="238" y2="76" />
        <line x1="78" y1="92" x2="238" y2="92" />
      </g>
      <polygon points="246,76 236,72 236,80" fill="#3B6FD9" />
      <polygon points="246,92 236,88 236,96" fill="#3B6FD9" />
      <g fill="none" stroke="#D97A3A" strokeWidth="3.2" strokeLinecap="round">
        {[92, 114, 136, 158, 180, 202, 224].map((x) => (
          <path key={x} d={`M ${x - 8} 54 C ${x - 2} 54, ${x + 4} 114, ${x + 10} 114`} />
        ))}
      </g>
      <line x1="84" y1="114" x2="84" y2="146" stroke="#D97A3A" strokeWidth="3" />
      <line x1="234" y1="114" x2="234" y2="146" stroke="#D97A3A" strokeWidth="3" />
    </>
  ),

  'inclined-plane': (
    <>
      <polygon points="60,136 256,136 60,44" fill="#E8ECEA" stroke="#46514D" strokeWidth="2" strokeLinejoin="round" />
      <path d="M214 136 A 42 42 0 0 1 219 118" fill="none" stroke="#101614" strokeWidth="1.6" />
      <g transform="translate(154, 72) rotate(25.2)">
        <rect x="-22" y="-14" width="44" height="28" rx="2" fill="#3D4643" />
      </g>
      <line x1="160" y1="60" x2="160" y2="132" stroke="#D9534F" strokeWidth="2.8" />
      <polygon points="160,140 155,130 165,130" fill="#D9534F" />
      <line x1="160" y1="60" x2="190" y2="18" stroke="#3B6FD9" strokeWidth="2.8" />
      <polygon points="195,11 184,17 193,23" fill="#3B6FD9" />
      <line x1="160" y1="60" x2="206" y2="82" stroke="#F0AD4E" strokeWidth="2.4" />
      <polygon points="213,85 206,76 202,85" fill="#F0AD4E" />
      <line x1="154" y1="72" x2="108" y2="50" stroke="#4FAE5C" strokeWidth="2.6" />
      <polygon points="101,47 108,56 112,47" fill="#4FAE5C" />
    </>
  ),

  'simple-pendulum': (
    <>
      <rect x="112" y="18" width="96" height="8" rx="2" fill="#5F6A66" />
      <line x1="160" y1="26" x2="160" y2="136" stroke="#B7BDBA" strokeWidth="1.5" strokeDasharray="4 4" />
      <path d="M108 118 A 104 104 0 0 0 212 118" fill="none" stroke="#F0AD4E" strokeWidth="1.8" strokeDasharray="5 3" />
      <line x1="160" y1="26" x2="206" y2="114" stroke="#8E9894" strokeWidth="2.5" />
      <line x1="206" y1="114" x2="178" y2="62" stroke="#3B6FD9" strokeWidth="2.8" />
      <polygon points="174,54 174,66 184,61" fill="#3B6FD9" />
      <line x1="206" y1="114" x2="206" y2="154" stroke="#D9534F" strokeWidth="2.8" />
      <polygon points="206,161 201,151 211,151" fill="#D9534F" />
      <line x1="206" y1="114" x2="172" y2="132" stroke="#4FAE5C" strokeWidth="2.6" />
      <polygon points="165,136 176,135 171,126" fill="#4FAE5C" />
      <circle cx="160" cy="26" r="4.5" fill="#101614" />
      <circle cx="206" cy="114" r="13" fill="#3D4643" stroke="#101614" strokeWidth="1.5" />
    </>
  ),

  'standing-waves': (
    <>
      <line x1="48" y1="20" x2="48" y2="148" stroke="#3D4643" strokeWidth="4" strokeLinecap="round" />
      <line x1="272" y1="20" x2="272" y2="148" stroke="#3D4643" strokeWidth="4" strokeLinecap="round" />
      <path d="M48 36 Q 160 12 272 36" fill="none" stroke="#3B6FD9" strokeWidth="2.6" />
      <path d="M48 36 Q 160 60 272 36" fill="none" stroke="#3B6FD9" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.55" />
      <path d="M48 84 Q 104 60 160 84 T 272 84" fill="none" stroke="#4FAE5C" strokeWidth="2.6" />
      <path d="M48 84 Q 104 108 160 84 T 272 84" fill="none" stroke="#4FAE5C" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.55" />
      <path d="M48 132 Q 85.3 108 122.6 132 T 197.3 132 T 272 132" fill="none" stroke="#D9534F" strokeWidth="2.6" />
      <path d="M48 132 Q 85.3 156 122.6 132 T 197.3 132 T 272 132" fill="none" stroke="#D9534F" strokeWidth="1.6" strokeDasharray="4 3" opacity="0.55" />
      <g fill="#F0AD4E">
        <circle cx="160" cy="24" r="3.5" />
        <circle cx="104" cy="72" r="3.5" />
        <circle cx="216" cy="96" r="3.5" />
        <circle cx="85" cy="120" r="3.5" />
      </g>
      <g fill="#101614">
        <circle cx="48" cy="36" r="4" />
        <circle cx="272" cy="36" r="4" />
        <circle cx="48" cy="84" r="4" />
        <circle cx="160" cy="84" r="4" />
        <circle cx="272" cy="84" r="4" />
        <circle cx="48" cy="132" r="4" />
        <circle cx="122.6" cy="132" r="4" />
        <circle cx="197.3" cy="132" r="4" />
        <circle cx="272" cy="132" r="4" />
      </g>
    </>
  ),

  'bohr-hydrogen': (
    <>
      <circle cx="150" cy="84" r="22" fill="none" stroke="#5F6A66" strokeWidth="1.6" />
      <circle cx="150" cy="84" r="44" fill="none" stroke="#3B6FD9" strokeWidth="1.8" />
      <circle cx="150" cy="84" r="68" fill="none" stroke="#4FAE5C" strokeWidth="1.8" />
      <circle cx="150" cy="84" r="8" fill="#D9534F" stroke="#9C2A1F" strokeWidth="1.2" />
      <circle cx="114" cy="110" r="5.5" fill="#3B6FD9" stroke="#244B9E" strokeWidth="1.2" />
      <line x1="216" y1="70" x2="198" y2="74" stroke="#F0AD4E" strokeWidth="2.5" />
      <polygon points="191,75 201,69 202,78" fill="#F0AD4E" />
      <path
        d="M210 70 Q 222 52, 234 62 T 258 50 T 282 38"
        fill="none"
        stroke="#D9534F"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <polygon points="288,35 278,35 282,44" fill="#D9534F" />
    </>
  ),
};
