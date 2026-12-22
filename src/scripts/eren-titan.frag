// Décor du « Grand Terrassement » : une plaine sous l'orage, puis des rangs de titans colossaux en marche.
// (hash, noise et fbm viennent de cinema.glsl.)

uniform float uTime;
uniform float uHell; // 0 : l'orage, 1 : la marche des titans
uniform float uFlash; // lueur d'un éclair dans les nuages
uniform float uFlashX; // sa position, de gauche à droite
uniform float uWalk; // distance parcourue par les titans
uniform float uStomp; // le pied : 0 absent, 1 il couvre l'écran, 2 le décor a disparu (page visible)
uniform float uSteam; // vapeur : 1 opaque, 0 dissipée

const float FRONT = 37.; // distance du premier rang au départ
const vec2 GAP = vec2(6.4, 9.); // écart entre deux titans
const float STRIDE = 3.2; // longueur d'un pas
const vec3 SUN = vec3(.1, .16, .98);

// ---- Un titan ---- (10 de haut, tourné vers nous)

float smin(float a, float b, float k) {
  float h = max(k - abs(a - b), 0.) / k;
  return min(a, b) - h * h * k * .25;
}
// membre : de a à b, rayon r1 puis r2
float limb(vec3 p, vec3 a, vec3 b, float r1, float r2) {
  vec3 u = p - a, v = b - a;
  float h = clamp(dot(u, v) / dot(v, v), 0., 1.);
  return length(u - v * h) - mix(r1, r2, h);
}
float titan(vec3 p, float phase) {
  float side = p.x < 0. ? -1. : 1.;
  p.y -= .12 * abs(cos(phase));
  p.x -= .12 * sin(phase); // il se balance d'une jambe sur l'autre
  float w = sin(phase) * side, lift = max(cos(phase) * side, 0.);
  p.x = abs(p.x);

  vec3 hip = vec3(.72, 4.9, 0), foot = vec3(.9, .35 + lift * .8, -w * STRIDE * .5);
  vec3 knee = mix(hip, foot, .5) + vec3(.12, .1, -.3 - lift * .7);
  float d = smin(limb(p, hip, knee, .82, .52), limb(p, knee, foot, .56, .3), .3);
  d = smin(d, limb(p, foot, foot + vec3(.08, -.1, -.85), .34, .24), .2);

  // le torse : large en haut, serré à la taille
  vec3 b = p * vec3(1, 1, 1.3);
  float torso = smin(limb(b, vec3(0, 4.9, 0), vec3(0, 6., 0), .92, .72), limb(b, vec3(.3, 6.7, 0), vec3(.62, 7.35, -.1), .78, .86), .8);
  torso = smin(torso, limb(b, vec3(0, 8.5, -.1), vec3(1.35, 7.65, 0), .42, .48), .5); // trapèzes
  d = smin(d, torso, .45);

  vec3 elbow = vec3(2.02, 5.75, w * .6 + .2), hand = vec3(1.95, 3.9, w * 1.35 - .3);
  float arm = smin(length(p - vec3(1.6, 7.45, 0)) - .56, limb(p, vec3(1.65, 7.3, 0), elbow, .5, .33), .3);
  arm = smin(arm, limb(p, elbow, hand, .4, .22), .2);
  d = smin(d, min(arm, limb(p, hand, hand + vec3(-.05, -.85, -.2), .27, .15)), .25);

  // cou, crâne, mâchoire
  d = smin(d, limb(p, vec3(0, 8., 0), vec3(0, 9., -.25), .6, .46), .5);
  float head = smin(length((p - vec3(0, 9.85, -.25)) * vec3(1.12, .9, 1.)) - .72, limb(p, vec3(0, 9.4, -.55), vec3(.14, 9.15, -.68), .4, .34), .25);
  head = max(head, .2 - length(p - vec3(.27, 9.8, -.98))); // orbites
  return smin(d, head, .12);
}

// Des rangs infinis : l'espace est replié en cases, un titan par case. q et cell : sa case, pour la lumière.
float army(vec3 p, out vec3 q, out vec2 cell) {
  p.z += uWalk;
  cell.y = max(round((p.z - FRONT) / GAP.y), 0.);
  float shift = .5 * GAP.x * mod(cell.y, 2.);
  cell.x = round((p.x - shift) / GAP.x);
  q = vec3(p.x - shift - GAP.x * cell.x, p.y, p.z - FRONT - GAP.y * cell.y);
  float h = hash(vec3(cell, 3)), size = .9 + .22 * h;
  float d = titan(q / size, 3.14159 * (uWalk / STRIDE + step(.5, h)) + (h - .5) * .7) * size;
  // ne pas enjamber la case voisine, dont le titan n'est pas mesuré
  float edge = min(.5 * GAP.x - abs(q.x), q.z < 0. && cell.y == 0. ? 1e3 : .5 * GAP.y - abs(q.z));
  q /= size;
  return min(d, max(edge, 0.) + .35);
}

