#version 300 es
// En-tête commun aux shaders des easter eggs, placé devant chacun par cinema.ts.
precision highp float;

uniform vec2 uRes;
out vec4 color;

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

