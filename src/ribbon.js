import { DoubleSide, Group, LinearMipmapLinearFilter, Mesh, PerspectiveCamera, PlaneGeometry, Scene, ShaderMaterial, TextureLoader, WebGLRenderer } from 'three';

// A reel of film made of real frames from the sample. It starts coiled and, as the page scrolls, unrolls flat.
const LENGTH = 44;
const COILED = 2.05;
const FLAT = 70;

const vertexShader = `
uniform float uRadius;
out float vAlong; out float vAcross; out float vDepth;
void main() {
  float angle = position.x / uRadius;
  vec3 p = vec3(uRadius * sin(angle), position.y + angle * .27, uRadius * (cos(angle) - 1.) + ${COILED});
  vAlong = position.x; vAcross = position.y; vDepth = cos(angle);
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;

const fragmentShader = `
uniform sampler2D uFrames; uniform float uOffset;
in float vAlong; in float vAcross; in float vDepth;
out vec4 color;
float box(vec2 p, vec2 half_, float r) { vec2 q = abs(p) - half_ + r; return length(max(q, 0.)) + min(max(q.x, q.y), 0.) - r; }
void main() {
  const vec2 frame = vec2(1.76, .99);
  const float pitch = 1.86;
  float along = vAlong + uOffset;
  vec2 hole = vec2((fract(along / .186) - .5) * .186, abs(vAcross) - .605);
  float edge = fwidth(vAcross);
  if (box(hole, vec2(.048, .036), .014) < 0.) discard;
  float cell = floor(along / pitch);
  vec2 p = vec2((fract(along / pitch) - .5) * pitch, vAcross);
  vec2 uv = p / frame + .5;
  vec2 scale = vec2(1. / 6., 1.) / frame;
  vec3 picture = textureGrad(uFrames, vec2((mod(cell, 6.) + clamp(uv.x, .004, .996)) / 6., uv.y),
    vec2(dFdx(vAlong), dFdx(vAcross)) * scale, vec2(dFdy(vAlong), dFdy(vAcross)) * scale).rgb;
  vec3 film = vec3(.055, .09, .105);
  vec3 c = mix(picture, film, smoothstep(-edge, edge, box(p, frame / 2., .05)));
  c *= mix(.62, 1., smoothstep(-.1, .95, vDepth));
  // The far side of the coil sinks into the background.
  if (!gl_FrontFacing) c = mix(c * .55, vec3(.02, .25, .265), .55);
  color = vec4(c, 1.);
}`;

window.createRibbon = async (canvas, { still = false } = {}) => {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'low-power' });
  const frames = await new TextureLoader().loadAsync('assets/frames.webp');
  frames.minFilter = LinearMipmapLinearFilter;
  frames.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const uniforms = { uFrames: { value: frames }, uOffset: { value: 0 }, uRadius: { value: COILED } };
  const mesh = new Mesh(new PlaneGeometry(LENGTH, 1.4, 500, 1), new ShaderMaterial({ vertexShader, fragmentShader, uniforms, side: DoubleSide, glslVersion: '300 es' }));
  mesh.frustumCulled = false;
  const reel = new Group().add(mesh);
  const scene = new Scene().add(reel);
  const camera = new PerspectiveCamera(34, 1, .1, 200);
  camera.position.z = 11;

  const pointer = { x: 0, y: 0, dx: 0, dy: 0 };
  let progress = 0, time = 0, last = 0, running = false, narrow = false;

  function draw() {
    const open = progress * progress * (3 - 2 * progress);
    const mix = (a, b) => a + (b - a) * open;
    uniforms.uRadius.value = COILED * (FLAT / COILED) ** open;
    uniforms.uOffset.value = time * .22 + progress * 3;
    reel.position.set(mix(narrow ? 0 : 2.75, 0), mix(narrow ? -1.75 : 0, 0), 0);
    reel.rotation.set(mix(.16, 0) + pointer.dy * .07, pointer.dx * .1, mix(-.2, -.045));
    reel.scale.setScalar(mix(narrow ? .72 : 1, narrow ? .9 : 1.25));
    renderer.render(scene, camera);
  }
  function tick(now) {
    if (!running) return;
    const step = Math.min(.05, (now - last) / 1000 || 0);
    last = now; time += step;
    pointer.dx += (pointer.x - pointer.dx) * Math.min(1, step * 4);
    pointer.dy += (pointer.y - pointer.dy) * Math.min(1, step * 4);
    draw();
    requestAnimationFrame(tick);
  }
  function resize() {
    const { clientWidth: width, clientHeight: height } = canvas;
    if (!width || !height) return;
    narrow = width < 900;
    renderer.setPixelRatio(Math.min(devicePixelRatio, narrow ? 1.5 : 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  resize();
  if (!still) {
    addEventListener('pointermove', (event) => { pointer.x = event.clientX / innerWidth * 2 - 1; pointer.y = event.clientY / innerHeight * 2 - 1; }, { passive: true });
    // Nothing is drawn while the reel is off screen.
    new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting === running) return;
      running = entry.isIntersecting; last = performance.now();
      if (running) requestAnimationFrame(tick);
    }).observe(canvas);
  }
  return { set: (value) => { progress = value; } };
};
