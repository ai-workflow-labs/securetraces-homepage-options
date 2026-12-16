// 25,000 dots. The same seed always gives the same picture, so stills and live canvas match.
window.Dots = (() => {
  const N = 25000;
  const rng = (s) => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  // One dot out of 25,000 is the one that matters. A few more belong to the same trail.
  const HOT = 11111, TRAIL = [2040, 6871, 9302, 14455, 18760, 22018];
  const ease = (a, b, v) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
  const box = (x, y, l, r, t, b, f) => ease(l - f, l + f, x) * (1 - ease(r - f, r + f, x)) * ease(t - f, t + f, y) * (1 - ease(b - f, b + f, y));
  const PH = 2.2;
  function build(w, h, mode, focus) {
    const K = Math.min(1.9, Math.max(1, Math.sqrt(w * h / 480000))) * (mode === 'hero' ? 1.12 : 1);
    const r = rng(7), P = new Float32Array(N * 4 * 4); // 4 states, each x y size shade
    const asp = w / h, cols = Math.ceil(Math.sqrt(N * asp)), rows = Math.ceil(N / cols);
    const order = [...Array(N).keys()]; for (let i = N - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
    const C = 9, cw = [.07, .12, .09, .14, .17, .10, .13, .08, .10], per = Math.round(h / 4.6), colOf = new Uint8Array(N), idx = new Uint32Array(C);
    let acc = 0; const edge = cw.map((v) => acc += v);
    const trailCol = [0, 1, 3, 4, 5, 7];
    for (let i = 0; i < N; i++) {
      const g = order[i], gx = g % cols, gy = Math.floor(g / cols);
      const x = (gx + .5 + (r() - .5) * .9) / cols, y = (gy + .5 + (r() - .5) * .9) / rows;
      // slow waves of activity through the second
      let wv = Math.sin(x * 9 + Math.sin(y * 5 + 1.2) * 1.8) * Math.sin(y * 7 - x * 3.5 + .6);
      if (mode === 'hero') { // in the hero the whole second turns around the one dot that matters, the full stop of the headline
        const dx = (x - focus[0]) * w, dy = (y - focus[1]) * h, q = Math.hypot(dx, dy) / Math.max(h, w * .55), an = Math.atan2(dy, dx);
        wv = Math.sin(2 * an - 4.6 * Math.log(q + .05) + .5 * Math.sin(5 * an + q * 7) + PH) * .85 + .2 * Math.sin(x * 13 + y * 9); wv *= ease(.05, .16, q);
      }
      let lum = Math.min(1, Math.max(.16, .5 + wv * .5 + (r() - .5) * .4));
      // keep dots quiet behind the words, with soft edges
      if (mode === 'hero') { const tall = w < h; if (!tall) lum *= 1 - .75 * box(x, y, .68, .88, .24, .36, .05); lum *= tall ? 1 - .82 * box(x, y, -.2, 1.2, .40, .97, .05) * (1 - .0 * x) : 1 - .88 * box(x, y, -.2, .93, .70, 1.2, .06); lum *= 1 - (tall ? .55 : .5) * box(x, y, -.2, tall ? 1.2 : .78, .1, tall ? .42 : .64, .06); lum *= 1 - .7 * box(x, y, -.2, 1.2, -.2, .07, .05); }
      const s0 = 1.1 + Math.max(0, wv) * 1.7 + r() * .6;
      const k = i * 16; P.set([x, y, s0 * K, lum], k);
      const u = r(); let c = 0; while (c < C - 1 && u > edge[c]) c++;
      const t = TRAIL.indexOf(i); if (t >= 0) c = trailCol[t]; if (i === HOT) c = 5;
      colOf[i] = c; idx[c]++;
    }
    const max = Math.max(...idx), seen = new Uint32Array(C), m = .05, gap = (1 - 2 * m) / C, bw = gap * .72;
    const across = Math.max(4, Math.ceil(Math.sqrt(max * (bw * w * (mode === 'wide' ? .62 : 1)) / (h * .74))));
    const step = bw / across, down = .74 / Math.ceil(max / across);
    for (let i = 0; i < N; i++) {
      const c = colOf[i], n = seen[c]++, k = i * 16;
      const x = m + gap * c + gap * .14 + (n % across + .5) * step, y = .88 - (Math.floor(n / across) + .5) * down;
      const still = mode === 'still', sz = still ? Math.min(2.6 * K, step * w * 1.15) : Math.min(1.7 * K, step * w * .8); P.set([x, y, sz, still ? 1 : .85], k + 4);
      P.set([x, y, sz, still ? .92 : .76], k + 8);
      P.set([x, y, sz, still ? .5 : .4], k + 12);
    }
    const line = [];
    [...TRAIL, HOT].sort((a, b) => colOf[a] - colOf[b]).forEach((i, n, all) => {
      const x = .12 + .76 * n / (all.length - 1), y = [.62, .42, .55, .3, .5, .36, .58][n], k = i * 16;
      P.set([P[k + 4], P[k + 5], 4 * K, 2], k + 4); P.set([x, y, 13 * K, 2], k + 8); P.set([x, y, 6 * K, 1.2], k + 12); line.push([x * 100, y * 100]);
    });
    const k = HOT * 16; P.set(mode === 'hero' ? [.5, .5, 0, 0] : [mode === 'wide' ? .7 : .5, .45, 6 * K, 2], k); P.set([.5, .45, 44 * K, 2], k + 12);
    if (mode === 'wide') for (let i = 0; i < N; i++) for (let s = 1; s < 4; s++) { const q = i * 16 + s * 4; P[q] = .36 + P[q] * .62; }
    // clear ground around each amber dot, so it reads in front of the columns
    if (mode !== 'hero') { const hot = [...TRAIL, HOT]; for (let i = 0; i < N; i++) if (!hot.includes(i)) for (const s of [2, 3]) for (const j of hot) {
      const q = i * 16 + s * 4, o = j * 16 + s * 4; if (Math.hypot((P[q] - P[o]) * w, (P[q + 1] - P[o + 1]) * h) < P[o + 2] / 2 + 3 * K) P[q + 3] = 0; } }
    return { P, line };
  }
  const VS = `attribute vec4 a,b;uniform float t;uniform float dpr;uniform vec2 m;uniform vec2 R;varying float s;varying float hot;
  void main(){float e=t*t*(3.-2.*t);vec4 p=mix(a,b,e);vec2 q=p.xy;float d=length((q-m)*R);float near=smoothstep(150.,0.,d);
  s=clamp(p.w+near*.8*step(p.w,1.5),0.,1.);hot=step(1.05,max(a.w,b.w))*step(1.01,p.w);gl_Position=vec4(q.x*2.-1.,1.-q.y*2.,0,1);gl_PointSize=(p.z+near*1.6)*dpr;}`;
  const FS = `precision mediump float;uniform vec3 c,h;varying float s;varying float hot;void main(){float d=length(gl_PointCoord-.5);float a=smoothstep(.5,.38,d);gl_FragColor=vec4(mix(c,h,hot),1.)*a*mix(s,1.,hot);}`;
  function mount(cv, mode, at = () => [.8, .56]) {
    const g = cv.getContext('webgl', { alpha: true, antialias: false, preserveDrawingBuffer: !!window.__still }); if (!g) return null;
    const sh = (t, s) => { const x = g.createShader(t); g.shaderSource(x, s); g.compileShader(x); return x; };
    const p = g.createProgram(); g.attachShader(p, sh(g.VERTEX_SHADER, VS)); g.attachShader(p, sh(g.FRAGMENT_SHADER, FS)); g.linkProgram(p); if (!g.getProgramParameter(p, g.LINK_STATUS)) return null;
    g.useProgram(p); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA);
    const buf = g.createBuffer(), U = (n) => g.getUniformLocation(p, n), A = g.getAttribLocation(p, 'a'), B = g.getAttribLocation(p, 'b');
    let D, w, h, dpr, from = 0, to = 0, t = 1, raf = 0, mx = -9, my = -9;
    g.uniform3f(U('c'), .80, .93, .62); g.uniform3f(U('h'), 1, .70, .16);
    const api = { cv, data: () => D, draw() {
      g.viewport(0, 0, cv.width, cv.height); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
      g.bindBuffer(g.ARRAY_BUFFER, buf); g.enableVertexAttribArray(A); g.enableVertexAttribArray(B);
      g.vertexAttribPointer(A, 4, g.FLOAT, false, 64, from * 16); g.vertexAttribPointer(B, 4, g.FLOAT, false, 64, to * 16);
      g.uniform1f(U('t'), t); g.uniform1f(U('dpr'), dpr); g.uniform2f(U('m'), mx, my); g.uniform2f(U('R'), w, h); g.drawArrays(g.POINTS, 0, N); if (mode !== 'hero') for (const i of [...TRAIL, HOT]) g.drawArrays(g.POINTS, i, 1);
    }, size() { const r = cv.getBoundingClientRect(); w = Math.max(1, r.width); h = Math.max(1, r.height); dpr = Math.min(devicePixelRatio || 1, 2); cv.width = w * dpr; cv.height = h * dpr; D = build(w, h, mode, at()); g.bindBuffer(g.ARRAY_BUFFER, buf); g.bufferData(g.ARRAY_BUFFER, D.P, g.STATIC_DRAW); api.draw(); },
    pointer(x, y) { mx = x; my = y; if (!raf) raf = requestAnimationFrame(() => { raf = 0; api.draw(); }); },
    go(s, ms) { if (s === to && t === 1) return; from = to; to = s; t = ms ? 0 : 1; const st = performance.now(); cancelAnimationFrame(raf); const f = (n) => { t = Math.min(1, (n - st) / (ms || 1)); api.draw(); raf = t < 1 ? requestAnimationFrame(f) : 0; }; ms ? raf = requestAnimationFrame(f) : api.draw(); } };
    api.size(); return api;
  }
  return { mount };
})();
