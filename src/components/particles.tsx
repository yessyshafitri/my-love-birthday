const EMOJIS = ["❤️", "🌹", "💖", "🌹", "💕", "🌹"];

export function Particles() {
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {Array.from({ length: 16 }, (_, i) => (
        <span
          key={i}
          className="particle"
          style={{ left: `${(i * 6.2 + 2) % 94}%`, "--dur": `${12 + (i % 5) * 2.5}s`, "--delay": `-${(i * 1.7) % 14}s` } as React.CSSProperties}
        >
          {EMOJIS[i % EMOJIS.length]}
        </span>
      ))}
    </div>
  );
}