// ---- Le ciel ----

float glow(vec3 rd) { return exp(-max(rd.y, 0.) * 4.) * (.4 + .6 * exp(-rd.x * rd.x * 3.)); }
const vec3 EMBER = vec3(1.05, .3, .06);

vec3 sky(vec3 rd) {
  vec2 uv = rd.xz / (max(rd.y, 0.) + .14);
  float n = fbm(vec3(uv * .6, uTime * .1));
  float cloud = smoothstep(.2, .8, .45 * n + .6 * fbm(vec3(uv * 1.4 + n * 1.8 + uTime * .06, 4)));
  vec3 storm = mix(vec3(.012, .015, .02), vec3(.09, .1, .115), cloud) + vec3(.13, .115, .09) * exp(-abs(rd.y) * 10.);
  float lit = (rd.x - uFlashX) * 2.6;
  storm += uFlash * vec3(1.1, .85, .42) * cloud * cloud * exp(-lit * lit) * 1.3;
  vec3 hell = mix(vec3(.06, .01, .012), EMBER, glow(rd)) * (.35 + .95 * (1. - cloud));
  hell += vec3(1.3, .5, .12) * pow(max(dot(rd, normalize(SUN)), 0.), 60.);
  return mix(storm, hell, uHell);
}

vec3 world(vec2 q) {
  float tilt = .2 + .24 * smoothstep(8., 27., uWalk); // la caméra lève les yeux à leur approche
  vec3 rd = normalize(vec3(q.x, q.y, 1.15));
  rd.yz = mat2(cos(tilt), -sin(tilt), sin(tilt), cos(tilt)) * rd.yz;
  vec3 ro = vec3(0, .7, 0), col = sky(rd);
  vec3 haze = mix(vec3(.13, .12, .1), EMBER * .85 * glow(vec3(rd.x, 0, rd.z)), uHell); // brume au loin
  float ground = rd.y < 0. ? -ro.y / rd.y : 1e3, seen = ground;
  if (rd.y < 0.) {
    vec2 g = ro.xz + rd.xz * ground;
    vec3 dirt = vec3(.045, .035, .028) * (.5 + fbm(vec3(g * 1.3, 2))) * (1. + 2. * uFlash);
    col = mix(haze, dirt, exp(-ground * .045));
  }

  if (uHell > 0.) {
    float t = max(FRONT - uWalk - 3., .5) / rd.z, far = min(ground, 110.), d = 1.;
    if (rd.y > 0.) far = min(far, 12.2 / rd.y);
    vec3 at;
    vec2 cell;
    int steps = int(min(uRes.x, 80.)); // borne cachée au compilateur, comme dans fbm
    for (int i = 0; i < steps; i++) {
      if (t > far) break;
      d = army(ro + rd * t, at, cell);
      if (d < .002 * t) break;
      t += d * .85;
    }
    if (t < far && d < .006 * t) {
      seen = t;
      vec3 p = ro + rd * t, n = vec3(0), skip;
      vec2 c;
      // normale ; la borne cachée évite au compilateur de recopier army() quatre fois
      for (int i = int(min(uRes.x, 0.)); i < 4; i++) {
        vec3 e = .5773 * (2. * vec3(((i + 3) >> 1) & 1, (i >> 1) & 1, i & 1) - 1.);
        n += e * army(p + e * .012, skip, c);
      }
      // fibres des muscles, étirées le long du corps
      float fibre = noise(vec3(at.x * 9., at.y * 1.6, at.z * 9.) + cell.xyx * 7.);
      n = normalize(n);
      float rim = pow(clamp(1. + dot(n, rd), 0., 1.), 3.);
      vec3 body = vec3(.1, .026, .016) * (.25 + 1.3 * fibre * fibre) * (.6 + .4 * n.y);
      body += vec3(1.5, .5, .13) * rim * (.2 + .8 * smoothstep(-.4, .8, n.y)) * (.45 + .9 * fibre);
      body += vec3(.3, .07, .03) * max(-n.y, 0.) * .5;
      // la chair à vif luit entre les fibres
      body += vec3(.55, .13, .035) * pow(fibre, 4.) * (.4 + .6 * smoothstep(3., 9., at.y));
      // dents apparentes, sans lèvres
      vec2 jaw = vec2(at.x, at.y - 9.22 - at.x * at.x * .5);
      float teeth = smoothstep(.15, .11, abs(jaw.y)) * smoothstep(.42, .34, abs(jaw.x)) * step(at.z, -.6);
      teeth *= smoothstep(.0, .25, abs(fract(jaw.x * 9.) - .5)) * smoothstep(.0, .035, abs(jaw.y));
      body = mix(body, vec3(.42, .24, .13), teeth * .8);
      // yeux
      vec3 eye = vec3(abs(at.x), at.yz) - vec3(.27, 9.8, -.84);
      body += vec3(3., 1.9, .8) * smoothstep(.22, .04, length(eye));
      col = mix(haze, body, exp(-pow(t * .0165, 1.7)));
      col = mix(col, haze, .85 * exp(-p.y * 1.1)); // poussière soulevée par les pas
    }
    // nappes de vapeur entre les rangs
    float layers = min(uRes.x, 4.);
    for (float k = 0.; k < layers; k++) {
      float z = 7. + k * k * 5. + k * 7.;
      if (z > seen) break;
      vec3 p = ro + rd * z;
      float s = fbm(vec3(p.xy * .2 + vec2(k * 7., -uTime * .35), uTime * .16 + k * 3.));
      col = mix(col, haze * 1.15 + vec3(.05, .025, .015), smoothstep(.36, .85, s) * exp(-max(p.y, 0.) * .13) * .85);
    }
  }
  return col;
}

