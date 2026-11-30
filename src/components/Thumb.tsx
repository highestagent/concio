import type {Figure} from '../data/types';
import {Icon} from './Icon';
import {BIOLOGY_ART} from './thumbs/biology';
import {EARTH_ART} from './thumbs/earth';
import {ENGINEERING_ART} from './thumbs/engineering';
import {MATH_ART} from './thumbs/math';
import {PHYSICS_ART} from './thumbs/physics';

/** Line-drawn plate thumbnails for the verified figures; snapshots for generated ones. */
export function Thumb({figure, lazy = false}: {figure: Figure; lazy?: boolean}) {
  if (figure.thumbnail) {
    return (
      <img
        src={figure.thumbnail}
        alt=""
        width={320}
        height={168}
        loading={lazy ? 'lazy' : undefined}
        className="thumb__img"
      />
    );
  }
  const art = ART[figure.id];
  if (art)
    return (
      <svg viewBox="0 0 320 168" width="100%" height="100%" aria-hidden="true">
        {art}
      </svg>
    );
  return (
    <span className="thumb__empty" aria-hidden="true">
      <Icon name="cube" size={28} strokeWidth={1.5} />
    </span>
  );
}

const ART: Record<string, React.ReactNode> = {
  water: (
    <>
      <g strokeLinecap="round">
        <line x1="160" y1="76" x2="112" y2="112" stroke="#8E9894" strokeWidth="9" />
        <line x1="160" y1="76" x2="208" y2="112" stroke="#8E9894" strokeWidth="9" />
      </g>
      <circle cx="112" cy="112" r="18" fill="#fff" stroke="#46514D" strokeWidth="1.5" />
      <circle cx="208" cy="112" r="18" fill="#fff" stroke="#46514D" strokeWidth="1.5" />
      <circle cx="160" cy="76" r="27" fill="#E5483B" stroke="#9C2A1F" strokeWidth="1.5" />
    </>
  ),
  methane: (
    <>
      <g stroke="#B7BDBA" strokeWidth="1.2" strokeDasharray="4 4">
        <line x1="160" y1="30" x2="108" y2="124" />
        <line x1="160" y1="30" x2="214" y2="120" />
        <line x1="160" y1="30" x2="166" y2="142" />
        <line x1="108" y1="124" x2="214" y2="120" />
        <line x1="108" y1="124" x2="166" y2="142" />
        <line x1="214" y1="120" x2="166" y2="142" />
      </g>
      <g stroke="#8E9894" strokeWidth="7" strokeLinecap="round">
        <line x1="160" y1="88" x2="160" y2="30" />
        <line x1="160" y1="88" x2="108" y2="124" />
        <line x1="160" y1="88" x2="214" y2="120" />
        <line x1="160" y1="88" x2="166" y2="142" />
      </g>
      <g fill="#fff" stroke="#46514D" strokeWidth="1.5">
        <circle cx="160" cy="30" r="14" />
        <circle cx="108" cy="124" r="14" />
        <circle cx="214" cy="120" r="14" />
        <circle cx="166" cy="142" r="14" />
      </g>
      <circle cx="160" cy="88" r="21" fill="#3D4643" />
    </>
  ),
  benzene: (
    <>
      <polygon
        points="160,28 208.5,56 208.5,112 160,140 111.5,112 111.5,56"
        fill="none"
        stroke="#101614"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <circle cx="160" cy="84" r="30" fill="none" stroke="#7D8BD6" strokeWidth="6" opacity="0.6" />
      <g fill="#3D4643">
        {[
          [160, 28],
          [208.5, 56],
          [208.5, 112],
          [160, 140],
          [111.5, 112],
          [111.5, 56],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="6" />
        ))}
      </g>
    </>
  ),
  nacl: (
    <>
      <g stroke="#8E9894" strokeWidth="2">
        <line x1="100" y1="44" x2="220" y2="44" />
        <line x1="100" y1="84" x2="220" y2="84" />
        <line x1="100" y1="124" x2="220" y2="124" />
        <line x1="100" y1="44" x2="100" y2="124" />
        <line x1="140" y1="44" x2="140" y2="124" />
        <line x1="180" y1="44" x2="180" y2="124" />
        <line x1="220" y1="44" x2="220" y2="124" />
      </g>
      <g fill="#4DAA57" stroke="#2C6B33" strokeWidth="1.5">
        {[
          [100, 44],
          [180, 44],
          [140, 84],
          [220, 84],
          [100, 124],
          [180, 124],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="13" />
        ))}
      </g>
      <g fill="#8E5BD0" stroke="#5A3590" strokeWidth="1.5">
        {[
          [140, 44],
          [220, 44],
          [100, 84],
          [180, 84],
          [140, 124],
          [220, 124],
        ].map(([x, y]) => (
          <circle key={`${x}-${y}`} cx={x} cy={y} r="8" />
        ))}
      </g>
    </>
  ),
  dna: (
    <>
      <g strokeWidth="5">
        <line x1="70" y1="54" x2="70" y2="114" stroke="#D9534F" />
        <line x1="100" y1="44" x2="100" y2="124" stroke="#3B6FD9" />
        <line x1="130" y1="54" x2="130" y2="114" stroke="#F0AD4E" />
        <line x1="190" y1="54" x2="190" y2="114" stroke="#4FAE5C" />
        <line x1="220" y1="44" x2="220" y2="124" stroke="#D9534F" />
        <line x1="250" y1="54" x2="250" y2="114" stroke="#3B6FD9" />
      </g>
      <path d="M40 84 C 80 24, 120 24, 160 84 S 240 144, 280 84" fill="none" stroke="#46514D" strokeWidth="6" strokeLinecap="round" />
      <path d="M40 84 C 80 144, 120 144, 160 84 S 240 24, 280 84" fill="none" stroke="#7A8581" strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  orbitals: (
    <>
      <line x1="60" y1="84" x2="260" y2="84" stroke="#5F6A66" strokeWidth="1" strokeDasharray="4 4" />
      <line x1="160" y1="16" x2="160" y2="152" stroke="#5F6A66" strokeWidth="1" strokeDasharray="4 4" />
      <ellipse cx="116" cy="84" rx="42" ry="24" fill="#3B6FD9" fillOpacity="0.85" />
      <ellipse cx="204" cy="84" rx="42" ry="24" fill="#3B6FD9" fillOpacity="0.32" />
      <ellipse cx="160" cy="44" rx="22" ry="38" fill="#4FAE5C" fillOpacity="0.8" />
      <ellipse cx="160" cy="124" rx="22" ry="38" fill="#4FAE5C" fillOpacity="0.3" />
      <circle cx="160" cy="84" r="5" fill="#101614" />
    </>
  ),
  ...BIOLOGY_ART,
  ...PHYSICS_ART,
  ...EARTH_ART,
  ...ENGINEERING_ART,
  ...MATH_ART,
};
