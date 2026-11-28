import { mountScene as factoryMountScene } from "./factory-motion.mjs";
/* Escena original de Emmanuel H. Castillo.
   Luz: shader sobre la fotografía real (los píxeles de la foto no se reescriben).
   Libro: geometría WebGL (tapas, lomo, pliegos), no un vídeo ni CSS 3D.
   El progreso de scroll sigue la idea de factory/motion.mjs (rama production-engine-v1):
   scroll nativo, sin secuestrar el desplazamiento, un frame solo cuando hace falta.
   Three.js es MIT; aquí no se redistribuye: el motor es propio y pequeño. */

const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
const saveData = !!(navigator.connection && navigator.connection.saveData);
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches;

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const sceneProgress = (top, height, viewport) => clamp(-top / Math.max(1, height - viewport));

function mountScene(el, onProgress) { return factoryMountScene(el,{onProgress,staticProgress:0.45}); }

/* ───────── luz sobre el fotograma real ───────── */
function startLight() {
  if (reduce || saveData) return;
  const frame = document.querySelector("#hPh .fr");
  const hero = document.querySelector(".hero");
  if (!frame || !hero) return;
  const canvas = document.createElement("canvas");
  canvas.className = "luz";
  canvas.setAttribute("aria-hidden", "true");
  frame.appendChild(canvas);
  const gl = canvas.getContext("webgl", { alpha: true, antialias: false, premultipliedAlpha: true });
  if (!gl) { canvas.remove(); return; }
  const vs = `attribute vec2 a;varying vec2 v;void main(){v=a*0.5+0.5;gl_Position=vec4(a,0.0,1.0);}`;
  const fs = `precision mediump float;varying vec2 v;uniform vec2 uPos;uniform float uAmt;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      vec2 q=v-uPos;
      float d=length(q*vec2(0.7,1.2));
      float halo=1.0-smoothstep(0.05,0.58,d);
      float core=1.0-smoothstep(0.0,0.18,d);
      float beam=halo*0.62+core*0.38;
      float grain=h(gl_FragCoord.xy)*0.06;
      float a=beam*uAmt*(0.94+grain);
      vec3 col=vec3(0.90,0.58,0.34);
      gl_FragColor=vec4(col*a,a);
    }`;
  function shader(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1, 1,-1, -1,1, 1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uPos = gl.getUniformLocation(prog, "uPos");
  const uAmt = gl.getUniformLocation(prog, "uAmt");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let pointer = { x: 0.42, y: 0.58 };
  let aim = { x: 0.4, y: 0.64 };
  let cur = { x: 0.4, y: 0.64 };
  let scrollP = 0.15;
  let id = 0, alive = true;
  const resize = () => {
    const r = frame.getBoundingClientRect();
    const dpr = Math.min(1.15, devicePixelRatio || 1);
    const w = Math.max(2, Math.round(r.width * dpr));
    const h = Math.max(2, Math.round(r.height * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  };
  const place = () => {
    aim.x = clamp(0.34 + scrollP * 0.28 + (pointer.x - 0.5) * 0.22);
    aim.y = clamp(0.66 - scrollP * 0.22 + (pointer.y - 0.5) * 0.16);
  };
  const paint = () => {
    resize();
    cur.x += (aim.x - cur.x) * 0.14;
    cur.y += (aim.y - cur.y) * 0.14;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    const mobile = innerWidth < 760 ? 0.72 : 1;
    gl.uniform2f(uPos, cur.x, cur.y);
    gl.uniform1f(uAmt, (0.26 + 0.16 * (1 - Math.abs(scrollP - 0.4))) * mobile);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  };
  const tick = () => {
    id = 0;
    if (!alive || gl.isContextLost()) return;
    paint();
    if (Math.hypot(aim.x - cur.x, aim.y - cur.y) > 0.004) id = requestAnimationFrame(tick);
  };
  const kick = (p) => {
    if (!alive) return;
    scrollP = p;
    place();
    if (!id) id = requestAnimationFrame(tick);
  };
  const onMove = (e) => {
      if (!alive) return;
      const r = frame.getBoundingClientRect();
      if (!r.width || !r.height) return;
      pointer = { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height };
      place();
      if (!id) id = requestAnimationFrame(tick);
  };
  if (fine) frame.addEventListener("pointermove", onMove, { passive: true });
  const stop = mountScene(hero, kick);
  canvas.addEventListener("webglcontextlost", () => { alive=false; if(id)cancelAnimationFrame(id);stop();frame.removeEventListener("pointermove",onMove);canvas.remove(); }, {once:true});
}

/* ───────── libro: geometría real ───────── */
const LABELS = {
  es: { open: "Abrir el libro", close: "Cerrar el libro", drag: "Arrastra para girarlo" },
  pt: { open: "Abrir o livro", close: "Fechar o livro", drag: "Arraste para girar" },
  en: { open: "Open the book", close: "Close the book", drag: "Drag to turn it" }
};
const langOf = () => (document.documentElement.lang || "es").slice(0, 2);

function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) {
    o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  }
  return o;
}
function perspective(fov, aspect, near, far) {
  const f = 1 / Math.tan(fov / 2), nf = 1 / (near - far);
  return new Float32Array([f / aspect, 0, 0, 0, 0, f, 0, 0, 0, 0, (far + near) * nf, -1, 0, 0, 2 * far * near * nf, 0]);
}
function rotY(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([c, 0, -s, 0, 0, 1, 0, 0, s, 0, c, 0, 0, 0, 0, 1]);
}
function rotX(a) {
  const c = Math.cos(a), s = Math.sin(a);
  return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]);
}
function trans(x, y, z) {
  return new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1]);
}
function look(eye, target) {
  const z = [eye[0] - target[0], eye[1] - target[1], eye[2] - target[2]];
  let l = Math.hypot(...z) || 1; z[0] /= l; z[1] /= l; z[2] /= l;
  const x = [z[2], 0, -z[0]];
  l = Math.hypot(...x) || 1; x[0] /= l; x[2] /= l;
  const y = [z[1] * x[2] - z[2] * 0, z[2] * x[0] - z[0] * x[2], z[0] * 0 - z[1] * x[0]];
  const dot = (a) => -(a[0] * eye[0] + a[1] * eye[1] + a[2] * eye[2]);
  return new Float32Array([
    x[0], y[0], z[0], 0,
    x[1], y[1], z[1], 0,
    x[2], y[2], z[2], 0,
    dot(x), dot(y), dot(z), 1
  ]);
}

