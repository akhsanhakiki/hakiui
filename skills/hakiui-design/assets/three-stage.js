/**
 * A three.js stage for showing one product: renderer, soft-box light, glass, contact shadow, stills.
 * Plain ES module, no framework, tested with three 0.186. Copy it into the project and change it freely.
 * How to use it well: ../references/product-3d.md
 *
 *   const stage = createStage(container, { fov: 30 });
 *   if (!stage) return;                      // no WebGL: keep the poster on screen
 *   stage.scene.add(mesh);
 *   stage.addUpdate((dt) => moved);          // return true while something still moves
 *   stage.invalidate();                      // after any change
 *   stage.dispose();
 *
 * Glass: `mesh.material = glass({ tint, thickness, roughness })`
 *   Reads as glass on a transparent canvas, over a light or a dark page: a clear wall with no
 *   veil, dark where the wall turns away, a thin bright rim, narrow vertical softbox glints and
 *   the sharp part of the studio reflections.
 *   - tint: colour of the glass, white is clear.
 *   - thickness: 0 thin sheet, 1 heavy; widens and deepens the dark edge.
 *   - roughness: 0 polished; widens and softens the glints.
 *   - onDark: true when a dark page sits behind the canvas (or call material.userData.setOnDark).
 *   - glints: strength of the vertical glints.
 *   - transmission: false (default) needs NO transmission pass: what is behind shows through by
 *     alpha blending, without bending. It costs two draws per mesh (back then front faces), so it
 *     suits phones. true bends what is behind it inside the WebGL scene (never the HTML page);
 *     that renders all opaque objects a second time into an offscreen buffer every drawn frame.
 *   The glass writes no depth in the default mode. Use one mesh per glass body.
 *
 * Light: `createKeyLight(stage, object)` throws the shadow, `createContactShadow(stage)` darkens the ground under the foot.
 *
 * A poster already inside the container (`img` or `picture`) stays until the first
 * frame is drawn, and comes back when the context is lost, in print and on dispose.
 *
 * Nothing is drawn unless invalidate() was called or an update reports movement,
 * and nothing runs while the container is off screen or the tab is hidden.
 */
import * as THREE from "three";

/**
 * @typedef {object} StageOptions
 * @property {number} [fov] vertical field of view in degrees
 * @property {number} [exposure]
 * @property {number} [maxPixelRatio] capped at 2
 * @property {boolean} [reducedMotion] force the setting instead of reading the media query
 * @property {string} [label] accessible name of the canvas
 * @property {(reason: "no-webgl" | "context-lost") => void} [onFallback] show the poster
 * @property {() => void} [onRestore] the context came back, hide the poster
 */

