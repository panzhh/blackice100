// Small original drawings that stand in for the photographs, which are not ours to republish.
const INK = '#48414d', CREAM = '#fcf6ea', CLAY = '#b5522e', HONEY = '#ecc568', OLIVE = '#6b7341'

const DRAWINGS = {
  glasses: (
    <>
      <path d="M22 62 8 50M178 62l14-12M88 66q12-12 24 0" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
      <circle cx="55" cy="72" r="34" fill={INK} /><circle cx="145" cy="72" r="34" fill={INK} />
      <path d="M38 62q8-12 20-13M128 62q8-12 20-13" fill="none" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />
    </>
  ),
  jeep: (
    <>
      <path d="M0 118q50-14 100-4t100-6v32H0z" fill={HONEY} />
      <path d="M22 62h30l12-34h78l10 34h26v44H22z" fill={CLAY} />
      <path d="M72 38h24v24H63zM106 38h28l7 24h-35z" fill={CREAM} />
      <circle cx="60" cy="108" r="19" fill={INK} /><circle cx="145" cy="108" r="19" fill={INK} />
      <circle cx="60" cy="108" r="7" fill={CREAM} /><circle cx="145" cy="108" r="7" fill={CREAM} />
    </>
  ),
  softbox: (
    <>
      <path d="M112 30l58 16v52l-58 16z" fill={INK} /><path d="M112 30l-12 4v76l12 4z" fill={HONEY} />
      <path d="M152 100v34M134 138h36" stroke={INK} strokeWidth="6" strokeLinecap="round" />
      <path d="M92 50 66 42M90 72H62M92 94l-26 8" stroke={HONEY} strokeWidth="6" strokeLinecap="round" />
      <path d="M20 78h34v60H20z" fill={CLAY} /><path d="M20 98h34M37 78v60" stroke={CREAM} strokeWidth="5" />
    </>
  ),
  guitar: (
    <g transform="rotate(-32 100 72)">
      <path d="M112 66h74v12h-74z" fill={INK} /><path d="M182 60h18v24h-18z" fill={CLAY} />
      <path d="M36 42c18-12 34 6 48 4s24-14 34-4-4 18-4 30 14 22 4 32-20-4-34-6-30 16-48 4-18-48 0-60z" fill={CLAY} />
      <path d="M62 62v20M84 62v20" stroke={CREAM} strokeWidth="6" strokeLinecap="round" />
      <path d="M58 72h126" stroke={CREAM} strokeWidth="2" />
    </g>
  ),
  plane: (
    <>
      <path d="M14 78c0-10 12-16 30-16h92l34-30h16l-10 44c-2 8-10 12-20 12H34C20 88 14 84 14 78z" fill={CREAM} />
      <path d="M78 76h44l-34 46H70z" fill={CLAY} /><path d="M40 70h8M58 70h8M76 70h8M94 70h8M112 70h8" stroke={INK} strokeWidth="6" />
      <path d="M8 134h184" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    </>
  ),
  athlete: (
    <>
      <path d="M96 74 48 128M96 74l44 54M96 74l22-34M118 40l40-16M112 48 92 92" fill="none" stroke={INK} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="98" cy="34" r="14" fill={CLAY} /><path d="M84 32h28" stroke={INK} strokeWidth="7" />
      <circle cx="170" cy="20" r="15" fill={OLIVE} />
    </>
  ),
}

export default function WorkIcon({ name }) {
  return <svg viewBox="0 0 200 144" aria-hidden="true">{DRAWINGS[name]}</svg>
}
