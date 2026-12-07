// Ballon de handball dessiné en SVG : panneaux cousus et bandes de couleur, sans marque.

const R = 48;
const NAVY = '#26324f';

// pentagone ou hexagone centré en (cx, cy)
const polygon = (cx: number, cy: number, r: number, sides: number, rot: number) =>
  Array.from({ length: sides }, (_, i) => {
    const a = rot + (i * Math.PI * 2) / sides;
    return `${(cx + Math.cos(a) * r).toFixed(1)},${(cy + Math.sin(a) * r).toFixed(1)}`;
  }).join(' ');

// couleur des bandes de chaque panneau autour du centre
const AROUND = ['#4a5d7e', '#c2a86b', '#4a5d7e', '#4a5d7e', '#c2a86b'];

export function HandBall() {
  return (
    <svg className="ball" viewBox="-50 -50 100 100">
      <defs>
        <clipPath id="ball-clip">
          <circle r={R} />
        </clipPath>
        <radialGradient id="ball-shade" cx="35%" cy="30%" r="75%">
          <stop offset="0" stopColor="#fff" stopOpacity=".25" />
          <stop offset=".55" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".55" />
        </radialGradient>
      </defs>
      <g clipPath="url(#ball-clip)">
        <circle r={R} fill="#f3f1ec" />
        {AROUND.map((color, i) => {
          const a = -Math.PI / 2 + (i * Math.PI * 2) / 5;
          const x = Math.cos(a) * 34;
          const y = Math.sin(a) * 34;
          const deg = (a * 180) / Math.PI;
          return (
            <g key={i}>
              {/* bandes obliques du panneau */}
              <g transform={`translate(${x} ${y}) rotate(${deg + 35})`} stroke={color}>
                <path d="M-14 -9H12M-12 -3H15" strokeWidth="4" />
                <path d="M-13 3H10M-9 6.5H12M-7 10H8" strokeWidth="1.5" />
              </g>
              {/* liseré rose */}
              {i % 2 === 1 && <path d={`M${x * 0.75} ${y * 0.75}L${x * 1.45} ${y * 1.45}`} stroke="#ff2f7a" strokeWidth="4" />}
              {/* couture entre le centre et le bord */}
              <path
                d={`M${Math.cos(a) * 19} ${Math.sin(a) * 19}L${Math.cos(a + 0.55) * 31} ${Math.sin(a + 0.55) * 31}L${Math.cos(a + 0.5) * R} ${Math.sin(a + 0.5) * R}M${Math.cos(a + 0.55) * 31} ${Math.sin(a + 0.55) * 31}L${Math.cos(a + 1.26) * 19} ${Math.sin(a + 1.26) * 19}`}
                fill="none"
                stroke={NAVY}
                strokeWidth="2"
              />
            </g>
          );
        })}
        <polygon points={polygon(0, 0, 19, 5, -Math.PI / 2)} fill="#f8f6f1" stroke={NAVY} strokeWidth="2.5" strokeLinejoin="round" />
        <circle r={R} fill="url(#ball-shade)" />
      </g>
    </svg>
  );
}