/** @param {HTMLElement} container @param {StageOptions} [options] */
export function createStage(container, options = {}) {
  const { fov = 30, exposure = 1, maxPixelRatio = 2, label = "", onFallback, onRestore } = options;

  const canvas = document.createElement("canvas");
  /** @type {THREE.WebGLRenderer} */
  let renderer;
  try {
    // Probe first: three logs an error of its own when it cannot get a context.
    const context = canvas.getContext("webgl2", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "high-performance" });
    if (!context) throw new Error("WebGL 2 is not available");
    renderer = new THREE.WebGLRenderer({ canvas, context, antialias: true, alpha: true });
  } catch {
    onFallback?.("no-webgl");
    return null;
  }

  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = exposure;
  renderer.setClearColor(0x000000, 0);
  renderer.transmissionResolutionScale = 0.75;
  renderer.info.autoReset = false;

  const wasStatic = getComputedStyle(container).position === "static";
  if (wasStatic) container.style.position = "relative";
  Object.assign(canvas.style, { position: "absolute", inset: "0", width: "100%", height: "100%", display: "block" });
  if (label) { canvas.setAttribute("role", "img"); canvas.setAttribute("aria-label", label); }
  else canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(fov, 1, 0.1, 500);
  const size = { width: 1, height: 1, pixelRatio: 1 };

  /** @type {Array<(dt: number, time: number) => boolean | void>} */
  const updates = [];
  /** @type {Array<() => void>} */
  const beforeRender = [];
  /** @type {Array<() => void>} */
  const afterRender = [];
  /** @type {Array<() => void>} */
  const resizers = [];
  /** @type {Array<() => void>} */
  const restorers = [];
  /** @type {Array<() => void>} */
  const cleanups = [];
  /** @type {Set<{ dispose(): void }>} */
  const owned = new Set();

  let frame = 0;
  let previous = 0;
  let dirty = true;
  let onScreen = true;
  let lost = false;
  let disposed = false;
  let ratioCap = Math.min(maxPixelRatio, 2);

  const canRun = () => !disposed && !lost && onScreen && !document.hidden;

  function schedule() {
    if (!frame && canRun()) frame = requestAnimationFrame(tick);
  }

  function invalidate() {
    dirty = true;
    schedule();
  }

  /* ---- the poster that was in the container ------------------------------ */

  const posters = /** @type {HTMLElement[]} */ (Array.from(container.querySelectorAll(":scope > img, :scope > picture")));
  let posterHidden = false;
  /** @param {boolean} hidden */
  function hidePoster(hidden) {
    posterHidden = hidden;
    for (const poster of posters) poster.style.visibility = hidden ? "hidden" : "";
  }

  function draw() {
    renderer.info.reset();
    for (const fn of beforeRender) fn();
    renderer.render(scene, camera);
    for (const fn of afterRender) fn();
    // updates are registered once the scene is built, so this is a real first frame
    if (!posterHidden && updates.length) hidePoster(true);
  }

  /** @param {number} now */
  function tick(now) {
    frame = 0;
    if (!canRun()) return;
    const dt = previous ? Math.min((now - previous) / 1000, 0.05) : 1 / 60;
    previous = now;
    let moving = false;
    for (const fn of updates) if (fn(dt, now / 1000)) moving = true;
    if (moving || dirty) { dirty = false; draw(); }
    if (moving || dirty) schedule();
    else previous = 0;
  }

  function pause() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    previous = 0;
  }

  /**
   * Add an event listener that dispose() removes.
   * @param {EventTarget} target @param {string} type @param {any} fn @param {AddEventListenerOptions} [opts]
   */
  function listen(target, type, fn, opts) {
    target.addEventListener(type, fn, opts);
    cleanups.push(() => target.removeEventListener(type, fn, opts));
  }

  function resize() {
    const width = Math.max(1, container.clientWidth);
    const height = Math.max(1, container.clientHeight);
    const pixelRatio = Math.min(window.devicePixelRatio || 1, ratioCap);
    if (width === size.width && height === size.height && pixelRatio === size.pixelRatio) return;
    Object.assign(size, { width, height, pixelRatio });
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    for (const fn of resizers) fn();
    // Resizing clears the canvas, so draw in this same frame to avoid a flash.
    if (canRun()) { dirty = false; draw(); schedule(); } else dirty = true;
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(container);
  const viewObserver = new IntersectionObserver((entries) => {
    onScreen = entries[entries.length - 1].isIntersecting;
    if (onScreen) invalidate(); else pause();
  });
  viewObserver.observe(container);
  listen(window, "resize", resize);
  listen(document, "visibilitychange", () => (document.hidden ? pause() : invalidate()));

  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  let reducedMotion = options.reducedMotion ?? media.matches;
  listen(media, "change", () => {
    reducedMotion = options.reducedMotion ?? media.matches;
    invalidate();
  });

  listen(canvas, "webglcontextlost", (/** @type {Event} */ event) => {
    event.preventDefault();
    lost = true;
    pause();
    canvas.style.visibility = "hidden";
    hidePoster(false);
    onFallback?.("context-lost");
  });
  listen(canvas, "webglcontextrestored", () => {
    lost = false;
    canvas.style.visibility = "";
    buildStudio(); // render targets do not survive a lost context
    for (const fn of restorers) fn();
    invalidate();
    onRestore?.();
  });

  // In print the poster is shown, if there is one.
  listen(window, "beforeprint", () => { if (posters.length) { canvas.style.visibility = "hidden"; hidePoster(false); } });
  listen(window, "afterprint", () => { if (!lost) { canvas.style.visibility = ""; invalidate(); } });

  /* ---- studio light: an environment built from glowing panels ---------- */

  /** @type {THREE.WebGLRenderTarget | null} */
  let environment = null;
  /** @type {StudioPanel[] | undefined} */
  let studioPanels;

  /** @param {StudioPanel[]} [panels] replace the default softboxes */
  function buildStudio(panels = studioPanels) {
    studioPanels = panels;
    environment?.dispose();
    const room = createStudioScene(panels);
    const pmrem = new THREE.PMREMGenerator(renderer);
    environment = pmrem.fromScene(room.scene, 0.015);
    scene.environment = environment.texture;
    pmrem.dispose();
    room.dispose();
    invalidate();
  }

  /* ---- transparent still ------------------------------------------------ */

  /**
   * Render a still with a transparent background, for poster.webp.
   * @param {{ width?: number, height?: number, type?: string, quality?: number }} [opts]
   * @returns {Promise<Blob>}
   */
  function snapshot({ width = size.width, height = size.height, type = "image/webp", quality = 0.92 } = {}) {
    if (disposed || lost) return Promise.reject(new Error("Stage is not available"));
    const before = { ...size };
    const apply = (/** @type {number} */ w, /** @type {number} */ h, /** @type {number} */ ratio) => {
      Object.assign(size, { width: w, height: h, pixelRatio: ratio });
      renderer.setPixelRatio(ratio);
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      for (const fn of resizers) fn();
    };
    apply(width, height, 1);
    draw();
    // toBlob copies the pixels now, so the canvas can be restored right away.
    const result = new Promise((resolve, reject) => canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Export failed"))), type, quality));
    apply(before.width, before.height, before.pixelRatio);
    draw();
    return /** @type {Promise<Blob>} */ (result);
  }

  function dispose() {
    if (disposed) return;
    disposed = true;
    pause();
    resizeObserver.disconnect();
    viewObserver.disconnect();
    for (const fn of cleanups.splice(0)) fn();
    scene.traverse((object) => {
      const mesh = /** @type {THREE.Mesh} */ (object);
      if (mesh.geometry) owned.add(mesh.geometry);
      for (const material of [mesh.material].flat()) if (material) owned.add(material);
      if (/** @type {THREE.InstancedMesh} */ (mesh).isInstancedMesh) /** @type {THREE.InstancedMesh} */ (mesh).dispose();
    });
    for (const item of [...owned]) {
      for (const value of Object.values(item)) if (value && /** @type {any} */ (value).isTexture) owned.add(/** @type {any} */ (value));
    }
    for (const item of owned) item.dispose();
    owned.clear();
    environment?.dispose();
    scene.clear();
    scene.environment = null;
    updates.length = beforeRender.length = afterRender.length = resizers.length = restorers.length = 0;
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    hidePoster(false);
    if (wasStatic) container.style.position = "";
  }

  resize();
  buildStudio();

  return {
    renderer, scene, camera, canvas, container, size,
    get reducedMotion() { return reducedMotion; },
    invalidate, listen, buildStudio, snapshot, dispose,
    /** Lower the cap while something heavy is moving, and give it back at rest. @param {number} [cap] omit to restore */
    setPixelRatioCap(cap = Math.min(maxPixelRatio, 2)) {
      if (cap === ratioCap) return;
      ratioCap = cap;
      resize();
    },
    /** Draw immediately, without waiting for a frame. Used for measuring. */
    renderNow: draw,
    /** @param {(dt: number, time: number) => boolean | void} fn */
    addUpdate: (fn) => { updates.push(fn); invalidate(); },
    /** @param {() => void} fn */
    onBeforeRender: (fn) => beforeRender.push(fn),
    /** @param {() => void} fn */
    onAfterRender: (fn) => afterRender.push(fn),
    /** @param {() => void} fn */
    onResize: (fn) => resizers.push(fn),
    /** @param {() => void} fn */
    onContextRestored: (fn) => restorers.push(fn),
    /** Register something dispose() cannot find by walking the scene. @template {{ dispose(): void }} T @param {T} item @returns {T} */
    own: (item) => { owned.add(item); return item; },
  };
}

/**
 * One softbox. `azimuth` 0 is the camera side, positive is to the right. Angles in degrees.
 * @typedef {{ azimuth: number, elevation: number, width: number, height: number, intensity: number, color?: number, soft?: number }} StudioPanel
 */

/** @type {StudioPanel[]} */
export const STUDIO_PANELS = [
  { azimuth: -38, elevation: 8, width: 26, height: 110, intensity: 2.6 }, // key strip
  { azimuth: 8, elevation: 4, width: 30, height: 90, intensity: 0.55 }, // front fill
  { azimuth: 56, elevation: 6, width: 14, height: 110, intensity: 1.7 }, // right strip
  { azimuth: 112, elevation: 12, width: 20, height: 100, intensity: 2.4 }, // right rim
  { azimuth: -118, elevation: 10, width: 30, height: 100, intensity: 0.65 }, // left rim
  { azimuth: 0, elevation: 80, width: 100, height: 45, intensity: 1.0 }, // overhead
  { azimuth: 178, elevation: 25, width: 80, height: 45, intensity: 0.9 }, // back
];

/** A grey sweep with soft-edged panels, rendered once into the environment map. @param {StudioPanel[]} [panels] */
export function createStudioScene(panels = STUDIO_PANELS) {
  const scene = new THREE.Scene();
  const disposables = /** @type {{ dispose(): void }[]} */ ([]);

  const sweep = new THREE.SphereGeometry(50, 48, 32);
  const sweepMaterial = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: "varying vec3 p; void main(){ p = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
    fragmentShader: `varying vec3 p;
      void main(){
        float h = normalize(p).y;
        vec3 floorColor = vec3(0.30, 0.265, 0.235);
        vec3 horizon = vec3(0.17, 0.17, 0.17);
        vec3 ceiling = vec3(0.55, 0.55, 0.56);
        vec3 c = h < 0.0 ? mix(horizon, floorColor, smoothstep(0.0, -0.35, h)) : mix(horizon, ceiling, smoothstep(0.05, 0.9, h));
        gl_FragColor = vec4(c, 1.0);
      }`,
  });
  disposables.push(sweep, sweepMaterial);
  scene.add(new THREE.Mesh(sweep, sweepMaterial));

  for (const panel of panels) {
    const distance = 20;
    const geometry = new THREE.PlaneGeometry(2 * distance * Math.tan(THREE.MathUtils.degToRad(panel.width / 2)), 2 * distance * Math.tan(THREE.MathUtils.degToRad(Math.min(panel.height, 150) / 2)));
    const material = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { color: { value: new THREE.Color(panel.color ?? 0xffffff).multiplyScalar(panel.intensity) }, soft: { value: panel.soft ?? 0.55 } },
      vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
      fragmentShader: `uniform vec3 color; uniform float soft; varying vec2 v;
        void main(){
          vec2 d = min(v, 1.0 - v) * 2.0;
          float a = smoothstep(0.0, soft, d.x) * smoothstep(0.0, soft * 0.6, d.y);
          gl_FragColor = vec4(color * a, 1.0);
        }`,
    });
    const mesh = new THREE.Mesh(geometry, material);
    const azimuth = THREE.MathUtils.degToRad(panel.azimuth);
    const elevation = THREE.MathUtils.degToRad(panel.elevation);
    mesh.position.set(Math.sin(azimuth) * Math.cos(elevation), Math.sin(elevation), Math.cos(azimuth) * Math.cos(elevation)).multiplyScalar(distance);
    mesh.lookAt(0, 0, 0);
    scene.add(mesh);
    disposables.push(geometry, material);
  }

  return { scene, dispose: () => disposables.forEach((d) => d.dispose()) };
}

