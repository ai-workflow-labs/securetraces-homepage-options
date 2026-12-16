// Preview tool: move between the nine options and stay on the same section.
(() => {
  const all = [['a','Blue town',['#0f3df3','#9db2fb','#f1f6ff']],['b','Contour',['#171c24','#0b6fae','#f1f4f7']],['c','Mosaic',['#0f3df3','#0ce0f8','#dcecff']],['d','Five layers',['#0ce0f8','#0766f6','#f3f5f9']],['e','Night shift',['#050b1e','#0f3df3','#ff8a3d']],['f','One line',['#0f3df3','#0ce0f8','#ffffff']],['g','On the record',['#c9330a','#111111','#ffffff']],['h','One second',['#06281f','#e0f1e7','#ffc35c']],['i','Still life',['#14203a','#fdefc6','#ffd975']]];
  const groups = [['Top picks', 0, 2], ['Live brand colors', 2, 6], ['Other colors', 6, 9]], cur = (location.pathname.match(/option-([a-i])/) || [])[1]; if (!cur) return;
  const at = all.findIndex((o) => o[0] === cur), url = (i) => 'option-' + all[(i + all.length) % all.length][0] + '.html';
  const item = (o) => `<a href="option-${o[0]}.html"${o[0] === cur ? ' aria-current="page"' : ''}><i aria-hidden="true">${o[2].map((c) => `<b style="background:${c}"></b>`).join('')}</i>Option ${o[0].toUpperCase()}: ${o[1]}</a>`;
  const letter = (o) => `<a href="option-${o[0]}.html"${o[0] === cur ? ' aria-current="page"' : ''} aria-label="Option ${o[0].toUpperCase()}, ${o[1]}" title="${o[1]}">${o[0].toUpperCase()}</a>`;
  const n = document.createElement('nav'); n.className = 'osw'; n.setAttribute('aria-label', 'Switch design option');
  n.innerHTML = `<div class="all" hidden>${groups.map(([t, x, y]) => `<p>${t}</p>${all.slice(x, y).map(item).join('')}`).join('')}</div><div class="bar"><a href="${url(at - 1)}" aria-label="Previous option">←</a><button class="nm" type="button" aria-expanded="false">Option ${cur.toUpperCase()}<span class="tt">: ${all[at][1]}</span></button><div class="ls">${groups.map(([, x, y]) => `<span></span>${all.slice(x, y).map(letter).join('')}`).join('')}<span></span></div><a href="${url(at + 1)}" aria-label="Next option">→</a></div>`;
  document.body.append(n);
  const list = n.querySelector('.all'), btn = n.querySelector('.nm'), show = (o) => { list.hidden = !o; btn.setAttribute('aria-expanded', o); };
  btn.addEventListener('click', () => show(list.hidden));
  document.addEventListener('click', (e) => { if (!n.contains(e.target)) show(false); });
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { show(false); btn.focus(); } });
  n.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (!a) return;
    let id = ''; document.querySelectorAll('main section[id]').forEach((s) => { if (s.getBoundingClientRect().top <= innerHeight * .4) id = s.id; });
    if (scrollY > 80 && id) a.href = a.getAttribute('href').split('#')[0] + '#' + id;
  });
})();
