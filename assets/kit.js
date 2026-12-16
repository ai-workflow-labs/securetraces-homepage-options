// Motion for every option. Pictures follow the scroll smoothly: values ease toward the scroll position and the scroll itself is never touched.
(() => {
  window.kitReady = true;
  const $ = (s, r = document) => [...r.querySelectorAll(s)], still = matchMedia('(prefers-reduced-motion:reduce)').matches, top = document.querySelector('header.top');
  // rise in, with a short delay between cards of one row
  if (!still) {
    $('.hd h2,.tx h2,.cta h2').forEach((h) => { let i = 0; const walk = (n) => [...n.childNodes].forEach((x) => { if (x.nodeType === 3) { const f = document.createDocumentFragment(); x.data.split(/(\s+)/).forEach((t) => { if (!t) return; if (!t.trim()) { f.append(' '); return; } const a = document.createElement('span'), b = document.createElement('span'); a.className = 'wd'; b.textContent = t; b.style.setProperty('--i', i++); a.append(b); f.append(a); }); x.replaceWith(f); } else walk(x); }); walk(h); });
    $('.ic svg *').forEach((x) => x.setAttribute('pathLength', 1));
  }
  const show = (e) => { if (e.classList.contains('in')) return; const row = [...e.parentElement.children].filter((x) => x.hasAttribute('data-r')), i = row.indexOf(e); e.style.setProperty('--d', Math.min(i, 8) * 100 + 'ms'); e.classList.add('in'); setTimeout(() => e.classList.add('done'), 1900); };
  const count = (e) => { const m = e.textContent.match(/^(\d+)(.*)$/); if (!m || still || e.dataset.ok) return; e.dataset.ok = 1; const to = +m[1], t0 = performance.now(), f = (t) => { const p = Math.min((t - t0) / 1100, 1); e.textContent = Math.round(to * (1 - (1 - p) ** 3)) + m[2]; if (p < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); };
  const io = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting || x.boundingClientRect.top < 0) { io.unobserve(x.target); show(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $('[data-r]').forEach((e) => io.observe(e));
  const no = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { no.unobserve(x.target); count(x.target); } }), { threshold: .6 });
  $('.n').forEach((e) => no.observe(e));
  // line under the header, marked menu item, process line
  const map = { services: 'Services', security: 'Services', pillars: 'Products', insights: 'Blog' }, links = $('.nv>li>a:not(.nc),.dd>button'), secs = $('main section[id]');
  let wait = false;
  const run = () => {
    wait = false; top.classList.toggle('on', scrollY > 8);
    const s = secs.filter((x) => x.getBoundingClientRect().top <= innerHeight * .4).pop(); links.forEach((a) => a.classList.toggle('cur', !!s && a.textContent.trim() === map[s.id]));
  };
  addEventListener('scroll', () => { if (!wait) { wait = true; requestAnimationFrame(run); } }, { passive: true }); addEventListener('resize', run); run();
  // scroll story: every value eases to where the scroll is, so a wheel with steps still looks smooth
  if (!still) {
    const clamp = (v, a = 0, b = 1) => Math.min(Math.max(v, a), b), items = [], vh = () => innerHeight;
    const add = (want, draw) => items.push({ want, draw, v: want() });
    const enter = (e, from, to) => () => clamp((vh() * from - (e.getBoundingClientRect().top - e.offsetHeight * (1 - (+e.style.scale || 1)) / 2)) / (vh() * (from - to)));
    const pass = (e) => () => { const r = e.getBoundingClientRect(); return clamp((vh() - r.top) / (vh() + r.height)); };
    add(() => clamp(scrollY / (document.documentElement.scrollHeight - vh())), (v) => top.style.setProperty('--sp', v));
    // first screen: the picture opens up as you leave it
    const home = document.getElementById('home'), out = () => clamp(scrollY / home.offsetHeight), q = (s) => home.querySelector(s);
    $('.ms>*', home).forEach((e, i) => add(out, (v) => { e.style.translate = `${(i % 3 - 1) * v * 90}px ${(Math.floor(i / 3) - 1) * v * 60 + v * 70}px`; e.style.rotate = `${((i * 5) % 7 - 3) * v * 4}deg`; }));
    [['.gl img', (e, v) => { e.style.translate = `0 ${v * 110}px`; e.style.scale = 1 + v * .12; }], ['.hp img', (e, v) => { e.style.translate = `0 ${v * 70}px`; e.style.scale = 1 + v * .14; }], ['.tn img', (e, v) => { e.style.scale = 1 + v * .16; }], ['.strip', (e, v) => { e.style.translate = `${-v * 10}% 0`; }], ['.ds img', (e, v) => { e.style.scale = 1 + v * .2; e.style.translate = `0 ${v * 60}px`; }], ['.ph img', (e, v) => { e.style.scale = 1.02 + v * .16; e.style.translate = `0 ${v * 5}%`; }], ['.dw', (e, v) => { e.style.translate = `0 ${v * 30}px`; }]].forEach(([s, f]) => { const e = q(s); if (e) add(out, (v) => f(e, v)); });
    // photos drift inside their frame, the film and the numbers open as they arrive
    $('figure.ph img,.bp>img').filter((e) => !home.contains(e)).forEach((e) => { e.style.scale = 1.16; add(pass(e.parentElement), (v) => { e.style.translate = `0 ${(v - .5) * -13}%`; }); });
    $('.vid').forEach((e) => add(enter(e, 1, .3), (v) => { e.style.scale = .78 + v * .22; }));
    $('.cta,.nb').forEach((e) => add(enter(e, 1, .55), (v) => { e.style.scale = .9 + v * .1; }));
    // the main story: one picture frame, four steps
    const story = document.querySelector('.story'), wide = matchMedia('(min-width:62rem) and (min-height:35rem)');
    if (story) {
      const fx = story.dataset.fx, st = $('.st', story), fr = story.querySelector('.fr');
      const build = () => st.map((s, i) => {
        const d = document.createElement('div'), im = s.querySelector('.ar'), mk = () => { const c = im.cloneNode(); c.className = ''; c.alt = ''; c.loading = 'eager'; if (c.srcset) c.sizes = '50vw'; return c; };
        if (fx === 'tiles' && i) for (let k = 0; k < 9; k++) { const t = document.createElement('span'), c = mk(); t.className = 'ti'; t.style.left = k % 3 * 33.3 + '%'; t.style.top = Math.floor(k / 3) * 33.3 + '%'; c.style.left = -(k % 3) * 100 + '%'; c.style.top = -Math.floor(k / 3) * 100 + '%'; t.append(c); d.append(t); } else d.append(mk());
        d.style.zIndex = i; return d;
      });
      let lay = []; const set = () => { if (wide.matches && !lay.length) fr.append(...(lay = build())); story.classList.toggle('pin', wide.matches); };
      set(); wide.addEventListener('change', () => { set(); kick(); });
      const draw = {
        fade: (d, t) => { d.style.opacity = t; },
        up: (d, t) => { d.style.clipPath = `inset(${(1 - t) * 100}% 0 0 0)`; },
        right: (d, t) => { d.style.clipPath = `inset(0 ${(1 - t) * 100}% 0 0)`; },
        circle: (d, t) => { d.style.clipPath = `circle(${t * 75}% at 50% 50%)`; },
        slide: (d, t, n) => { d.style.transform = `translateX(${(1 - t - n) * 100}%)`; },
        tiles: (d, t) => { [...d.children].forEach((c, k) => { const u = clamp(t * 2.2 - ((k * 4) % 9) * .15); c.style.opacity = u; c.style.transform = `scale(${.6 + u * .4})`; }); }
      };
      add(() => { const r = story.getBoundingClientRect(), s = story.firstElementChild.offsetHeight; return clamp((76 - r.top) / Math.max(r.height - s, 1)); }, (v) => {
        if (!lay.length) return; const x = v * 4, T = (i) => i < 1 ? 1 : i > 3 ? 0 : clamp((x - i + .55) / .55), E = (t) => t * t * (3 - 2 * t), at = Math.min(Math.floor(x), 3);
        st.forEach((s, i) => { s.style.setProperty('--q', clamp(x - i)); s.classList.toggle('cur', i === at); s.classList.toggle('on', i <= at); });
        lay.forEach((d, i) => { if (i || fx === 'slide') draw[fx](d, E(T(i)), E(T(i + 1))); }); fr.style.setProperty('--z', 1.08 - v * .08);
      });
    }
    let on = false, last = 0;
    const tick = (now) => { const k = 1 - Math.exp(-Math.min(now - last, 60) / 110); last = now; let move = false; items.forEach((o) => { const d = o.want() - o.v; if (Math.abs(d) > .0004) { o.v += d * k; move = true; } if (o.v !== o.s) { o.s = o.v; o.draw(o.v); } }); if (move) requestAnimationFrame(tick); else on = false; };
    const kick = () => { if (!on) { on = true; last = performance.now(); requestAnimationFrame(tick); } };
    addEventListener('scroll', kick, { passive: true }); addEventListener('resize', kick); addEventListener('load', kick); kick();
  }
  // services as a row that slides
  $('.rl').forEach((r) => { const [a, b] = $('[data-go]', r.closest('section')), step = () => r.firstElementChild.offsetWidth + 24, sync = () => { a.disabled = r.scrollLeft < 8; b.disabled = r.scrollLeft > r.scrollWidth - r.clientWidth - 8; }; a.onclick = () => r.scrollBy({ left: -step(), behavior: still ? 'auto' : 'smooth' }); b.onclick = () => r.scrollBy({ left: step(), behavior: still ? 'auto' : 'smooth' }); r.addEventListener('scroll', sync, { passive: true }); addEventListener('resize', sync); sync(); });
  // services as a list with one open panel
  $('.tb').forEach((t) => { const bs = $('[role=tab]', t), ps = $('[role=tabpanel]', t), pick = (i, f) => { bs.forEach((x, n) => { x.setAttribute('aria-selected', n === i); x.tabIndex = n === i ? 0 : -1; }); ps.forEach((x, n) => x.classList.toggle('on', n === i)); if (f) bs[i].focus(); }; bs.forEach((x, i) => { x.onclick = () => pick(i); x.onkeydown = (e) => { const d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); pick((i + d + bs.length) % bs.length, true); } }; }); pick(0); });
})();
