// Demi-terrain de handball vu de dessus. 1 unité = 10 cm, but en haut (y = 0).
// Le viewBox montre toute la largeur du terrain (200) avec une marge de chaque côté, au format 3:2.
// En "slice" calé à droite : si le cadre est plus étroit (mobile), on perd l'aile gauche, jamais le tir.
export function Court({ photo, name }: { photo: string; name: string }) {
  return (
    <svg className="court" viewBox="-8 -16 216 144" preserveAspectRatio="xMaxYMid slice" role="img" aria-label={`Terrain de handball : ${name}, ailier droit, tire depuis l'aile et marque au second poteau.`}>
      <defs>
        <clipPath id="court-clip">
          <rect x="0" y="0" width="200" height="140" />
        </clipPath>
        <clipPath id="player-clip">
          <circle cx="183" cy="42" r="15" />
        </clipPath>
        {/* Masque qui dévoile la trajectoire en pointillés du joueur vers le but (animation CSS). */}
        <mask id="shot-mask" maskUnits="userSpaceOnUse" x="-8" y="-16" width="216" height="144">
          <path d="M 167 38 Q 124 42 91 -4" pathLength={1} className="court__shot-reveal" />
        </mask>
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

      {/* Défense 0-6 glissée côté ballon ; le gardien ferme le premier poteau. */}
      <g className="court__defense">
        <circle cx="30" cy="40" r="5" />
        <circle cx="55" cy="58" r="5" />
        <circle cx="81" cy="66" r="5" />
        <circle cx="111" cy="64" r="5" />
        <circle cx="137" cy="61" r="5" />
        <circle cx="158" cy="52" r="5" />
      </g>
      <circle cx="112" cy="5" r="5" className="court__keeper" />

      <path d="M 167 38 Q 124 42 91 -4" className="court__shot" mask="url(#shot-mask)" />
      <circle cx="91" cy="-4.5" r="3" className="court__ball" />

      <g className="court__player">
        <circle cx="183" cy="42" r="16.5" className="court__player-ring" />
        <image href={photo} x="168" y="27" width="30" height="30" clipPath="url(#player-clip)" preserveAspectRatio="xMidYMid slice" />
      </g>
    </svg>
  );
}
