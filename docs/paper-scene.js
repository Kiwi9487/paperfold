// The desk: one set of paper sheets that acts out every tool as the page scrolls.
// Plain WebGL2, no library. The scene is a pure function of (scroll position, time),
// so it can be scrubbed both ways and drawn as a still for reduced motion.
(() => {
  "use strict";
  const root = document.querySelector("[data-desk]");
  if (!root) return;
  const canvas = root.querySelector("canvas");
  const beats = [...root.querySelectorAll("[data-beat]")];
  const calm = matchMedia("(prefers-reduced-motion: reduce)");
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) { root.classList.add("is-flat"); return; }

  const BG = [247 / 255, 241 / 255, 231 / 255];
  const VIEW = 3.6, FOV = 28 * Math.PI / 180, DIST = VIEW / 2 / Math.tan(FOV / 2);

  /* ---------- sheets ---------- */
  // size in desk units; an A4 page is 1 x 1.414
  const A4 = [1, 1.414];
  const sheets = [
    ["cover", A4, .5], ["chapter", A4, 0], ["math", A4, 0], ["toc", A4, 0], ["map", A4, .1], ["fern", A4, 0],
    ["sky", A4, .25], ["score", A4, 0], ["sea", [.78, 1.097], 1], ["hills", [1.097, .78], 1], ["arches", [1.097, .78], 1], ["receipt", [.44, .88], 0],
  ].map(([name, size, gloss]) => ({ name, size, gloss }));
  const [COVER, CHAPTER, MATH, TOC, MAP, FERN, SKY, SCORE, SEA, HILLS, ARCHES, RECEIPT] = sheets.keys();
  const screens = ["home-light", "password", "compress", "works"];

  // A pose: x y z, turn (rz), lean (rx), roll (ry), scale, bend, bend direction, opacity
  const P = (x, y, z, rz = 0, o = {}) => ({ x, y, z, rz, rx: 0, ry: 0, s: 1, k: 0, ka: .6, c: 0, a: 1, ...o });

  // Hero positions are fractions of the half view, so they follow the window's shape.
  const WIDE = {
    [COVER]: [.34, .30, 1.05, .13, 1.2, .16, .7], [SEA]: [.70, .47, .62, -.1, 1.28, .22, 2.2], [CHAPTER]: [.60, -.46, .8, .1, 1.22, .3, .4],
    [MAP]: [.98, -.36, .4, -.2, 1.2, .25, 2.4], [SKY]: [1.0, .80, .28, .2, 1.15, .2, .8], [HILLS]: [.10, .93, .5, -.16, 1.1, .3, 1.2],
    [FERN]: [.22, -.98, .45, -.24, 1.05, .28, .9], [RECEIPT]: [.36, -.50, 1.5, -.3, 1.05, .55, 1.57], [SCORE]: [-.40, 1.16, .3, .12, 1.05, .2, .5],
    [ARCHES]: [.76, -1.02, 1.25, .2, 1.05, .25, 1], [MATH]: [-.70, -1.42, .3, -.18, 1.05, .2, 2.2], [TOC]: [-.18, -1.36, .5, .16, 1.0, .2, .6],
  };
  const TALL = {
    [COVER]: [-.36, .46, 1, -.1, .88, .16, .7], [SEA]: [.50, .62, .7, .12, .98, .22, 2.2], [CHAPTER]: [.56, .16, .9, -.09, .8, .3, .4],
    [MAP]: [-.98, .10, .5, .2, .84, .25, 2.4], [SKY]: [1.0, 1.02, .3, -.2, .9, .2, .8], [HILLS]: [-.1, .98, .5, .1, .9, .3, 1.2],
    [FERN]: [1.25, .34, .4, .2, .8, .28, .9], [RECEIPT]: [-.12, .16, 1.4, .24, .72, .55, 1.57], [SCORE]: [-1.05, .9, .3, .24, .86, .2, .5],
    [ARCHES]: [-.9, -1.2, .5, -.14, .8, .2, 1], [MATH]: [1.2, -1.22, .4, .2, .8, .2, 2.2], [TOC]: [.3, -1.42, .3, -.1, .8, .2, .6],
  };
  const GONE = P(0, -.1, .5, 0, { s: .62, a: 0 });

  // Every key: where the sheets, the phone and the camera are. `at` is in screens of scrolling.
  function keys(asp) {
    const tall = asp < 1, hw = VIEW / 2 * asp, hh = VIEW / 2, H = tall ? TALL : WIDE;
    const ph = (x, y, rz, s = 1, z = .02) => ({ x, y, z, rz, s });
    const each = f => sheets.map((_, i) => f(i));
    const pileOrder = [TOC, MATH, SCORE, FERN, SKY, MAP, ARCHES, HILLS, RECEIPT, SEA, CHAPTER, COVER];
    const pile = i => pileOrder.indexOf(i);
    const quarter = i => i === HILLS || i === ARCHES ? Math.PI / 2 : 0; // landscape prints lie sideways in a pile
    // offsets move the whole desk beside (wide) or above (tall) the words
    const cam = (tilt, zoom = 1, turn = 0) => tall ? { tilt, zoom: zoom * .60, turn, ox: 0, oy: .30 } : { tilt, zoom: zoom * .9 * Math.min(1, asp / 1.55), turn, ox: .33, oy: 0 };
    const fan = [CHAPTER, MATH, TOC, MAP, FERN, SKY, SCORE, COVER];
    const photos = [HILLS, SEA, ARCHES, RECEIPT];
    const drawer = [SKY, SCORE, MAP, HILLS, MATH, SEA, FERN, CHAPTER, ARCHES, TOC, RECEIPT, COVER];
    const list = [
      { at: 0, cam: { tilt: 0, zoom: 1, turn: 0, ox: 0, oy: 0 }, phone: ph(tall ? 0 : hw * .4, -hh * 2.4, .2, 1.2, 1.4), screen: 0, live: 1,
        pose: each(i => { const [u, v, z, r, s, k, ka] = H[i]; return P(u * hw, v * hh, z, r, { s, k, ka }); }) },
      { at: 1, cam: cam(.16), phone: ph(0, 0, -.07, 1.42, .3), screen: 0,
        pose: each(i => {
          const under = { [MAP]: [-.95, .5, .05, .2], [SEA]: [.98, .66, .12, -.16], [SKY]: [1.28, -.12, .02, -.34], [CHAPTER]: [-.92, -.52, .13, -.13], [COVER]: [.94, -.66, .2, .13] }[i];
          return under ? P(under[0], under[1], under[2], under[3], { s: 1.05 }) : GONE;
        }) },
      { at: 2, cam: cam(.2, .98), phone: ph(-1.3, 0, .05, 1.1, .1), screen: 0,
        pose: each(i => {
          const n = fan.indexOf(i);
          if (n < 0) return P(-1.3, .1, .06, .05, { s: .6 });
          const c = n % 4, r = n >> 2;
          return P(-.27 + c * .66, r ? -.53 : .53, .05 + n * .03, (n % 3 - 1) * .03 - .01, { s: .6, k: .22, ka: .3 + n * .4 });
        }) },
      { at: 3, cam: cam(.42, .98, -.1), phone: ph(-1.28, .02, .08, 1.05, .1), screen: 0,
        pose: each(i => {
          const n = photos.indexOf(i);
          if (i === COVER) return P(.42, 0, .24, .03, { s: 1.3, c: 1.75 });
          if (n >= 0) return P([.42, .47, 1.62, 1.6][n], [.36, -.4, .74, -.42][n], [.19, .2, .3, .5][n], [.03, .0, -.2, .3][n], { s: [1.02, .8, .8, .95][n], k: n > 1 ? .4 : 0 });
          return P(.42, 0, .02 + pile(i) * .013, .03 + quarter(i), { s: 1.3 });
        }) },
      { at: 4, cam: cam(.92, .98, -.34), phone: ph(-1.25, -.1, .1, 1.0, .06), screen: 2,
        pose: each(i => P(.62, -.45, .05 + pile(i) * .118, quarter(i), { s: 1.12, k: .06 })) },
      { at: 4.75, cam: cam(.92, .98, -.34), phone: ph(-1.25, -.1, .1, 1.0, .06), screen: 2,
        pose: each(i => P(.62, -.02, .02 + pile(i) * .0125, quarter(i), { s: 1.18 })) },
      { at: 5.75, cam: cam(.5, 1.05, .14), phone: ph(-1.18, 0, -.05, 1.05, .08), screen: 1, band: 1,
        pose: each(i => P(.62, 0, .02 + pile(i) * .0125, -.06 + quarter(i), { s: 1.36 })) },
      { at: 6.75, cam: cam(.34, .96, 0), phone: ph(-1.3, 0, .05, 1.1, .06), screen: 3,
        pose: each(i => { // spread like a hand of cards
          const n = drawer.indexOf(i), t = (5.5 - n) * .138, q = quarter(i), R = 1.5 + (i === SEA ? .34 : 0);
          return P(.58 - Math.sin(t) * R, -1.45 + Math.cos(t) * R, .03 + n * .022, t + q, { s: (i === RECEIPT ? 1 : .84), k: .1, ka: t });
        }) },
    ];
    // On a phone the same scenes are packed closer together, seen from a little further away.
    if (tall) list.slice(2).forEach(b => {
      b.cam.zoom *= .86 * clamp(asp / .48, 1, 1.5); b.cam.oy = .25; b.phone.x = b.phone.x * .8; b.phone.s *= .86;
      b.pose = b.pose.map(p => ({ ...p, x: .1 + p.x * .76, y: p.y * .84, s: p.s * .82 }));
      if (b.band) b.band = .82;
    });
    return list;
  }

  /* ---------- GL ---------- */
  const DEFORM = `
    uniform mat4 uM, uVP; uniform vec2 uSize; uniform vec4 uBend; // bend, direction, curl, wrap
    vec3 bent(vec2 q){
      vec2 p=(q-.5)*uSize; vec3 r=vec3(p,0.);
      if(uBend.w>0.){ float e=abs(p.x)-uBend.w; if(e>0.) r=vec3(sign(p.x)*uBend.w,p.y,-e); return r; }
      float k=uBend.x;
      if(abs(k)>.001){ vec2 d=vec2(cos(uBend.y),sin(uBend.y)); float s=dot(p,d); r=vec3(p+d*(sin(k*s)/k-s),(1.-cos(k*s))/k); }
      if(uBend.z>0.){ // the cover lifts away from its spine
        float s=q.x*uSize.x, s0=.1*uSize.x; float u=max(s-s0,0.), kc=uBend.z;
        r=vec3(-.5*uSize.x+min(s,s0)+sin(kc*u)/kc,p.y,(1.-cos(kc*u))/kc);
      }
      return r;
    }`;
  const program = (vs, fs) => {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, vs], [gl.FRAGMENT_SHADER, fs]]) {
      const sh = gl.createShader(t); gl.shaderSource(sh, "#version 300 es\nprecision highp float;" + s); gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh));
      gl.attachShader(p, sh);
    }
    gl.bindAttribLocation(p, 0, "aQ"); gl.linkProgram(p);
    const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); }
    return { p, u };
  };
  const RECT = `float rect(vec2 q,vec2 size,float r){ vec2 d=abs((q-.5)*size)-size*.5+r; return length(max(d,0.))+min(max(d.x,d.y),0.)-r; }`;
  const depthProg = program(`in vec2 aQ; out vec2 vQ; ${DEFORM} void main(){ vQ=aQ; gl_Position=uVP*uM*vec4(bent(aQ),1.); }`,
    `in vec2 vQ; uniform vec2 uSize; uniform float uR; ${RECT} void main(){ if(uR>0.&&rect(vQ,uSize,uR)>0.) discard; }`);
  const mainProg = program(`in vec2 aQ; out vec2 vQ; out vec3 vN,vW; ${DEFORM}
    void main(){ vQ=aQ; vec3 a=bent(aQ); vec4 w=uM*vec4(a,1.); vW=w.xyz;
      vec3 dx=bent(aQ+vec2(.01,0.))-a, dy=bent(aQ+vec2(0.,.01))-a; vN=mat3(uM)*cross(dx,dy); gl_Position=uVP*w; }`,
    `in vec2 vQ; in vec3 vN,vW; out vec4 o;
    uniform sampler2D uA,uB,uShadow; uniform mat4 uLVP; uniform vec3 uL,uEye,uColor; uniform vec2 uSize,uFit; uniform float uMix,uKind,uR,uGloss,uAlpha; ${RECT}
    const vec2 D[16]=vec2[16](vec2(-.94,-.4),vec2(.95,-.77),vec2(-.09,-.93),vec2(.34,.29),vec2(-.92,.46),vec2(-.82,-.88),vec2(-.38,.28),vec2(.97,.76),vec2(.44,-.98),vec2(.54,-.47),vec2(-.26,-.42),vec2(.79,.19),vec2(-.24,1.),vec2(-.81,.91),vec2(.2,.79),vec2(.14,-.14));
    float light(vec3 n){
      vec3 s=(uLVP*vec4(vW+n*.006,1.)).xyz*.5+.5; if(s.x<0.||s.x>1.||s.y<0.||s.y>1.) return 1.;
      float a=6.283*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584)))); mat2 R=mat2(cos(a),sin(a),-sin(a),cos(a));
      float b=0.,c=0.; for(int i=0;i<16;i+=2){ float d=texture(uShadow,s.xy+R*D[i]*.022).r; if(d<s.z-.0012){b+=d;c+=1.;} }
      if(c<.5) return 1.;
      float r=clamp((s.z-b/c)*.34,.0011,.02), v=0.; for(int i=0;i<16;i++) v+=step(s.z-.0012,texture(uShadow,s.xy+R*D[i]*r).r);
      return v/16.;
    }
    void main(){
      vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; float al=uAlpha;
      if(uR>0.){ float d=rect(vQ,uSize,uR), w=fwidth(d); al*=1.-smoothstep(-w,0.,d); if(al<.01) discard; }
      vec3 c=uColor;
      if(uKind>.5){ vec2 q=(vQ-.5)*uFit+vec2(.5); if(uKind>1.5) q.y=1.-(1.-vQ.y)*uFit.y;
        vec3 t=mix(texture(uA,q).rgb,texture(uB,q).rgb,uMix);
        c=gl_FrontFacing?t:mix(vec3(.975,.95,.91),texture(uA,q,3.).rgb,.07); }
      float v=light(n), lit=dot(n,uL)/uL.z;
      if(uKind<1.5) c*=clamp(.64+.36*lit,.5,1.04);
      vec3 e=normalize(uEye-vW), h=normalize(e+normalize(uL+vec3(.25,.1,0.)));
      if(gl_FrontFacing) c+=uGloss*vec3(1.,.96,.9)*pow(max(dot(n,h),0.),46.)*.13;
      c*=mix(uKind>1.5?vec3(.86):vec3(.70,.655,.615),vec3(1.),v);
      o=vec4(c*al,al);
    }`);

  const GX = 22, GY = 28, grid = [], idx = [];
  for (let y = 0; y <= GY; y++) for (let x = 0; x <= GX; x++) grid.push(x / GX, y / GY);
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { const a = y * (GX + 1) + x; idx.push(a, a + 1, a + GX + 1, a + 1, a + GX + 2, a + GX + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);

  const SM = innerWidth < 700 ? 1024 : 2048, shadowTex = gl.createTexture(), shadowFb = gl.createFramebuffer();
  gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SM, SM);
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, shadowTex, 0); gl.bindFramebuffer(gl.FRAMEBUFFER, null);

  const aniso = gl.getExtension("EXT_texture_filter_anisotropic");
  const texture = (src, blank) => {
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(blank || [255, 251, 244, 255]));
    if (src) gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true), gl.bindTexture(gl.TEXTURE_2D, t), gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8);
    return t;
  };
  const load = url => new Promise((ok, no) => { const im = new Image(); im.decoding = "async"; im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(() => ok(im), () => ok(im)); im.onerror = no; im.src = url; });
  const white = texture(null);
  const seal = (() => { // ink seal with a lock, drawn once
    const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d");
    g.fillStyle = "#1c1f19"; g.fillRect(0, 0, 256, 256); g.strokeStyle = "#f2ac93"; g.lineWidth = 3; g.beginPath(); g.arc(128, 128, 112, 0, 7); g.stroke();
    g.strokeStyle = "#fffbf4"; g.lineWidth = 13; g.lineJoin = "round"; g.beginPath(); g.arc(128, 104, 27, Math.PI, 0); g.lineTo(155, 124); g.moveTo(101, 104); g.lineTo(101, 124); g.stroke();
    g.fillStyle = "#fffbf4"; g.beginPath(); g.roundRect ? g.roundRect(82, 120, 92, 70, 14) : g.rect(82, 120, 92, 70); g.fill(); g.fillStyle = "#1c1f19"; g.beginPath(); g.arc(128, 151, 9, 0, 7); g.fill(); g.fillRect(124, 153, 8, 18);
    return texture(c);
  })();

  /* ---------- small maths ---------- */
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const model = (x, y, z, rx, ry, rz, s) => {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([e * c * s, f * c * s, -d * s, 0, (e * d * b - f * a) * s, (f * d * b + e * a) * s, c * b * s, 0, (e * d * a + f * b) * s, (f * d * a - e * b) * s, c * a * s, 0, x, y, z, 1]);
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 4);
  const L = (() => { const v = [-.42, .62, 1.15], n = Math.hypot(...v); return v.map(q => q / n); })();
  const lightVP = (() => { // orthographic view along the light, 11 desk units wide
    const f = L, r0 = [f[2], 0, -f[0]], n = Math.hypot(...r0), r = r0.map(v => v / n), u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], S = 1 / 5.4, Z = 1 / 7;
    return new Float32Array([r[0] * S, u[0] * S, -f[0] * Z, 0, r[1] * S, u[1] * S, -f[1] * Z, 0, r[2] * S, u[2] * S, -f[2] * Z, 0, 0, 0, 0, 1]);
  })();

  /* ---------- frame ---------- */
  let W = 0, H = 0, asp = 1, K = [], dpr = 1, cur = 0, want = 0, mx = 0, my = 0, tx = 0, ty = 0, born = 0, dirty = true, seen = true, last = 0, slow = 0;
  const measure = () => {
    const r = canvas.getBoundingClientRect(); if (!r.width) return;
    dpr = Math.min(devicePixelRatio || 1, [2, 1.35, 1][slow]);
    W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; }
    asp = r.width / r.height; K = keys(asp); scrolled(); dirty = true;
  };
  const scrolled = () => {
    const r = root.getBoundingClientRect(), vh = canvas.clientHeight || innerHeight;
    want = clamp(-r.top / vh, 0, K.length ? K[K.length - 1].at : 0);
    seen = r.bottom > 0 && r.top < innerHeight;
  };

  const layer = [TOC, MATH, SCORE, FERN, SKY, MAP, ARCHES, HILLS, SEA, RECEIPT, CHAPTER, COVER].reduce((a, i, n) => (a[i] = n, a), []);

  function draw(now) {
    const intro = calm.matches ? 9 : (now - born) / 1000;
    let i = 0; while (i < K.length - 2 && cur >= K[i + 1].at) i++;
    const A = K[i], B = K[i + 1], raw = clamp((cur - A.at) / (B.at - A.at)), t = clamp((raw - .12) / .76);
    const T = calm.matches ? (raw < .5 ? 0 : 1) : ease(t), cam = {};
    for (const k in A.cam) cam[k] = lerp(A.cam[k], B.cam[k], T);
    // camera
    const near = 1, far = 24, f = 1 / Math.tan(FOV / 2) * cam.zoom;
    const proj = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -cam.ox, -cam.oy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0]);
    const tilt = -(cam.tilt + my * .05), turn = cam.turn + mx * .06;
    const view = mul(model(0, 0, -DIST, tilt, 0, 0, 1), model(0, 0, 0, 0, 0, turn, 1));
    const vp = mul(proj, view);
    const eye = [0, 1, 2].map(j => view[j * 4 + 2] * DIST);

    const list = [], live = (A.live || 0) * (1 - T);
    const n = sheets.length;
    for (let j = 0; j < n; j++) {
      const a = A.pose[j], b = B.pose[j], d = (j * 5 % n) / n * .3, q = calm.matches ? T : ease(clamp((t * 1.3 - d))), o = {};
      for (const k in a) o[k] = lerp(a[k], b[k], q);
      const mid = Math.sin(Math.PI * q), far = Math.hypot(a.x - b.x, a.y - b.y);
      const flight = mid * Math.min(1, far * .7);
      // each sheet travels in its own layer of air, so none cuts through another
      o.z += mid * .1 + Math.sin(Math.PI * T) * layer[j] * (cur < 3 ? .12 : .045); o.k += flight * .4; o.ry += flight * .1 * (j % 2 ? 1 : -1); o.rx += flight * .06;
      if (b.a < 1) o.a = 1 - clamp((q - .8) / .2); else if (a.a < 1) o.a = clamp(q / .15);
      if (live > 0 && !calm.matches) {
        const w = now / 1000, p = j * 1.7;
        o.z += Math.sin(w * .7 + p) * .07 * live; o.rx += Math.sin(w * .52 + p) * .055 * live; o.ry += Math.cos(w * .43 + p * 1.3) * .06 * live; o.rz += Math.sin(w * .31 + p) * .018 * live;
        o.k += Math.sin(w * .8 + p) * .07 * live; o.x += mx * o.z * .1 * live; o.y += my * o.z * .08 * live;
        const e = out(clamp((intro - .06 - (j * 7 % n) * .055) / 1.5));
        if (e < 1) { o.z += (1 - e) * 2.2; o.x *= 1 + (1 - e) * .9; o.y = o.y * (1 + (1 - e) * .9) + (1 - e) * .5; o.rz += (1 - e) * (j % 2 ? .9 : -.9); o.k += (1 - e) * .9; }
      }
      if (o.a > .02) list.push({ m: model(o.x, o.y, o.z, o.rx, o.ry, o.rz, o.s), size: sheets[j].size, bend: [o.k, o.ka, o.c, 0], a: sheets[j].tex || white, kind: 1, gloss: sheets[j].gloss, alpha: o.a, r: 0 });
    }
    // paper band and seal of the password beat
    const packed = (A.band || B.band || 1), band = lerp(A.band ? 1 : 0, B.band ? 1 : 0, calm.matches ? T : clamp((T - (B.band ? .72 : 0)) / .28));
    if (band > .01) {
      const p = (B.band ? B : A).pose[COVER], z = .185, c = Math.cos(p.rz), s = Math.sin(p.rz), at = (x, y) => [p.x + x * c - y * s, p.y + x * s + y * c], q = 1 - band, [bx, by] = at(0, -.4 * packed);
      list.push({ m: model(bx, by, z + q * 1.2, 0, 0, p.rz, packed), size: [1.7, .3], bend: [0, 0, 0, .685], a: white, kind: 0, color: [.9, .357, .216], gloss: .6, alpha: clamp(band * 2), r: 0 });
      list.push({ m: model(bx, by, z + .012 + q * 1.6, 0, 0, p.rz + q * .8, packed), size: [.46, .46], bend: [0, 0, 0, 0], a: seal, kind: 1, gloss: 1, alpha: clamp(band * 2), r: .23 });
    }
    // phone: a rounded slab in thin layers, then glass and screen
    const g = {}; for (const k in A.phone) g[k] = lerp(A.phone[k], B.phone[k], T);
    if (g.y > -VIEW) {
      const lift = Math.sin(Math.PI * T) * .12, c = Math.cos(g.rz), s = Math.sin(g.rz), slab = 9;
      for (let j = 0; j < slab; j++) { const e = Math.abs(j / (slab - 1) - .5) * 2, sh = 1 - e * e * .012, col = e > .9 ? .1 : .24 - e * .08; list.push({ m: model(g.x, g.y, g.z + lift + j * .011 * g.s, 0, 0, g.rz, g.s * sh), size: [1, 2.105], bend: [0, 0, 0, 0], a: white, kind: 0, color: [col, col, col * .95], gloss: 0, alpha: 1, r: .135 }); }
      const top = g.z + lift + slab * .011 * g.s, a = screens[A.screen], b = screens[B.screen];
      list.push({ m: model(g.x, g.y, top, 0, 0, g.rz, g.s), size: [.94, 2.045], bend: [0, 0, 0, 0], a: tex[a] || white, b: tex[b] || white, mix: A.screen === B.screen ? 0 : clamp((T - .35) / .3), kind: 2, fit: [1, 1], gloss: .25, alpha: 1, r: .108, cut: true });
    }

    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depthProg.p);
    gl.uniformMatrix4fv(depthProg.u.uVP, false, lightVP);
    for (const o of list) if (o.alpha > .6) { gl.uniformMatrix4fv(depthProg.u.uM, false, o.m); gl.uniform2fv(depthProg.u.uSize, o.size); gl.uniform4fv(depthProg.u.uBend, o.bend); gl.uniform1f(depthProg.u.uR, o.r); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }

    const u = mainProg.u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(...BG, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(mainProg.p);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLVP, false, lightVP); gl.uniform3fv(u.uL, L); gl.uniform3fv(u.uEye, eye);
    gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform1i(u.uShadow, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    const put = o => {
      gl.uniformMatrix4fv(u.uM, false, o.m); gl.uniform2fv(u.uSize, o.size); gl.uniform4fv(u.uBend, o.bend); gl.uniform2fv(u.uFit, o.fit || [1, 1]);
      gl.uniform1f(u.uMix, o.mix || 0); gl.uniform1f(u.uKind, o.kind); gl.uniform1f(u.uR, o.r); gl.uniform1f(u.uGloss, o.gloss); gl.uniform1f(u.uAlpha, o.alpha); gl.uniform3fv(u.uColor, o.color || [1, 1, 1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.b || o.a);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    };
    put({ m: model(0, 0, 0, 0, 0, 0, 1), size: [40, 40], bend: [0, 0, 0, 0], a: white, kind: 0, color: BG, gloss: 0, alpha: 1, r: 0 });
    list.forEach(put);

    // words follow the same clock
    beats.forEach((el, k) => {
      const at = +el.dataset.beat, to = +(el.dataset.until || at), d = cur < at ? at - cur : cur > to ? cur - to : 0;
      const v = calm.matches ? (d < .5 ? 1 : 0) : 1 - clamp((d - .2) / .22);
      el.style.opacity = v.toFixed(3); el.style.translate = `0 ${((cur < at ? 1 : -1) * (1 - v) * 18).toFixed(1)}px`; el.classList.toggle("is-off", v < .02);
    });
    root.dataset.at = cur.toFixed(2);
  }

  const tex = {};
  function tick(now) {
    requestAnimationFrame(tick);
    if (!seen || !K.length || document.hidden) { last = now; return; }
    const dt = Math.min(.05, (now - last) / 1000 || .016);
    if (last && now - last > 30 && now - last < 200) { if (slow < 2 && ++tick.bad > 30) { slow++; tick.bad = 0; measure(); } } else tick.bad = Math.max(0, tick.bad - 1);
    last = now;
    const f = 1 - Math.exp(-dt * 10), g = 1 - Math.exp(-dt * 4);
    const moving = Math.abs(want - cur) > .0004 || Math.abs(tx - mx) + Math.abs(ty - my) > .002 || (cur < .95 && !calm.matches);
    cur = calm.matches || Math.abs(want - cur) < .0004 ? want : cur + (want - cur) * f; mx += (tx - mx) * g; my += (ty - my) * g;
    if (moving || dirty) { dirty = false; draw(now); }
  }
  tick.bad = 0;
  addEventListener("scroll", () => { scrolled(); }, { passive: true });
  addEventListener("resize", measure); new ResizeObserver(measure).observe(canvas);
  if (matchMedia("(hover: hover) and (pointer: fine)").matches && !calm.matches) root.addEventListener("pointermove", e => { tx = e.clientX / innerWidth * 2 - 1; ty = 1 - e.clientY / innerHeight * 2; });
  canvas.addEventListener("webglcontextlost", e => { e.preventDefault(); root.classList.add("is-flat"); });

  const dir = root.dataset.sheets, shots = root.dataset.screens;
  measure(); cur = want;
  Promise.all(sheets.map(s => load(`${dir}/${s.name}.webp`).then(im => { s.tex = texture(im); }))).then(() => {
    born = performance.now(); root.classList.add("is-ready"); dirty = true; requestAnimationFrame(tick);
    screens.forEach(s => load(`${shots}/${s}.webp`).then(im => { tex[s] = texture(im); dirty = true; }));
  }).catch(() => root.classList.add("is-flat"));
  window.__desk = { still(at, sec = 9) { want = cur = at; born = -1e6; draw(sec * 1000); }, ready: () => root.classList.contains("is-ready") && Object.keys(tex).length === screens.length };
})();
