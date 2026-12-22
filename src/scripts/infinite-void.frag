#version 300 es
// Décor du « Vide infini » : l'œil de Gojo, et dans sa pupille un trou noir.
// Quand uZoom grandit, la pupille remplit l'écran : la caméra passe d'un monde à l'autre sans coupure.
precision highp float;

uniform vec2 uRes;
uniform float uTime;
uniform float uOpen; // paupière : 0 fermée, 1 ouverte
uniform float uZoom; // grossissement de l'œil
uniform float uDist; // distance de la caméra au trou noir (rayon de l'horizon = 1)
uniform float uWarp; // traînées de lumière pendant le plongeon
out vec4 color;

const float DISC_IN = 2.3;
const float DISC_OUT = 8.5;

mat2 rot(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c, -s, s, c);
}
float hash(vec3 p) {
  p = fract(p * .1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float noise(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3. - 2. * f);
  vec2 k = vec2(0, 1);
  return mix(
    mix(mix(hash(i), hash(i + k.yxx), f.x), mix(hash(i + k.xyx), hash(i + k.yyx), f.x), f.y),
    mix(mix(hash(i + k.xxy), hash(i + k.yxy), f.x), mix(hash(i + k.xyy), hash(i + k.yyy), f.x), f.y), f.z);
}
float fbm(vec3 p) {
  float s = 0., a = .5;
  // toujours 4, mais le compilateur l'ignore : sinon Direct3D déroule la boucle partout et met des secondes
  float octaves = min(uRes.x, 4.);
  for (float i = 0.; i < octaves; i++) {
    s += a * noise(p);
    p = p * 2.03 + 7.1;
    a *= .5;
  }
  return s;
}

// ---- Le vide ----

vec3 sky(vec3 d) {
  vec3 c = vec3(0);
  for (float k = 50.; k < 160.; k += 45.) {
    vec3 g = d * k, id = floor(g);
    float h = hash(id + k);
    if (h < .94) continue;
    float r = length(fract(g) - .5 - .25 * (vec3(hash(id + 3.), hash(id + 5.), hash(id + 9.)) - .5));
    c += mix(vec3(.55, .75, 1), vec3(1, .85, 1), hash(id + 1.)) * pow(max(0., 1. - r * 2.4), 3.) * 2.2;
  }
  float n = fbm(d * 2.2 + 3.), m = fbm(d * 3.1 + 11.);
  c += vec3(.05, .16, .6) * pow(n, 3.) * 1.5;
  c += vec3(.5, .1, .65) * pow(m, 4.) * 1.7;
  return c;
}

// Disque de matière : le centre tourne plus vite que le bord, ce qui étire la matière en filaments.
vec4 disc(vec3 p, vec3 v) {
  float r = length(p.xz);
  if (r < DISC_IN || r > DISC_OUT) return vec4(0);
  vec2 d = rot(5. * pow(r, -1.5) * (uTime + 4.)) * p.xz / r;
  float cloud = fbm(vec3(d * 2., r * 1.6));
  float thread = fbm(vec3(d * 1.4, r * 9.));
  float dens = smoothstep(DISC_IN, DISC_IN + .5, r) * smoothstep(DISC_OUT, 3.5, r);
  dens *= smoothstep(.22, .75, cloud * .55 + thread * .6);
  float x = (r - DISC_IN) / (DISC_OUT - DISC_IN);
  vec3 c = mix(vec3(.95, 1.1, 1.3), vec3(.2, .6, 1.4), smoothstep(0., .25, x));
  c = mix(c, vec3(.65, .28, 1.5), smoothstep(.22, .6, x));
  c = mix(c, vec3(1., .2, .8), smoothstep(.6, 1., x));
  // le côté qui vient vers nous brille plus
  float beam = 1. + .4 * dot(vec3(-p.z, 0, p.x) / r, normalize(v));
  return vec4(c * beam * beam * (.55 + .9 * thread) * (1. + .7 * exp(-(r - DISC_IN) * 1.4)), clamp(dens * 1.5, 0., .96));
}

vec3 voidScene(vec2 q) {
  vec3 col = vec3(0);
  float rr = length(q);
  if (uWarp > 0.) {
    float a = atan(q.y, q.x) / 6.28318 * 260.;
    float id = floor(a), h = hash(vec3(id, 1, 4)), z = fract(h * 9. + uTime * (.9 + h));
    float head = z * z * 1.6;
    float streak = smoothstep(head - .5 * z, head, rr) * smoothstep(head + .02, head, rr);
    vec3 tint = mix(vec3(.35, .7, 1.4), vec3(1.2, .45, 1.3), step(.7, hash(vec3(id, 7, 2))));
    col += tint * streak * (1. - abs(fract(a) - .5) * 2.) * smoothstep(.02, .3, rr) * step(.35, h) * uWarp * 1.6;
  }

  q *= rot(.3);
  float az = uTime * .07, el = .17;
  vec3 ro = uDist * vec3(sin(az) * cos(el), sin(el), -cos(az) * cos(el));
  vec3 f = normalize(-ro), r = normalize(cross(vec3(0, 1, 0), f)), u = cross(f, r);
  vec3 v = normalize(f * 1.15 + q.x * r + q.y * u), p = ro;

  // Le rayon de lumière est dévié par la masse : c'est ce qui replie le disque autour de l'horizon.
  vec3 cr = cross(p, v);
  float h2 = dot(cr, cr), seen = 1.;
  bool fell = false;
  for (int i = 0; i < 110; i++) {
    float r2 = dot(p, p), l = sqrt(r2);
    if (l < 1.) { fell = true; break; }
    if (l > DISC_OUT * 1.3 && dot(p, v) > 0.) break;
    float dt = .1 * l;
    v -= 1.5 * h2 * p / (r2 * r2 * l) * dt;
    vec3 n = p + v * dt;
    if (n.y * p.y < 0.) {
      vec4 m = disc(mix(p, n, p.y / (p.y - n.y)), v);
      col += seen * m.rgb * m.a;
      seen *= 1. - m.a;
      if (seen < .03) break;
    }
    p = n;
  }
  if (!fell) col += seen * sky(normalize(v));
  return col;
}

// ---- L'œil ---- (repère centré sur la pupille)

float lower(float x) { float u = min(abs(x) / .52, 1.); return -.15 * (1. - u * u) + .07 * x; }
float upper(float x) {
  float u = min(abs(x) / .52, 1.);
  return mix(lower(x), .165 * pow(1. - u * u, .7) + .07 * x, uOpen);
}
// un cil : trait courbe qui s'affine vers la pointe
float lash(vec2 e, vec2 a, vec2 dir, float len, float bend) {
  float h = clamp(dot(e - a, dir) / len, 0., 1.);
  vec2 c = a + dir * len * h + vec2(dir.y, -dir.x) * bend * h * h;
  return smoothstep(.0055 * (1. - h) + .0012, 0., length(e - c));
}

vec3 iris(vec2 e, float d) {
  vec2 dir = e / max(d, 1e-4);
  float x = d / .185;
  float fib = fbm(vec3(dir * 9., d * 7. + 2.)), fine = noise(vec3(dir * 34., d * 16.));
  vec3 c = mix(vec3(.7, .97, 1.15), vec3(.1, .6, 1.2), smoothstep(.25, .62, x));
  c = mix(c, vec3(.02, .16, .62), smoothstep(.55, .98, x));
  c *= .45 + 1.1 * fib + .35 * fine;
  // éclats clairs, comme un ciel pris dans du cristal
  c += vec3(.55, .85, 1.) * pow(fbm(vec3(e * 24., uTime * .25)), 3.) * 2.4 * smoothstep(1., .5, x);
  return c * smoothstep(1.02, .93, x);
}

// renvoie la couleur, et dans hole la part du pixel qui donne sur le vide
vec3 eyeScene(vec2 q, out float hole) {
  vec2 e = q / uZoom;
  float px = 1.5 / (min(uRes.x, uRes.y) * uZoom);
  float d = length(e), pupil = mix(.085, .052, uOpen);
  float up = upper(e.x), lo = lower(e.x);
  float inside = smoothstep(-px, px, e.y - lo) * smoothstep(-px, px, up - e.y) * step(abs(e.x), .52);
  // au repos la pupille est noire : le vide s'y allume pendant le plongeon
  float black = 1. - smoothstep(pupil * .94, pupil, d);
  hole = black * inside * smoothstep(1.15, 2.5, uZoom);
  vec3 col = vec3(0);

  if (inside > 0.) {
    float shade = smoothstep(-.01, .13, up - e.y) * smoothstep(.55, .12, abs(e.x));
    col = mix(vec3(.36, .45, .58) * shade, iris(e, d) * (.3 + .7 * shade), smoothstep(.188, .182, d));
    col += vec3(.02, .15, .4) * smoothstep(.32, .18, d) * shade;
    col *= 1. - black;
    // reflets
    col += .95 * smoothstep(.026, .018, length((e - vec2(-.07, .068)) * vec2(1, 1.25))) * uOpen;
    col += .4 * smoothstep(.011, .006, length(e - vec2(.082, -.062))) * uOpen;
    col *= inside;
  }
  if (inside < 1. && uZoom < 12.) {
    // la peau reste dans l'ombre, à peine éclairée par l'iris
    float off = max(max(e.y - up, lo - e.y), 0.);
    vec3 skin = vec3(.012, .014, .022) + vec3(.02, .1, .2) * exp(-off * 11.) * exp(-e.x * e.x * 5.) * uOpen;
    skin += vec3(.1, .15, .22) * smoothstep(.007, .0, abs(e.y - up - .05 - .03 * uOpen)) * smoothstep(.5, .1, abs(e.x));
    col += skin * (1. - inside);
  }
  if (uZoom < 12. && e.y > lo - .06 && e.y < up + .16) {
    // cils blancs
    float w = 0.;
    for (float i = 0.; i < 34.; i++) {
      float x = mix(-.98, .98, i / 33.) * .52, k = x / .52, j = hash(vec3(i, 2, 8));
      vec2 dir = normalize(vec2(k * 1.1 + (j - .5) * .3, mix(-.55, 1., uOpen)));
      w = max(w, lash(e, vec2(x, upper(x)), dir, .06 + .035 * abs(k) + .03 * j, k * .03));
      w = max(w, .55 * lash(e, vec2(x, lower(x)), normalize(vec2(k * .9 + (j - .5) * .4, -1.)), .022 + .018 * j, -k * .01));
    }
    w = max(w, smoothstep(.009 * (1. - .6 * abs(e.x) / .52), 0., abs(e.y - up)) * step(abs(e.x), .52));
    col = mix(col, vec3(.8, .9, 1.) * (.5 + .5 * uOpen), w * .92);
  }
  return col;
}

void main() {
  vec2 q = (gl_FragCoord.xy - .5 * uRes) / min(uRes.x, uRes.y);
  // une fois la pupille plus grande que l'écran, il ne reste que le vide
  vec3 c = vec3(0);
  float hole = 1.;
  if (.052 * uZoom * .94 < length(.5 * uRes) / min(uRes.x, uRes.y)) c = eyeScene(q, hole);
  if (hole > 0.) c += voidScene(q) * hole;
  c = 1. - exp(-1.5 * c);
  c *= 1. - .35 * dot(q, q);
  color = vec4(c + (hash(vec3(gl_FragCoord.xy, 1)) - .5) / 128., 1); // grain contre les bandes de dégradé
}