/**
 * The shared glass recipe, described in the header.
 * @param {{ tint?: THREE.ColorRepresentation, thickness?: number, roughness?: number, onDark?: boolean, glints?: number, transmission?: boolean }} [options]
 * @returns {THREE.MeshPhysicalMaterial} `userData.setOnDark(boolean)` and `userData.setTint(colour)` change it live
 */
export function glass({ tint = 0xffffff, thickness = 0.5, roughness = 0.04, onDark = false, glints = 1, transmission = false } = {}) {
  const uniforms = {
    uGlassTint: { value: new THREE.Color() }, uGlassColour: { value: 0 }, uGlassShade: { value: new THREE.Color() },
    uGlassDark: { value: 0 }, uGlassGlint: { value: glints }, uGlassSoft: { value: 1 + roughness * 9 },
  };
  const material = new THREE.MeshPhysicalMaterial({
    color: transmission ? 0xffffff : 0x000000, // no diffuse light: only reflections
    metalness: 0, roughness, ior: 1.5, envMapIntensity: 1.4,
    transmission: transmission ? 1 : 0, thickness: thickness * 0.8,
    transparent: !transmission, depthWrite: transmission, premultipliedAlpha: !transmission,
    side: transmission ? THREE.FrontSide : THREE.DoubleSide,
  });
  const setTint = (/** @type {THREE.ColorRepresentation} */ value) => {
    const c = new THREE.Color(value);
    uniforms.uGlassColour.value = 1 - Math.min(c.r, c.g, c.b);
    if (transmission) { material.attenuationColor.copy(c); material.attenuationDistance = uniforms.uGlassColour.value > 0.01 ? 0.9 : Infinity; }
    uniforms.uGlassTint.value.copy(c).convertLinearToSRGB(); // the shader writes screen values
  };
  const setOnDark = (/** @type {boolean} */ dark) => {
    uniforms.uGlassShade.value.set(dark ? 0xc4ccd2 : 0x2e2a27).convertLinearToSRGB();
    uniforms.uGlassDark.value = (0.2 + 0.55 * thickness) * (dark ? 0.45 : 1);
  };
  setTint(tint);
  setOnDark(onDark);
  material.userData = { setTint, setOnDark };
  material.customProgramCacheKey = () => "haki-glass";
  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.fragmentShader = `uniform vec3 uGlassTint; uniform vec3 uGlassShade;
      uniform float uGlassColour; uniform float uGlassDark; uniform float uGlassGlint; uniform float uGlassSoft;
      float glassStrip(float a, float centre, float width) { float d = (a - centre) / (width * uGlassSoft); return exp(-d * d); }
      ` + shader.fragmentShader.replace("#include <dithering_fragment>", `#include <dithering_fragment>
      {
        vec3 toEye = normalize(vViewPosition);
        float facing = clamp(abs(dot(normal, toEye)), 0.0, 1.0);
        vec3 r = reflect(-toEye, normal);
        float around = atan(r.x, r.z);
        // narrow vertical softboxes, as a turned wall reflects them
        float glint = glassStrip(around, -1.62, 0.085) * 0.95 + glassStrip(around, -2.12, 0.04) * 0.6
          + glassStrip(around, 1.88, 0.06) * 0.7 + glassStrip(around, 0.6, 0.028) * 0.12 + glassStrip(around, 2.5, 0.1) * 0.35;
        glint *= (1.0 - smoothstep(0.55, 0.95, abs(r.y))) * uGlassGlint;
        vec3 spec = totalSpecular;
        #ifdef TONE_MAPPING
          spec = toneMapping(spec);
        #endif
        spec = linearToOutputTexel(vec4(spec, 1.0)).rgb;
        // the floor keeps only the bright reflections: the faint grey ones are what looks milky
        float sharp = clamp((max(spec.r, max(spec.g, spec.b)) - 0.34) * 1.5, 0.0, 1.0);
        float rim = smoothstep(0.2, 0.05, facing);
        float lit = clamp(glint + rim * 0.6 + sharp, 0.0, 1.0);
        float edge = smoothstep(0.66, 0.18, facing) * uGlassDark;
        float body = uGlassColour * (0.3 + 0.6 * (1.0 - facing));
        float alpha = clamp(edge + body + 0.012, 0.0, 1.0);
        vec3 colour = mix(uGlassShade, uGlassTint, clamp(body / alpha, 0.0, 1.0));
        vec4 clearGlass = vec4(colour * alpha * (1.0 - lit) + vec3(lit), alpha * (1.0 - lit) + lit);
        if (!gl_FrontFacing) clearGlass *= 0.5;
        #ifdef USE_TRANSMISSION
          // bent view of the scene where something is behind, clear glass where only the page is
          float behind = smoothstep(0.55, 0.98, transmitted.a);
          vec3 through = mix(gl_FragColor.rgb, uGlassShade * gl_FragColor.rgb, edge * 0.7) + vec3(glint + rim * 0.4);
          gl_FragColor = mix(clearGlass, vec4(through, 1.0), behind);
        #else
          gl_FragColor = clearGlass;
        #endif
        #ifndef OPAQUE
          gl_FragColor${transmission ? ".a" : ""} *= opacity;
        #endif
      }`);
  };
  return material;
}

