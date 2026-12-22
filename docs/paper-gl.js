// Paper on a desk: the small WebGL2 renderer shared by the scenes of the home page.
// It draws bendable sheets and rounded slabs with one soft light. No library.
(() => {
  "use strict";
  const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
  const model = (x, y, z, rx, ry, rz, s) => {
    const a = Math.cos(rx), b = Math.sin(rx), c = Math.cos(ry), d = Math.sin(ry), e = Math.cos(rz), f = Math.sin(rz);
    return new Float32Array([e * c * s, f * c * s, -d * s, 0, (e * d * b - f * a) * s, (f * d * b + e * a) * s, c * b * s, 0, (e * d * a + f * b) * s, (f * d * a - e * b) * s, c * a * s, 0, x, y, z, 1]);
  };
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), lerp = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2, out = t => 1 - Math.pow(1 - t, 4);
  const BG = [247 / 255, 241 / 255, 231 / 255], VIEW = 3.6, FOV = 28 * Math.PI / 180, DIST = VIEW / 2 / Math.tan(FOV / 2);

  // A light from direction v, with its orthographic view for the shadow map.
  const light = v => {
    const n = Math.hypot(...v), f = v.map(q => q / n), r0 = [f[2], 0, -f[0]], m = Math.hypot(...r0), r = r0.map(q => q / m);
    const u = [f[1] * r[2] - f[2] * r[1], f[2] * r[0] - f[0] * r[2], f[0] * r[1] - f[1] * r[0]], S = 1 / 5.4, Z = 1 / 7;
    return { dir: f, vp: new Float32Array([r[0] * S, u[0] * S, -f[0] * Z, 0, r[1] * S, u[1] * S, -f[1] * Z, 0, r[2] * S, u[2] * S, -f[2] * Z, 0, 0, 0, 0, 1]) };
  };
  const load = url => new Promise((ok, no) => { const im = new Image(); im.decoding = "async"; im.onload = () => (im.decode ? im.decode() : Promise.resolve()).then(() => ok(im), () => ok(im)); im.onerror = no; im.src = url; });

  // Phone: a rounded slab in thin layers, then the screen.
  const phone = (g, a, b, mix, white) => {
    const out = [], n = 9;
    for (let j = 0; j < n; j++) { const e = Math.abs(j / (n - 1) - .5) * 2, sh = 1 - e * e * .012, col = e > .9 ? .1 : .24 - e * .08; out.push({ m: model(g.x, g.y, g.z + j * .011 * g.s, 0, 0, g.rz, g.s * sh), size: [1, 2.105], bend: [0, 0, 0, 0], a: white, kind: 0, color: [col, col, col * .95], gloss: 0, alpha: 1, r: .135 }); }
    out.push({ m: model(g.x, g.y, g.z + n * .011 * g.s, 0, 0, g.rz, g.s), size: [.94, 2.045], bend: [0, 0, 0, 0], a: a || white, b: b || white, mix, kind: 2, fit: [1, 1], gloss: .25, alpha: 1, r: .108 });
    return out;
  };

  const create = canvas => {
  const gl = canvas.getContext("webgl2", { antialias: true, alpha: false, powerPreference: "high-performance" });
  if (!gl) return null;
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
    uniform sampler2D uA,uB,uShadow; uniform mat4 uLVP; uniform vec3 uL,uEye,uColor; uniform vec2 uSize,uFit; uniform float uMix,uKind,uR,uGloss,uAlpha,uGlow; ${RECT}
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
      if(uKind<1.5) c*=mix(clamp(.64+.36*lit,.5,1.04),1.,uGlow);
      vec3 e=normalize(uEye-vW), h=normalize(e+normalize(uL+vec3(.25,.1,0.)));
      if(gl_FrontFacing) c+=uGloss*vec3(1.,.96,.9)*pow(max(dot(n,h),0.),46.)*.13;
      c*=mix(mix(vec3(.70,.655,.615),vec3(.86),uKind>1.5?1.:uGlow),vec3(1.),v);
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
  const white = texture(null);

  let W = 0, H = 0;
  const camera = (cam, mx = 0, my = 0) => {
    const near = 1, far = 24, asp = W / H, f = 1 / Math.tan(FOV / 2) * cam.zoom;
    const proj = new Float32Array([f / asp, 0, 0, 0, 0, f, 0, 0, -cam.ox, -cam.oy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0]);
    const view = mul(model(0, 0, -DIST, -(cam.tilt + my * .05), 0, 0, 1), model(0, 0, 0, 0, 0, cam.turn + mx * .06, 1));
    return { vp: mul(proj, view), eye: [0, 1, 2].map(j => view[j * 4 + 2] * DIST) };
  };
  const render = (list, { vp, eye }, sun) => {
    gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, shadowFb); gl.viewport(0, 0, SM, SM); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(depthProg.p);
    gl.uniformMatrix4fv(depthProg.u.uVP, false, sun.vp);
    for (const o of list) if (o.alpha > .6) { gl.uniformMatrix4fv(depthProg.u.uM, false, o.m); gl.uniform2fv(depthProg.u.uSize, o.size); gl.uniform4fv(depthProg.u.uBend, o.bend); gl.uniform1f(depthProg.u.uR, o.r); gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }

    const u = mainProg.u;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, W, H); gl.clearColor(...BG, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(mainProg.p);
    gl.uniformMatrix4fv(u.uVP, false, vp); gl.uniformMatrix4fv(u.uLVP, false, sun.vp); gl.uniform3fv(u.uL, sun.dir); gl.uniform3fv(u.uEye, eye);
    gl.uniform1i(u.uA, 0); gl.uniform1i(u.uB, 1); gl.uniform1i(u.uShadow, 2); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, shadowTex);
    const put = o => {
      gl.uniformMatrix4fv(u.uM, false, o.m); gl.uniform2fv(u.uSize, o.size); gl.uniform4fv(u.uBend, o.bend); gl.uniform2fv(u.uFit, o.fit || [1, 1]);
      gl.uniform1f(u.uMix, o.mix || 0); gl.uniform1f(u.uKind, o.kind); gl.uniform1f(u.uR, o.r); gl.uniform1f(u.uGloss, o.gloss); gl.uniform1f(u.uGlow, o.glow || 0); gl.uniform1f(u.uAlpha, o.alpha); gl.uniform3fv(u.uColor, o.color || [1, 1, 1]);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, o.a); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, o.b || o.a);
      gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0);
    };
    put({ m: model(0, 0, 0, 0, 0, 0, 1), size: [40, 40], bend: [0, 0, 0, 0], a: white, kind: 0, color: BG, gloss: 0, alpha: 1, r: 0 });
    list.forEach(put);

  };
  const resize = dpr => { const r = canvas.getBoundingClientRect(); W = Math.round(r.width * dpr); H = Math.round(r.height * dpr); if (canvas.width !== W || canvas.height !== H) { canvas.width = W; canvas.height = H; } return r.width / r.height; };
  return { texture, white, camera, render, resize };
  };
  window.PaperGL = { create, light, load, phone, mul, model, clamp, lerp, ease, out, VIEW };
})();
