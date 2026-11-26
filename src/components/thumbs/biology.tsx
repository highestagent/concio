import type {ReactNode} from 'react';

export const BIOLOGY_ART: Record<string, ReactNode> = {
  'human-heart': (
    <>
      {/* Vena cava & aortic guide */}
      <path d="M126 24 L126 58 M126 112 L126 144" stroke="#3B6FD9" strokeWidth="7" strokeLinecap="round" opacity="0.85" />
      {/* Aortic arch */}
      <path d="M168 62 C168 24, 134 22, 134 52" fill="none" stroke="#D9534F" strokeWidth="8" strokeLinecap="round" />
      <path d="M148 28 L148 16 M158 29 L162 17" stroke="#D9534F" strokeWidth="3.5" strokeLinecap="round" />
      {/* Pulmonary trunk */}
      <path d="M150 68 C150 44, 174 42, 198 46 M150 50 L114 46" fill="none" stroke="#3B6FD9" strokeWidth="6" strokeLinecap="round" />
      {/* Right side (deoxygenated) */}
      <ellipse cx="132" cy="70" rx="18" ry="15" fill="#3B6FD9" fillOpacity="0.85" stroke="#101614" strokeWidth="1.4" />
      <path d="M122 84 C118 112, 144 132, 162 138 L160 82 Z" fill="#3B6FD9" fillOpacity="0.72" stroke="#101614" strokeWidth="1.4" strokeLinejoin="round" />
      {/* Left side (oxygenated, thick ventricular wall) */}
      <ellipse cx="186" cy="70" rx="17" ry="15" fill="#D9534F" fillOpacity="0.85" stroke="#101614" strokeWidth="1.4" />
      <path d="M160 82 L162 138 C184 146, 204 114, 196 84 Z" fill="#D9534F" fillOpacity="0.85" stroke="#101614" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Septum dashed guide */}
      <line x1="160" y1="80" x2="162" y2="138" stroke="#101614" strokeWidth="2.4" strokeLinecap="round" />
    </>
  ),
  'human-brain': (
    <>
      <line x1="64" y1="84" x2="256" y2="84" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      {/* Brainstem */}
      <path d="M152 104 L148 148 L166 148 L170 104 Z" fill="#D6C3A5" stroke="#46514D" strokeWidth="1.4" />
      {/* Cerebellum */}
      <ellipse cx="192" cy="112" rx="28" ry="18" fill="#C27F72" stroke="#46514D" strokeWidth="1.4" />
      <path d="M170 108 H214 M168 114 H216 M172 120 H212" stroke="#46514D" strokeWidth="1" />
      {/* Cerebral lobes */}
      <path d="M96 84 C94 48, 124 32, 154 34 L154 84 Z" fill="#E0856B" fillOpacity="0.72" stroke="#46514D" strokeWidth="1.4" />
      <path d="M154 34 C188 32, 214 48, 216 74 L154 78 Z" fill="#DFB254" fillOpacity="0.72" stroke="#46514D" strokeWidth="1.4" />
      <path d="M216 74 C228 84, 224 102, 198 102 L192 78 Z" fill="#5C84D6" fillOpacity="0.75" stroke="#46514D" strokeWidth="1.4" />
      <path d="M118 82 C136 74, 180 76, 194 94 C178 106, 130 104, 118 82 Z" fill="#5AA67A" fillOpacity="0.82" stroke="#46514D" strokeWidth="1.4" />
      {/* Corpus callosum arch */}
      <path d="M132 76 C140 58, 178 58, 186 74" fill="none" stroke="#F2EDE2" strokeWidth="7" strokeLinecap="round" />
      <path d="M132 76 C140 58, 178 58, 186 74" fill="none" stroke="#46514D" strokeWidth="1.2" strokeLinecap="round" />
    </>
  ),
  'myelinated-neuron': (
    <>
      {/* Dendrites */}
      <g stroke="#4F84CF" strokeWidth="2.5" strokeLinecap="round" fill="none">
        <path d="M72 72 L46 46 M58 58 L42 62" />
        <path d="M68 84 L36 84" />
        <path d="M72 96 L46 122 M58 110 L42 106" />
        <path d="M84 64 L76 34" />
        <path d="M84 104 L76 134" />
      </g>
      {/* Soma & nucleus */}
      <circle cx="86" cy="84" r="20" fill="#6C9EE3" fillOpacity="0.75" stroke="#101614" strokeWidth="1.5" />
      <circle cx="86" cy="84" r="8" fill="#4B3F7A" />
      {/* Axon core */}
      <line x1="106" y1="84" x2="246" y2="84" stroke="#E0B248" strokeWidth="4.5" />
      {/* Myelin sheaths */}
      {[116, 152, 188, 224].map((x) => (
        <rect key={x} x={x} y="73" width="26" height="22" rx="8" fill="#EBE6D8" stroke="#46514D" strokeWidth="1.4" />
      ))}
      {/* Nodes of Ranvier */}
      {[147, 183, 219].map((x) => (
        <line key={x} x1={x} y1="78" x2={x} y2="90" stroke="#D9534F" strokeWidth="2.5" />
      ))}
      {/* Axon terminals */}
      <g stroke="#D97A3A" strokeWidth="2.5" strokeLinecap="round">
        <line x1="246" y1="84" x2="274" y2="60" />
        <line x1="246" y1="84" x2="278" y2="84" />
        <line x1="246" y1="84" x2="274" y2="108" />
      </g>
      {[60, 84, 108].map((y) => (
        <circle key={y} cx={y === 84 ? 280 : 276} cy={y} r="4.5" fill="#D97A3A" />
      ))}
    </>
  ),
  'animal-cell': (
    <>
      {/* Outer plasma membrane cutaway */}
      <circle cx="160" cy="84" r="64" fill="#E3BD7E" fillOpacity="0.28" stroke="#46514D" strokeWidth="2.2" />
      <circle cx="160" cy="84" r="59" fill="none" stroke="#B7BDBA" strokeWidth="1" strokeDasharray="4 4" />
      {/* Nucleus & nucleolus */}
      <circle cx="152" cy="82" r="22" fill="#6E5DC6" fillOpacity="0.82" stroke="#101614" strokeWidth="1.4" />
      <circle cx="152" cy="82" r="8" fill="#3B2D7A" />
      {/* Rough ER */}
      <path d="M124 64 C112 74, 112 94, 126 106 M116 68 C104 78, 106 98, 118 110" fill="none" stroke="#4B89C8" strokeWidth="4" strokeLinecap="round" />
      {/* Golgi */}
      <path d="M188 94 C198 88, 206 94, 210 104 M184 102 C194 96, 202 102, 206 112" fill="none" stroke="#E8A135" strokeWidth="4" strokeLinecap="round" />
      {/* Mitochondria */}
      <ellipse cx="192" cy="54" rx="14" ry="7" transform="rotate(-20 192 54)" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
      <ellipse cx="132" cy="122" rx="13" ry="6.5" transform="rotate(24 132 122)" fill="#D9534F" stroke="#101614" strokeWidth="1.2" />
      {/* Centrosome */}
      <rect x="180" y="66" width="5" height="12" rx="1.5" fill="#4FAE5C" />
      <rect x="186" y="70" width="12" height="5" rx="1.5" fill="#4FAE5C" />
    </>
  ),
  'phospholipid-bilayer': (
    <>
      <line x1="48" y1="84" x2="272" y2="84" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      {/* Tails & heads */}
      {[68, 92, 116, 204, 228, 252].map((x) => (
        <g key={x}>
          <path d={`M${x - 4} 54 L${x - 5} 78 M${x + 4} 54 L${x + 5} 78`} stroke="#D9C56B" strokeWidth="3" strokeLinecap="round" />
          <path d={`M${x - 4} 114 L${x - 5} 90 M${x + 4} 114 L${x + 5} 90`} stroke="#D9C56B" strokeWidth="3" strokeLinecap="round" />
          <circle cx={x} cy="48" r="9" fill="#E87A3A" stroke="#46514D" strokeWidth="1.2" />
          <circle cx={x} cy="120" r="9" fill="#E87A3A" stroke="#46514D" strokeWidth="1.2" />
        </g>
      ))}
      {/* Cholesterol wedges */}
      <rect x="100" y="60" width="8" height="22" rx="2" fill="#4FAE5C" stroke="#101614" strokeWidth="1" />
      <rect x="212" y="86" width="8" height="22" rx="2" fill="#4FAE5C" stroke="#101614" strokeWidth="1" />
      {/* Transmembrane channel protein */}
      <rect x="142" y="34" width="14" height="100" rx="6" fill="#3B6FD9" stroke="#101614" strokeWidth="1.3" />
      <rect x="164" y="34" width="14" height="100" rx="6" fill="#3B6FD9" stroke="#101614" strokeWidth="1.3" />
      <line x1="160" y1="26" x2="160" y2="142" stroke="#5F6A66" strokeWidth="1.2" strokeDasharray="3 3" />
    </>
  ),
  mitochondrion: (
    <>
      {/* Outer capsule */}
      <rect x="52" y="40" width="216" height="88" rx="44" fill="#C95B48" fillOpacity="0.22" stroke="#C95B48" strokeWidth="3" />
      {/* Matrix fill */}
      <rect x="64" y="52" width="192" height="64" rx="32" fill="#F0D295" fillOpacity="0.55" />
      {/* Folded cristae */}
      <path
        d="M72 84 C84 56, 94 56, 102 84 C110 112, 120 112, 128 84 C136 56, 146 56, 154 84 C162 112, 172 112, 180 84 C188 56, 198 56, 206 84 C214 112, 224 112, 232 84"
        fill="none"
        stroke="#E89B4C"
        strokeWidth="5"
        strokeLinecap="round"
      />
      {/* mtDNA rings */}
      <circle cx="106" cy="94" r="9" fill="none" stroke="#3B6FD9" strokeWidth="2.5" />
      <circle cx="212" cy="74" r="8" fill="none" stroke="#3B6FD9" strokeWidth="2.5" />
      {/* ATP synthase knobs */}
      {[128, 160, 192].map((x) => (
        <g key={x}>
          <line x1={x} y1="68" x2={x} y2="58" stroke="#5F6A66" strokeWidth="2" />
          <circle cx={x} cy="56" r="4" fill="#4FAE5C" />
        </g>
      ))}
    </>
  ),
  chloroplast: (
    <>
      {/* Double envelope */}
      <ellipse cx="160" cy="84" rx="108" ry="48" fill="#3A8248" fillOpacity="0.20" stroke="#3A8248" strokeWidth="2.8" />
      <ellipse cx="160" cy="84" rx="98" ry="40" fill="#A9DBA6" fillOpacity="0.35" stroke="#5EB86E" strokeWidth="1.8" />
      {/* Stroma lamellae */}
      <line x1="94" y1="76" x2="226" y2="76" stroke="#6EC276" strokeWidth="3.5" />
      <line x1="94" y1="92" x2="226" y2="92" stroke="#6EC276" strokeWidth="3.5" />
      {/* Grana stacks */}
      {[104, 142, 180, 218].map((x) => (
        <g key={x} fill="#286938" stroke="#101614" strokeWidth="1">
          <rect x={x - 12} y="62" width="24" height="7" rx="3" />
          <rect x={x - 12} y="72" width="24" height="7" rx="3" />
          <rect x={x - 12} y="82" width="24" height="7" rx="3" />
          <rect x={x - 12} y="92" width="24" height="7" rx="3" />
        </g>
      ))}
      {/* Starch granule */}
      <ellipse cx="122" cy="108" rx="13" ry="6.5" fill="#EBE5D0" stroke="#46514D" strokeWidth="1.2" />
    </>
  ),
  'human-eye': (
    <>
      {/* Optical axis guide */}
      <line x1="56" y1="84" x2="270" y2="84" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      {/* Optic nerve */}
      <path d="M224 84 L268 96 L268 78 L224 70 Z" fill="#E5D3A4" stroke="#46514D" strokeWidth="1.4" />
      <line x1="224" y1="80" x2="268" y2="87" stroke="#D9534F" strokeWidth="1.6" />
      {/* Outer sclera & inner retina */}
      <circle cx="164" cy="84" r="56" fill="#F0EDE4" stroke="#46514D" strokeWidth="2.2" />
      <path d="M144 34 A51 51 0 1 1 144 134" fill="none" stroke="#E6A145" strokeWidth="6" strokeLinecap="round" />
      {/* Cornea */}
      <path d="M116 48 C90 64, 90 104, 116 120" fill="#9FD6F5" fillOpacity="0.55" stroke="#46514D" strokeWidth="2" />
      {/* Iris */}
      <line x1="118" y1="52" x2="118" y2="72" stroke="#3B6FD9" strokeWidth="5.5" strokeLinecap="round" />
      <line x1="118" y1="96" x2="118" y2="116" stroke="#3B6FD9" strokeWidth="5.5" strokeLinecap="round" />
      {/* Lens */}
      <ellipse cx="134" cy="84" rx="9" ry="21" fill="#D8EEF9" stroke="#46514D" strokeWidth="1.5" />
    </>
  ),
  bacteriophage: (
    <>
      <line x1="160" y1="16" x2="160" y2="152" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      {/* Capsid icosahedron */}
      <polygon points="160,20 192,38 192,66 160,82 128,66 128,38" fill="#5C8FD6" fillOpacity="0.45" stroke="#101614" strokeWidth="1.8" strokeLinejoin="round" />
      {/* Coiled DNA */}
      <path d="M146 42 C174 42, 146 52, 174 52 C146 62, 174 62, 152 68" fill="none" stroke="#E87A3A" strokeWidth="3.2" strokeLinecap="round" />
      {/* Collar & contractile sheath */}
      <rect x="148" y="82" width="24" height="6" rx="2" fill="#8E9894" stroke="#101614" strokeWidth="1.1" />
      {[92, 100, 108, 116].map((y) => (
        <rect key={y} x="150" y={y} width="20" height="6" rx="2" fill="#4FAE5C" stroke="#101614" strokeWidth="1" />
      ))}
      {/* Baseplate */}
      <polygon points="142,126 178,126 172,133 148,133" fill="#D9534F" stroke="#101614" strokeWidth="1.3" />
      {/* Tail fibers */}
      <g fill="none" stroke="#46514D" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
        <polyline points="146,128 118,116 96,152" />
        <polyline points="152,130 132,124 118,154" />
        <polyline points="174,128 202,116 224,152" />
        <polyline points="168,130 188,124 202,154" />
      </g>
    </>
  ),
  'chemical-synapse': (
    <>
      {/* Cleft guide */}
      <line x1="68" y1="84" x2="252" y2="84" stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4" />
      {/* Presynaptic terminal bulb */}
      <path d="M138 14 L138 30 C106 36, 102 68, 114 74 L206 74 C218 68, 214 36, 182 30 L182 14" fill="#6C9EE3" fillOpacity="0.32" stroke="#46514D" strokeWidth="2" strokeLinejoin="round" />
      {/* Synaptic vesicles */}
      <circle cx="142" cy="46" r="9" fill="#F0AD4E" fillOpacity="0.85" stroke="#46514D" strokeWidth="1.2" />
      <circle cx="176" cy="52" r="9" fill="#F0AD4E" fillOpacity="0.85" stroke="#46514D" strokeWidth="1.2" />
      <circle cx="158" cy="64" r="8" fill="#F0AD4E" fillOpacity="0.85" stroke="#46514D" strokeWidth="1.2" />
      {/* Voltage-gated Ca2+ channels */}
      <rect x="104" y="54" width="12" height="7" rx="2" fill="#4FAE5C" stroke="#101614" strokeWidth="1.1" />
      <rect x="204" y="54" width="12" height="7" rx="2" fill="#4FAE5C" stroke="#101614" strokeWidth="1.1" />
      {/* Neurotransmitters in cleft */}
      {[
        [136, 82],
        [154, 86],
        [170, 81],
        [186, 87],
        [146, 92],
      ].map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.2" fill="#D9534F" />
      ))}
      {/* Postsynaptic membrane & receptors */}
      <path d="M96 106 C116 98, 204 98, 224 106 L224 148 L96 148 Z" fill="#8E9894" fillOpacity="0.38" stroke="#46514D" strokeWidth="2" strokeLinejoin="round" />
      {[124, 154, 184].map((x) => (
        <rect key={x} x={x} y="94" width="12" height="16" rx="3" fill="#8E5BD0" stroke="#101614" strokeWidth="1.2" />
      ))}
    </>
  ),
};
