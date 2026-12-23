// Hand-drawn decorations. Position and colour come from the class name.
const FILLED = {
  blob: ['0 0 200 180', 'M112 4c44 2 82 36 85 80 3 40-30 58-58 78-30 21-80 20-108-8C6 129-6 88 8 56 23 21 70 2 112 4z'],
  pebble: ['0 0 220 150', 'M58 18C98-6 168-4 198 30c30 33 24 82-14 104-40 23-112 18-150-6C-4 104-6 56 58 18z'],
  flower: ['0 0 120 120', 'M60 47c-14-17-14-43 0-45 16 0 15 28 6 43 12-13 36-24 45-11 8 15-17 25-36 26 18 3 41 15 32 29-11 12-32-5-41-20 6 17 4 43-12 45-16-1-14-28-6-44-10 15-31 29-41 16-8-15 14-25 34-27C22 56 0 45 9 31c10-12 37 0 51 16z'],
}
const DRAWN = {
  loops: ['0 0 190 80', 'M4 58c30 8 52-22 44-42-6-14-24-6-20 14 5 26 40 32 58 8 12-16 6-34-8-30-13 4-10 28 6 38 20 12 44-2 50-22 4-15-8-22-16-12-9 13 6 38 26 40 14 1 28-6 40-18'],
  waves: ['0 0 180 70', 'M4 18c30-18 50 14 84 2s50-14 86-6M8 36c30-18 50 14 84 2s46-14 82-6M4 54c30-18 50 14 84 2s50-14 82-4'],
  sparks: ['0 0 100 90', 'M34 14v38M15 33h38M21 20l26 26M47 20L21 46M76 50v26M63 63h26M88 12v10M83 17h10'],
}

export default function Shape({ type, className }) {
  const [viewBox, d] = FILLED[type] ?? DRAWN[type]
  return (
    <svg className={`shape ${className}`} viewBox={viewBox} aria-hidden="true">
      <path d={d} {...(FILLED[type]
        ? { fill: 'currentColor' }
        : { fill: 'none', stroke: 'currentColor', strokeWidth: 5, strokeLinecap: 'round', strokeLinejoin: 'round' })} />
    </svg>
  )
}
