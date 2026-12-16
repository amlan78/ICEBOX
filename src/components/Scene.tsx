// Illustrated placeholder art until real photography is supplied.
const themes: Record<string, { sky: string; ground: string; accent: string }> = {
  snow: { sky: 'from-[#9cc4dd] via-[#d4e7f2] to-white', ground: '#ffffff', accent: '#5b88a8' },
  lake: { sky: 'from-[#f6b98a] via-[#8fc2df] to-[#2b6f9b]', ground: '#1f5b83', accent: '#1f4d3a' },
  forest: { sky: 'from-[#bfe3d2] via-[#7fb9a0] to-[#2f6a50]', ground: '#1f4d3a', accent: '#0f2e22' },
  aurora: { sky: 'from-[#06121f] via-[#0f3b4a] to-[#46c79a]', ground: '#06121f', accent: '#0b1d2e' },
  town: { sky: 'from-[#ffd8a8] via-[#f0a978] to-[#6d5a7a]', ground: '#3b3350', accent: '#241f33' },
}

export default function Scene({ theme, className = '', label }: { theme: string; className?: string; label?: string }) {
  const t = themes[theme] ?? themes.lake
  return (
    <div className={`relative overflow-hidden bg-gradient-to-b ${t.sky} ${className}`} role="img" aria-label={label ?? `${theme} scene illustration`}>
      <svg viewBox="0 0 400 200" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-3/5 w-full" aria-hidden>
        <path d="M0 120 L60 70 L110 110 L170 50 L240 115 L300 65 L360 105 L400 80 V200 H0Z" fill={t.accent} opacity="0.55" />
        {Array.from({ length: 14 }).map((_, i) => {
          const x = i * 30 + (i % 2 ? 8 : 0)
          const h = 40 + ((i * 37) % 30)
          return <path key={i} d={`M${x} 170 L${x + 10} ${170 - h} L${x + 20} 170Z`} fill={t.accent} />
        })}
        <rect y="165" width="400" height="35" fill={t.ground} />
      </svg>
      {theme === 'aurora' && <div className="absolute inset-x-0 top-4 h-1/3 bg-gradient-to-r from-transparent via-[#46c79a]/50 to-transparent blur-2xl" />}
    </div>
  )
}
