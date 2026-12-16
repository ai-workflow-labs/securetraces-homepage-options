// Menu and contact form, shared by every option.
(() => {
  const b = document.querySelector('[data-menu]'), n = document.getElementById('menu'), root = document.documentElement;
  const dds = [...document.querySelectorAll('.dd')];
  const open = (d, o) => { d.classList.toggle('open', o); d.querySelector('button').setAttribute('aria-expanded', o); };
  dds.forEach((d) => {
    d.querySelector('button').addEventListener('click', () => { const o = !d.classList.contains('open'); dds.forEach((x) => open(x, x === d && o)); });
    d.addEventListener('focusout', (e) => { if (!d.contains(e.relatedTarget) && e.relatedTarget) open(d, false); });
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.dd')) dds.forEach((d) => open(d, false)); });
  const set = (o) => { if (!b) return; b.setAttribute('aria-expanded', o); root.classList.toggle('menu-open', o); b.querySelector('[data-t]').textContent = o ? 'Close' : 'Menu'; };
  if (b && n) { b.addEventListener('click', () => set(b.getAttribute('aria-expanded') !== 'true')); n.addEventListener('click', (e) => { if (e.target.closest('a')) set(false); }); }
  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    const d = dds.find((x) => x.classList.contains('open')); if (d) { open(d, false); d.querySelector('button').focus(); return; }
    if (b && b.getAttribute('aria-expanded') === 'true') { set(false); b.focus(); }
  });
  document.querySelectorAll('form[data-form]').forEach((f) => {
    const msg = { name: 'Please add your name.', email: 'Please add a work email we can reply to.', message: 'Please tell us how we can help.' };
    const check = (i) => { const e = document.getElementById(i.getAttribute('aria-describedby')); if (!e) return true; const ok = i.checkValidity(); e.textContent = ok ? '' : msg[i.name]; i.setAttribute('aria-invalid', !ok); return ok; };
    f.noValidate = true;
    // Clear a message while typing, and never move the form while the button is being pressed.
    f.addEventListener('input', (e) => { if (e.target.getAttribute('aria-invalid') === 'true') check(e.target); });
    f.addEventListener('focusout', (e) => { if (e.target.value && !(e.relatedTarget && e.relatedTarget.matches('button'))) check(e.target); });
    f.addEventListener('submit', (e) => {
      e.preventDefault();
      const bad = [...f.elements].filter((i) => i.name && !check(i));
      if (bad.length) { bad[0].focus(); return; }
      f.querySelector('[data-done]').textContent = 'Looks good. This page is a design preview, so nothing was sent.';
    });
  });
})();