// Dessous du pied, orteils vers le haut : négatif à l'intérieur
float sole(vec2 p) {
  float d = smin(length((p - vec2(.02, -.6)) * vec2(1., .85)) - .27, length((p - vec2(-.02, .2)) * vec2(.85, 1.)) - .34, .55);
  for (float i = 0.; i < 5.; i++)
    d = min(d, length(p - vec2(-.29 + i * .15, .66 - .035 * i * i * .55)) - (.115 - .012 * i));
  return d;
}

void main() {
  vec2 q = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  vec3 c = vec3(0), steam = vec3(0);
  float a = 0., thick = 0.;
  if (uSteam > 0.) {
    // la vapeur gonfle depuis le point d'impact ; éclairée par le haut, elle prend du volume
    vec3 p = vec3(q * (2.2 + 1.6 * uSteam) - vec2(0, uTime * .3), uTime * .35);
    p = p * 1.5 + fbm(p * .8 + 5.) * .7;
    float s = fbm(p), up = fbm(p + vec3(.06, .2, 0));
    steam = mix(vec3(.2, .13, .1), vec3(.8, .72, .63), clamp(.4 + (s - up) * 1.7 + (s - .45) * 1.1, 0., 1.));
    if (uStomp < 1.5) steam *= vec3(1.15, .74, .5); // éclairée par le brasier
    float edge = mix(.95, -.1, uSteam);
    thick = smoothstep(edge - .12, edge + .16, s);
  }
  // inutile de calculer le décor là où la vapeur le cache
  if (uStomp < 1.5 && thick < .995) {
    a = 1.;
    c = world(q);
    if (uStomp > 0.) {
      float fall = uStomp * uStomp, size = mix(.4, 7., fall * fall);
      vec2 f = (q - vec2(0, mix(1.1, -.02, smoothstep(0., .5, uStomp)))) / size;
      float d = sole(f);
      c *= 1. - .8 * uStomp;
      // peau plissée, éclairée sur les bords
      vec3 skin = vec3(.11, .04, .028) * (.3 + 1.1 * noise(vec3(f * vec2(5, 14), 1))) * smoothstep(.05, -.25, d);
      skin += vec3(.95, .32, .08) * exp(d * 30.);
      c = mix(c, skin * (1. - fall * .9), smoothstep(.012, -.012, d));
    }
    c = 1. - exp(-1.7 * c);
    c *= 1. - .4 * dot(q, q);
    c += (hash(vec3(gl_FragCoord.xy, 1)) - .5) / 128.;
  }
  // la vapeur par-dessus le décor, ou seule sur la page (couleurs prémultipliées par l'opacité)
  color = vec4(c * (1. - thick) + steam * thick, a * (1. - thick) + thick);
}
