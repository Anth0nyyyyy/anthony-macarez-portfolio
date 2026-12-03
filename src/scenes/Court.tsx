// Demi-terrain de handball vu de dessus. 1 unité = 10 cm, but en haut (y = 0).
// Le viewBox recadre le terrain (200 x 140) en carré et laisse voir le but au-dessus de y = 0.
export function Court({ photo, name }: { photo: string; name: string }) {
  return (
    <svg className="court" viewBox="23 -16 154 156" preserveAspectRatio="xMidYMax meet" role="img" aria-label={`Terrain de handball : ${name} tire depuis les 9 mètres et marque.`}>
      <defs>
        <clipPath id="court-clip">
          <rect x="0" y="0" width="200" height="140" />
        </clipPath>
        <clipPath id="player-clip">
          <circle cx="62" cy="114" r="15" />
        </clipPath>
        <pattern id="net" width="2.4" height="2.4" patternUnits="userSpaceOnUse">
          <path d="M0 0L2.4 2.4M2.4 0L0 2.4" className="court__net-mesh" />
        </pattern>
      </defs>

      <rect x="0" y="0" width="200" height="140" className="court__floor" />
      <path d="M 25 0 A 60 60 0 0 0 85 60 L 115 60 A 60 60 0 0 0 175 0 Z" className="court__zone" />

      <g className="court__lines" clipPath="url(#court-clip)">
        <path d="M 25 0 A 60 60 0 0 0 85 60 L 115 60 A 60 60 0 0 0 175 0" />
        <path d="M -5 0 A 90 90 0 0 0 85 90 L 115 90 A 90 90 0 0 0 205 0" className="court__dashed" />
        <path d="M 97 70 L 103 70" />
      </g>

      <rect x="85" y="-9" width="30" height="9" fill="url(#net)" className="court__goal" />

      <g className="court__defense">
        <circle cx="80" cy="80" r="5" />
        <circle cx="102" cy="72" r="5" />
        <circle cx="126" cy="82" r="5" />
        <circle cx="146" cy="70" r="5" />
      </g>
      <circle cx="91" cy="12" r="5" className="court__keeper" />

      <path d="M 70 100 Q 80 48 108 -4" className="court__shot" />
      <circle cx="108" cy="-4.5" r="3" className="court__ball" />

      <circle cx="62" cy="114" r="16.5" className="court__player-ring" />
      <image href={photo} x="47" y="99" width="30" height="30" clipPath="url(#player-clip)" preserveAspectRatio="xMidYMid slice" />
    </svg>
  );
}