function quad(w, h) {
  const x = w / 2, y = h / 2;
  return {
    pos: new Float32Array([-x,-y,0, x,-y,0, x,y,0, -x,y,0]),
    uv: new Float32Array([0,0, 1,0, 1,1, 0,1]),
    idx: new Uint16Array([0,1,2, 0,2,3])
  };
}

let bookDispose = () => {}, bookObserver=null;
function requestBook(){
  bookObserver?.disconnect();bookObserver=null;bookDispose();bookDispose=()=>{};
  if(matchMedia("(prefers-reduced-motion: reduce)").matches||saveData)return;
  const stage=document.querySelector("#feat .stage");if(!stage)return;
  if(!("IntersectionObserver" in window)){mountBook();return;}
  bookObserver=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting||!stage.isConnected)return;bookObserver?.disconnect();bookObserver=null;mountBook();},{rootMargin:"240px"});
  bookObserver.observe(stage);
}
function mountBook() {
  bookDispose();
  bookDispose = () => {};
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || saveData) return;
  const stage = document.querySelector("#feat .stage");
  const coverEl = stage?.querySelector(".fc");
  if (!stage || !coverEl) return;
  const src = coverEl.dataset.cover;
  if (!src) return;
  const canvas = document.createElement("canvas");
  canvas.className = "libro";
  canvas.setAttribute("aria-hidden", "true");
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });
  if (!gl) return;
  stage.appendChild(canvas);

  const vs = `attribute vec3 aPos;attribute vec2 aUv;uniform mat4 uMvp;varying vec2 vUv;
    void main(){vUv=aUv;gl_Position=uMvp*vec4(aPos,1.0);}`;
  const fs = `precision mediump float;varying vec2 vUv;uniform vec3 uColor;uniform float uShade;uniform sampler2D uMap;uniform float uHas;
    void main(){vec3 base=uHas>0.5?texture2D(uMap,vUv).rgb:uColor;float lit=0.46+0.54*uShade;gl_FragColor=vec4(base*lit,1.0);}`;
  function sh(type, srcCode) { const s = gl.createShader(type); gl.shaderSource(s, srcCode); gl.compileShader(s); return s; }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  gl.enable(gl.DEPTH_TEST);
  gl.disable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  const uMvp = gl.getUniformLocation(prog, "uMvp");
  const uColor = gl.getUniformLocation(prog, "uColor");
  const uShade = gl.getUniformLocation(prog, "uShade");
  const uHas = gl.getUniformLocation(prog, "uHas");
  const meshes=new Map();
  const ap=gl.getAttribLocation(prog,"aPos"),au=gl.getAttribLocation(prog,"aUv");
  function gpuMesh(geo){let m=meshes.get(geo);if(m)return m;
    m={p:gl.createBuffer(),u:gl.createBuffer(),i:gl.createBuffer()};
    gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.bufferData(gl.ARRAY_BUFFER,geo.pos,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.u);gl.bufferData(gl.ARRAY_BUFFER,geo.uv,gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,geo.idx,gl.STATIC_DRAW);meshes.set(geo,m);return m;
  }

  const W = 1.42, H = 2.12, D = 0.16;
  const face = quad(W, H);
  const spine = quad(D, H);
  const edge = quad(W, D);
  const page = quad(W * 0.96, H * 0.96);
  const block = quad(W * 0.94, H * 0.94);
    let yaw = -0.42, pitch = 0.06, open = 0, target = 0, raf = 0;
    let vx = 0, vy = 0, grabbed = false, dragging = false, lx = 0, ly = 0;
  let alive = true, texReady = false, texture = null, leafTexture=null, lastFrame=0;
  const sheet=document.createElement("canvas");sheet.width=512;sheet.height=768;
  const ink=sheet.getContext("2d");
  if(ink){
    ink.fillStyle="#eee4cf";ink.fillRect(0,0,512,768);ink.strokeStyle="#b49c76";ink.strokeRect(25,25,462,718);
    ink.fillStyle="#734b32";ink.font="16px Georgia";ink.fillText("E. H. CASTILLO",48,70);
    const tx=document.querySelector("#feat .f-tx");const title=tx?.querySelector("h3")?.textContent||"";const synopsis=tx?.querySelector(".sy")?.textContent||"";
    const wrap=(value,size,y,leading)=>{ink.font=size+"px Georgia";let line="";for(const word of value.split(/\s+/)){const next=line?line+" "+word:word;if(ink.measureText(next).width>416&&line){if(y>690)return y;ink.fillText(line,48,y);y+=leading;line=word;}else line=next;}if(line&&y<=690){ink.fillText(line,48,y);y+=leading;}return y;};
    ink.fillStyle="#38291d";const y=wrap(title,34,140,42);ink.fillStyle="#7e4a2e";ink.font="14px Georgia";ink.fillText(({es:"SINOPSIS EDITORIAL",pt:"SINOPSE EDITORIAL",en:"EDITORIAL SYNOPSIS"})[langOf()]||"SINOPSIS",48,y+30);ink.fillStyle="#38291d";wrap(synopsis,20,y+68,30);ink.fillText("01",48,715);
    leafTexture=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,leafTexture);gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,1);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,sheet);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  }

  const img = new Image();
  img.decoding = "async";
  img.onload = () => {
    if (!alive) return;
    try {
    texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 1);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if(gl.isContextLost() || gl.getError() !== gl.NO_ERROR) throw new Error("WebGL texture unavailable");
    texReady = true;
    stage.classList.add("live");
    schedule();
    } catch (_) { if(alive)bookDispose(); }
  };
  img.onerror = () => { if(alive)bookDispose(); };
  if(/^https?:\/\//i.test(src))img.crossOrigin="anonymous";
  img.src = src;

  function lit(model) {
    const x = model[8], y = model[9], z = model[10];
    const l = Math.hypot(x, y, z) || 1;
    const lx = 0.28, ly = 0.74, lz = 0.6, ln = Math.hypot(lx, ly, lz);
    return clamp((x * lx + y * ly + z * lz) / (l * ln), 0, 1);
  }
  function drawMesh(geo, model, color, useTex, customTexture=null) {
    const mvp = mul(vp, model);
    gl.uniformMatrix4fv(uMvp, false, mvp);
    gl.uniform3f(uColor, color[0], color[1], color[2]);
    gl.uniform1f(uShade, lit(model));
    const map=customTexture||(useTex&&texReady?texture:null);gl.uniform1f(uHas,map?1:0);if(map)gl.bindTexture(gl.TEXTURE_2D,map);
    const m=gpuMesh(geo);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.p);gl.enableVertexAttribArray(ap);gl.vertexAttribPointer(ap,3,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ARRAY_BUFFER,m.u);gl.enableVertexAttribArray(au);gl.vertexAttribPointer(au,2,gl.FLOAT,false,0,0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,m.i);
    gl.drawElements(gl.TRIANGLES, geo.idx.length, gl.UNSIGNED_SHORT, 0);
  }

  let vp = new Float32Array(16);
  const paper = [0.93, 0.88, 0.76];
  const board = [0.17, 0.11, 0.07];

  function hinge(angle, z, meshW) {
    return mul(mul(trans(-meshW / 2, 0, z), rotY(angle)), trans(meshW / 2, 0, 0));
  }

  function frame(now) {
    raf = 0;
    if (!alive || gl.isContextLost() || document.hidden) return;
    const rect = stage.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return;
    const dpr = Math.min(1.5, devicePixelRatio || 1);
    const w = Math.round(rect.width * dpr), h = Math.round(rect.height * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const proj = perspective(0.62, canvas.width / canvas.height, 0.1, 20);
    const dt=lastFrame?Math.min(2.5,Math.max(.25,(now-lastFrame)/16.667)):1;lastFrame=now;
    const view = look([0.05,0.12,4.15+open*.85],[0,0,0]);
    if (!dragging) {
      yaw += vx*dt;
      pitch = clamp(pitch + vy*dt, -0.42, 0.48);
      vx *= Math.pow(.9,dt);
      vy *= Math.pow(.9,dt);
      if (Math.hypot(vx, vy) < 0.0007) { vx = 0; vy = 0; }
    }
    const spin=mul(trans(open*.35,0,0),mul(rotY(yaw),rotX(pitch)));vp=mul(proj,view);const model=m=>mul(spin,m);
    open += (target - open) * (1-Math.pow(.9,dt));
    if (Math.abs(target - open) < 0.003) open = target;

    drawMesh(block, model(trans(0.03, 0, -0.01)), paper, false);
    drawMesh(spine, model(mul(trans(-W / 2, 0, 0), rotY(-Math.PI / 2))), board, false);
    drawMesh(edge, model(mul(trans(0, H / 2, 0), rotX(Math.PI / 2))), board, false);
    drawMesh(edge, model(mul(trans(0, -H / 2, 0), rotX(-Math.PI / 2))), board, false);
    const back = model(trans(0, 0, -D * 0.55));
    drawMesh(face, mul(back, rotY(Math.PI)), board, false);
    for (let i = 0; i < 4; i++) {
      const ang = -open * (0.08 + i * 0.07);
      const z = -0.02 + i * 0.01;
      drawMesh(page, model(hinge(ang, z, W * 0.96)), paper, false,i===3?leafTexture:null);
    }
    const coverM = model(hinge(-open * 1.95, D * 0.55, W));
    drawMesh(face, coverM, board, true);

    if (Math.abs(target - open) >= 0.003 || Math.hypot(vx, vy) > 0) schedule();
  }
  function schedule() {
    if (alive && !raf && !document.hidden) raf = requestAnimationFrame(frame);
  }

  const ui = document.createElement("div");
  ui.className = "libro-ui";
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "btn ghost";
  const hint = document.createElement("p");
  hint.className = "hint";
  const tx = document.querySelector("#feat .f-tx");
  function label() {
    const L = LABELS[langOf()] || LABELS.es;
    btn.textContent = target > 0.5 ? L.close : L.open;
    btn.setAttribute("aria-pressed", target > 0.5 ? "true" : "false");
    hint.textContent = L.drag;
  }
  btn.setAttribute("aria-keyshortcuts", "ArrowLeft ArrowRight");
  btn.addEventListener("click", () => { target = target > 0.5 ? 0 : 1; label(); schedule(); window.ehcFx&&window.ehcFx.paper(); });
  btn.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    grabbed = true;
    vx = e.key === "ArrowLeft" ? -0.045 : 0.045;
    schedule();
  });
  label();
  ui.append(btn, hint);
  tx?.appendChild(ui);

  canvas.addEventListener("pointerdown", (e) => {
    dragging = true; grabbed = true; vx = 0; vy = 0;
    lx = e.clientX; ly = e.clientY;
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    const dx = e.clientX - lx, dy = e.clientY - ly;
    vx = dx * 0.009;
    vy = dy * 0.006;
    yaw += vx;
    pitch = clamp(pitch + vy, -0.42, 0.48);
    lx = e.clientX; ly = e.clientY;
    schedule();
  });
  const release = () => { dragging = false; if (Math.hypot(vx, vy) > 0.002) schedule(); };
  canvas.addEventListener("pointerup", release);
  canvas.addEventListener("pointercancel", release);
  canvas.addEventListener("lostpointercapture", release);

  const onResize = () => schedule();
  addEventListener("resize", onResize);
  document.addEventListener("visibilitychange",onResize);
  const section = document.getElementById("biblioteca");
  const stopScene = section ? mountScene(section, (p) => {
    if (grabbed || dragging) return;
    if (target < 0.5) {
      const next = -0.42 - p * 0.2;
      if (Math.abs(next - yaw) > 0.01) { yaw = next; schedule(); }
    }
  }) : () => {};

  bookDispose = () => {
    alive = false;
    if (raf) cancelAnimationFrame(raf);
    removeEventListener("resize", onResize);
    document.removeEventListener("visibilitychange",onResize);
    stopScene();
    ui.remove();
    if(!gl.isContextLost()){
      if(texture)gl.deleteTexture(texture);if(leafTexture)gl.deleteTexture(leafTexture);
      for(const m of meshes.values())[m.p,m.u,m.i].forEach(b=>gl.deleteBuffer(b));meshes.clear();
      gl.deleteProgram(prog);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    }
    canvas.remove();
    stage.classList.remove("live");
  };
  canvas.addEventListener("webglcontextlost",()=>{if(alive)bookDispose();},{once:true});
  schedule();
}

