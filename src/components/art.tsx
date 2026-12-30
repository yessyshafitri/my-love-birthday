// Ilustrasi SVG (amplop, kotak kado, buket mawar). Tidak bergantung pada link gambar luar.
export function Envelope() {
  return (
    <svg viewBox="0 0 240 190" className="w-full max-w-72 overflow-visible" role="img" aria-label="Amplop surat cinta merah muda">
      <rect x="10" y="40" width="220" height="140" rx="12" fill="#f79aab" />
      <rect x="34" y="52" width="172" height="100" rx="6" fill="#fffbff" />
      <path d="M10 52 L120 130 L230 52 V168 Q230 180 218 180 H22 Q10 180 10 168 Z" fill="#ffc0cb" />
      <path d="M12 176 L96 110 M228 176 L144 110" stroke="#f08ca0" strokeWidth="2" fill="none" />
      <path className="env-flap" d="M10 48 Q10 40 22 40 H218 Q230 40 230 48 L128 122 Q120 128 112 122 Z" fill="#ffaebd" />
      <g className="env-seal">
        <circle cx="120" cy="118" r="22" fill="#dc143c" />
        <path d="M120 130c-9-6-13-10-13-15a6.5 6.5 0 0 1 13-2 6.5 6.5 0 0 1 13 2c0 5-4 9-13 15z" fill="#fff" />
      </g>
    </svg>
  );
}

export function GiftBox() {
  return (
    <svg viewBox="0 0 240 230" className="w-full max-w-60 overflow-visible" role="img" aria-label="Kotak kado merah muda berpita merah">
      <ellipse cx="120" cy="218" rx="95" ry="9" fill="#920022" opacity="0.12" />
      <rect x="40" y="100" width="160" height="115" rx="10" fill="#ffc0cb" />
      <rect x="105" y="100" width="30" height="115" fill="#dc143c" />
      <g className="gift-lid">
        <rect x="28" y="72" width="184" height="36" rx="8" fill="#f79aab" />
        <rect x="103" y="72" width="34" height="36" fill="#dc143c" />
        <path d="M120 72C96 30 56 34 64 56c6 17 36 18 56 16zM120 72c24-42 64-38 56-16-6 17-36 18-56 16z" fill="#dc143c" />
        <circle cx="120" cy="70" r="13" fill="#920022" />
      </g>
    </svg>
  );
}

function Rose({ x, y, color, r = 25 }: { x: number; y: number; color: string; r?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${r / 25})`}>
      <circle r="25" fill={color} />
      <path d="M-17 -4C-14 -22 14 -22 18 -3M-15 8C-4 22 16 16 15 2M-9 -1C-7 -13 10 -12 10 0C10 9-4 11-5 2C-5-4 3-5 3 0" fill="none" stroke="#fff" strokeOpacity="0.55" strokeWidth="2.5" strokeLinecap="round" />
    </g>
  );
}

export function Bouquet() {
  return (
    <svg viewBox="0 0 240 250" className="mx-auto w-full max-w-64" role="img" aria-label="Buket bunga mawar merah dan pink">
      <g stroke="#3f7d45" strokeWidth="4" fill="none">
        <path d="M70 90L115 190M120 65V190M170 90L125 190M92 125L118 190M150 125L122 190" />
      </g>
      <g fill="#4f9a55">
        <path d="M42 112c6-26 34-22 40-8-10 18-30 20-40 8zM198 112c-6-26-34-22-40-8 10 18 30 20 40 8zM84 48c-4-22 22-28 34-14-2 18-20 24-34 14z" />
      </g>
      <Rose x={72} y={86} color="#f4728b" />
      <Rose x={120} y={60} color="#dc143c" r={30} />
      <Rose x={170} y={86} color="#f4728b" />
      <Rose x={96} y={122} color="#dc143c" r={27} />
      <Rose x={146} y={122} color="#b80f30" r={27} />
      <path d="M55 130L120 165L185 130L140 240H100Z" fill="#ffc0cb" />
      <path d="M55 130L120 165L100 240Z" fill="#ffd9df" />
      <path d="M120 188c-24-20-48-8-36 6 8 8 26 4 36-6zm0 0c24-20 48-8 36 6-8 8-26 4-36-6zm0 0l-22 40m22-40l22 40" fill="#dc143c" stroke="#dc143c" strokeWidth="6" strokeLinejoin="round" />
    </svg>
  );
}