/**
 * Soft contact shadow: the scene is seen from below the floor, darkened by
 * closeness to it and blurred. It is redrawn only after markDirty().
 * Draw it on a transparent plane, so it works over any backdrop.
 *
 * @param {NonNullable<ReturnType<typeof createStage>>} stage
 * With `lean` it becomes a cast shadow: every point is shifted sideways by lean x its height,
 * as a low lamp on the opposite side would throw it, and it thins out with height.
 *
 * @param {{ size?: number, height?: number, opacity?: number, blur?: number, resolution?: number, hide?: THREE.Object3D[], lean?: [number, number], y?: number }} [options]
 */
export function createContactShadow(stage, { size = 6, height = 2.5, opacity = 0.6, blur = 2.6, resolution = 256, hide = [], lean = [0, 0] } = {}) {
  const { renderer, scene } = stage;
  const group = new THREE.Group();
  const shadowPlanes = (stage.scene.userData.shadowPlanes ??= []);
  const target = stage.own(new THREE.WebGLRenderTarget(resolution, resolution, { depthBuffer: true }));
  const blurTarget = stage.own(new THREE.WebGLRenderTarget(resolution, resolution, { depthBuffer: false }));

  const geometry = stage.own(new THREE.PlaneGeometry(size, size).rotateX(Math.PI / 2));
  const material = stage.own(new THREE.MeshBasicMaterial({ map: target.texture, color: 0x000000, transparent: true, opacity, depthWrite: false, toneMapped: false }));
  const plane = new THREE.Mesh(geometry, material);
  plane.scale.y = -1;
  plane.renderOrder = -1;
  material.side = THREE.DoubleSide;
  group.add(plane);
  shadowPlanes.push(plane);

  const camera = new THREE.OrthographicCamera(-size / 2, size / 2, size / 2, -size / 2, 0, height);
  camera.rotation.x = Math.PI / 2;
  group.add(camera);
  // a leaning shadow stretches to one side, so the whole frame moves that way
  const shift = new THREE.Vector3(lean[0] * height * 0.3, 0, lean[1] * height * 0.3);
  plane.position.copy(shift);
  camera.position.copy(shift);

  const cast = lean[0] !== 0 || lean[1] !== 0;
  const depthUniforms = { uFloor: { value: 0 }, uHeight: { value: height }, uLean: { value: new THREE.Vector2(...lean) } };
  const depth = stage.own(new THREE.ShaderMaterial({
    uniforms: depthUniforms,
    vertexShader: `uniform float uFloor; uniform float uHeight; uniform vec2 uLean; varying float d;
      #include <common>
      void main(){
        #include <begin_vertex>
        vec4 world = vec4(transformed, 1.0);
        #ifdef USE_INSTANCING
          world = instanceMatrix * world;
        #endif
        world = modelMatrix * world;
        float h = world.y - uFloor;
        world.xz += uLean * h;
        gl_Position = projectionMatrix * viewMatrix * world;
        d = h / uHeight;
      }`,
    fragmentShader: cast
      ? "varying float d; void main(){ gl_FragColor = vec4(0.0, 0.0, 0.0, pow(1.0 - clamp(d * 1.15, 0.0, 1.0), 1.3)); }"
      : "varying float d; void main(){ float a = 1.0 - clamp(d, 0.0, 1.0); gl_FragColor = vec4(0.0, 0.0, 0.0, a * a * 0.85 + a * 0.15); }",
    side: THREE.DoubleSide,
  }));

  const blurMaterial = stage.own(new THREE.ShaderMaterial({
    uniforms: { map: { value: null }, step: { value: new THREE.Vector2() } },
    vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }",
    fragmentShader: `uniform sampler2D map; uniform vec2 step; varying vec2 v;
      void main(){
        vec4 s = texture2D(map, v) * 0.1633;
        s += (texture2D(map, v + step) + texture2D(map, v - step)) * 0.1531;
        s += (texture2D(map, v + step * 2.0) + texture2D(map, v - step * 2.0)) * 0.12245;
        s += (texture2D(map, v + step * 3.0) + texture2D(map, v - step * 3.0)) * 0.0918;
        s += (texture2D(map, v + step * 4.0) + texture2D(map, v - step * 4.0)) * 0.051;
        gl_FragColor = s;
      }`,
    depthTest: false,
    depthWrite: false,
  }));
  const quadGeometry = stage.own(new THREE.PlaneGeometry(2, 2));
  const quad = new THREE.Mesh(quadGeometry, blurMaterial);
  quad.frustumCulled = false;

  /** @param {THREE.WebGLRenderTarget} from @param {THREE.WebGLRenderTarget} to @param {number} x @param {number} y */
  const pass = (from, to, x, y) => {
    blurMaterial.uniforms.map.value = from.texture;
    blurMaterial.uniforms.step.value.set(x / resolution, y / resolution);
    renderer.setRenderTarget(to);
    renderer.render(quad, camera);
  };

  let dirty = true;
  stage.onContextRestored(() => { dirty = true; });
  stage.onBeforeRender(() => {
    if (!dirty || !group.visible) return;
    dirty = false;
    const hidden = [plane, ...shadowPlanes, ...hide].filter((o) => o.visible);
    for (const o of hidden) o.visible = false;
    const environment = scene.environment;
    depthUniforms.uFloor.value = group.position.y;
    scene.overrideMaterial = depth;
    renderer.setRenderTarget(target);
    renderer.render(scene, camera);
    scene.overrideMaterial = null;
    scene.environment = environment;
    for (const o of hidden) o.visible = true;
    pass(target, blurTarget, blur, 0);
    pass(blurTarget, target, 0, blur);
    pass(target, blurTarget, blur * 0.4, 0);
    pass(blurTarget, target, 0, blur * 0.4);
    renderer.setRenderTarget(null);
  });

  scene.add(group);
  return {
    group,
    markDirty: () => { dirty = true; },
    /** @param {number} value */
    setOpacity: (value) => { material.opacity = value; },
  };
}