window.ehcRemountBook = requestBook;
matchMedia("(prefers-reduced-motion: reduce)").addEventListener?.("change",requestBook);

function plate(base, save) {
  const pic = document.createElement("picture");
  const img = document.createElement("img");
  img.alt = "";
  img.decoding = "async";
  if (save) {
    img.src = `${base}/w480.webp`;
  } else {
    const ws = [480, 960, 1600, 2400];
    const src = document.createElement("source");
    src.type = "image/avif";
    src.sizes = "100vw";
    src.srcset = ws.map((w) => `${base}/w${w}.avif ${w}w`).join(", ");
    img.sizes = "100vw";
    img.srcset = ws.map((w) => `${base}/w${w}.webp ${w}w`).join(", ");
    img.src = `${base}/w960.webp`;
    pic.appendChild(src);
  }
  pic.appendChild(img);
  return pic;
}
const soundOn = () => !document.hidden&&document.getElementById("sonido")?.getAttribute("aria-pressed") === "true";
let audioCtx = null;
function audio() {
  if (!soundOn()) return null;
  const AudioEngine=window.AudioContext||window.webkitAudioContext;
  if(!AudioEngine)return null;
  try{if(!audioCtx)audioCtx=new AudioEngine();if(audioCtx.state==="suspended")audioCtx.resume().catch(()=>{});return audioCtx;}catch(_){return null;}
}
function noise(seconds, colorFreq, gain) {
  const c = audio();
  if (!c) return;
  const len = Math.floor(c.sampleRate * seconds);
  const buf = c.createBuffer(1, len, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = c.createBufferSource();
  src.buffer = buf;
  const filter = c.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.value = colorFreq;
  filter.Q.value = 0.7;
  const g = c.createGain();
  g.gain.setValueAtTime(gain, c.currentTime);
  g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + seconds);
  src.connect(filter); filter.connect(g); g.connect(c.destination);
  src.start();
}
window.ehcFx = {
  shutter() {
    noise(0.07, 2200, 0.12);
    const c = audio();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "square";
    o.frequency.value = 140;
    o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0.04, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.045);
    o.start(); o.stop(c.currentTime + 0.05);
  },
  paper() { noise(0.18, 640, 0.07); },
  tick() {
    const c = audio();
    if (!c) return;
    const o = c.createOscillator();
    const g = c.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(740, c.currentTime);
    o.frequency.exponentialRampToValueAtTime(420, c.currentTime + 0.06);
    o.connect(g); g.connect(c.destination);
    g.gain.setValueAtTime(0.035, c.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.07);
    o.start(); o.stop(c.currentTime + 0.08);
  },
  whoosh() { noise(0.12, 480, 0.04); }
};
function mountCurtain() {
  if (reduce || saveData) return;
  const canvas = document.createElement("canvas");
  canvas.className = "cortina";
  canvas.setAttribute("aria-hidden", "true");
  document.body.appendChild(canvas);
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: false });
  if (!gl) { canvas.remove(); return; }
  const vs = "attribute vec2 a;varying vec2 v;void main(){v=a*0.5+0.5;gl_Position=vec4(a,0.0,1.0);}";
  const fs = `precision mediump float;varying vec2 v;uniform float uP;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    void main(){
      float wave=v.y+(h(vec2(v.x*6.0,1.0))-0.5)*0.045;
      float edge=uP*1.2;
      float sheet=1.0-smoothstep(edge-0.03,edge+0.02,wave);
      float fade=smoothstep(0.0,0.08,uP)* (1.0-smoothstep(0.78,1.0,uP));
      float a=sheet*fade*0.78;
      vec3 col=mix(vec3(0.12,0.07,0.04),vec3(0.92,0.58,0.30),sheet);
      gl_FragColor=vec4(col*a,a);
    }`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; }
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { canvas.remove(); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1,-1,1,-1,-1,1,1,1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "a");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uP = gl.getUniformLocation(prog, "uP");
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  let playing = false, raf = 0, t0 = 0, last = 0;
  const resize = () => {
    const dpr = Math.min(1.15, devicePixelRatio || 1);
    const w = Math.max(2, Math.round(innerWidth * dpr));
    const h = Math.max(2, Math.round(innerHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, canvas.width, canvas.height);
  };
  const frame = (t) => {
    if(gl.isContextLost()||document.hidden){playing=false;canvas.classList.remove("on");return;}
    const p = Math.min(1, (t - t0) / 820);
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
    gl.uniform1f(uP, p);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (p < 1) raf = requestAnimationFrame(frame);
    else { playing = false; canvas.classList.remove("on"); }
  };
  window.ehcCurtain = () => {
    const now = performance.now();
    if (gl.isContextLost() || document.hidden || matchMedia("(prefers-reduced-motion: reduce)").matches || playing || now - last < 900) return;
    last = now;
    resize();
    canvas.classList.add("on");
    playing = true;
    t0 = performance.now();
    raf = requestAnimationFrame(frame);
  };
  canvas.addEventListener("webglcontextlost",()=>{cancelAnimationFrame(raf);playing=false;canvas.remove();window.ehcCurtain=()=>{};},{once:true});
}
function mountLightFollow() {
  if (!fine || reduce) return;
  addEventListener("pointermove", (e) => {
    const el = e.target.closest(".sobre-ph, .gal button, .h-ph .fr, .stage");
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
    el.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
  }, { passive: true });
}
function mountHeroPlate() {
  const slot = document.getElementById("heroAtm");
  if (!slot) return;
  const save = !!(navigator.connection && navigator.connection.saveData);
  slot.appendChild(plate("experiencia/medios/cuarto", save));
}
function mountDepth() {
  if (reduce) return;
  const hero = document.querySelector(".hero");
  const puente = document.querySelector(".puente");
  const tl = document.getElementById("tl");
  const still = document.querySelector(".atm-still");
  if (hero) mountScene(hero, (p) => hero.style.setProperty("--atm", p.toFixed(4)));
  if (puente) mountScene(puente, (p) => puente.style.setProperty("--p", p.toFixed(4)));
  if (still) mountScene(still, (p) => still.style.setProperty("--p", p.toFixed(4)));
  if (tl) mountScene(tl, () => {
    const r = tl.getBoundingClientRect();
    const p = clamp((innerHeight - r.top) / Math.max(1, innerHeight + r.height));
    tl.style.setProperty("--p", p.toFixed(4));
    const clock = document.getElementById("tlTime");
    if (clock) {
      const sec = Math.min(12, Math.round(p * 12));
      clock.textContent = "00:" + String(sec).padStart(2, "0");
    }
  });
}
function mountCursor() {
  if (!fine || reduce) return;
  const c = document.getElementById("cur");
  if (!c) return;
  let x = 0, y = 0, tx = 0, ty = 0, id = 0;
  const loop = () => {
    id = 0;
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    c.style.setProperty("--cx", x + "px");
    c.style.setProperty("--cy", y + "px");
    if (Math.hypot(tx - x, ty - y) > 0.6) id = requestAnimationFrame(loop);
  };
  addEventListener("pointermove", (e) => {
    tx = e.clientX; ty = e.clientY;
    const hot = e.target.closest("a, button");
    const pic = e.target.closest("img, .h-ph, .puente, .sobre-ph");
    c.classList.toggle("on", !!(hot || pic));
    if (!id) id = requestAnimationFrame(loop);
  }, { passive: true });
}
function mountMagnet() {
  if (!fine || reduce) return;
  addEventListener("pointermove", (e) => {
    const b = e.target.closest(".btn");
    if (!b) return;
    const r = b.getBoundingClientRect();
    const x = (e.clientX - (r.left + r.width / 2)) * 0.18;
    const y = (e.clientY - (r.top + r.height / 2)) * 0.22;
    b.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
  }, { passive: true });
  addEventListener("pointerout", (e) => {
    const b = e.target.closest?.(".btn");
    if (b && !b.contains(e.relatedTarget)) b.style.transform = "";
  });
}
function mountStudioTilt() {
  if (!fine || reduce) return;
  document.querySelectorAll(".svc-panel").forEach((el) => {
    el.addEventListener("pointermove", (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", (x * 3.4).toFixed(2) + "deg");
      el.style.setProperty("--rx", (-y * 2.4).toFixed(2) + "deg");
      el.style.setProperty("--lx", ((e.clientX - r.left) / r.width * 100).toFixed(1) + "%");
      el.style.setProperty("--ly", ((e.clientY - r.top) / r.height * 100).toFixed(1) + "%");
    });
    el.addEventListener("pointerleave", () => {
      el.style.removeProperty("--ry");
      el.style.removeProperty("--rx");
    });
  });
}
function boot() {
  const go = () => { startLight(); requestBook(); mountHeroPlate(); mountDepth(); mountCursor(); mountMagnet(); mountCurtain(); mountLightFollow(); mountStudioTilt(); };
  if (document.readyState === "loading") addEventListener("DOMContentLoaded",go,{once:true});
  else go();
}
boot();