/**
 * The one light that throws a shadow, from part to part and onto the ground.
 * It measures the object before every frame, so a shadow is never cut off with a straight edge when an
 * arm swings out, and its floor has no end. The floor shows only the shadow; the page stays visible.
 *
 * @param {NonNullable<ReturnType<typeof createStage>>} stage
 * @param {THREE.Object3D} object everything that throws a shadow; add new parts to it, not to the scene
 * @param {{ from?: [number, number, number], strength?: number, color?: THREE.ColorRepresentation, shadow?: number, softness?: number, floor?: number }} [options]
 *   from: direction the light comes from. shadow: how dark it is on the ground, 0 to 1. floor: height of the ground.
 *   A part with `userData.noShadow = true` throws none (a bulb, a glow). Clear glass throws none by itself.
 */
export function createKeyLight(stage, object, { from = [-0.55, 1, 0.65], strength = 2, color = 0xffffff, shadow = 0.28, softness = 7, floor = 0 } = {}) {
  const { renderer, scene } = stage;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  const light = new THREE.DirectionalLight(color, strength);
  light.castShadow = true;
  light.shadow.mapSize.set(1024, 1024);
  light.shadow.radius = softness;
  const material = stage.own(new THREE.ShadowMaterial({ opacity: shadow, depthWrite: false }));
  const ground = new THREE.Mesh(stage.own(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2)), material);
  ground.receiveShadow = true;
  ground.renderOrder = -2;
  (scene.userData.shadowPlanes ??= []).push(ground);
  scene.add(light, light.target, ground);

  const direction = new THREE.Vector3(...from).normalize();
  const box = new THREE.Box3();
  const ball = new THREE.Sphere();
  const last = new THREE.Sphere(new THREE.Vector3(), -1);
  const fit = () => {
    object.traverse((part) => {
      const mesh = /** @type {THREE.Mesh} */ (part);
      if (!mesh.isMesh || mesh.userData.keyLit) return;
      const first = /** @type {THREE.MeshPhysicalMaterial} */ (Array.isArray(mesh.material) ? mesh.material[0] : mesh.material);
      const clear = first?.transparent || (first?.transmission ?? 0) > 0;
      mesh.castShadow = !clear && !mesh.userData.noShadow;
      mesh.receiveShadow = !clear;
      mesh.userData.keyLit = true;
    });
    box.setFromObject(object);
    if (box.isEmpty()) return;
    box.getBoundingSphere(ball);
    const { center, radius } = ball;
    if (Math.abs(last.radius - radius) + last.center.distanceTo(center) < radius * 1e-3) return;
    last.copy(ball);
    light.target.position.copy(center);
    light.position.copy(center).addScaledVector(direction, radius * 3);
    light.target.updateMatrixWorld();
    const lens = light.shadow.camera;
    lens.left = lens.bottom = -radius * 1.1;
    lens.right = lens.top = radius * 1.1;
    lens.near = radius;
    lens.far = radius * 4 + (Math.max(0, center.y - floor) + radius) / Math.max(0.15, direction.y);
    lens.updateProjectionMatrix();
    light.shadow.normalBias = radius * 0.004;
    ground.position.set(center.x, floor, center.z);
    ground.scale.setScalar(radius * 60);
    ground.updateMatrixWorld();
  };
  stage.onBeforeRender(fit);
  return { light, ground, fit };
}

/**
 * Frame-rate independent easing towards a goal.
 * @param {number} value @param {number} goal @param {number} rate per second @param {number} dt
 */
export function damp(value, goal, rate, dt) {
  const next = goal + (value - goal) * Math.exp(-rate * dt);
  return Math.abs(next - goal) < 1e-4 ? goal : next;
}
