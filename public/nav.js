// SPDX-License-Identifier: Apache-2.0
// SPDX-FileCopyrightText: The Pumi Authors
// Page navigation for long pages (see nav.css). The rovás stick counts the
// sections read toward the page's total, with the count in words beside it.
(() => {
  const main = document.querySelector('main[data-page]');
  if (!main) return;
  const secs = [...main.querySelectorAll('section[data-nav]')];
  const N = secs.length;
  if (!N) return;
  document.documentElement.classList.add('js');
  document.body.classList.add('has-rail');
  const NS = 'http://www.w3.org/2000/svg';
  const name = s => s.dataset.nav;

  const bar = document.createElement('div');
  bar.className = 'pagebar';
  bar.innerHTML = '<div class="in" style="position:relative"><button class="where" type="button" aria-expanded="false" aria-controls="seclist"><span class="pg"></span><span class="sep" aria-hidden="true">›</span><span class="cur"></span><span class="chev" aria-hidden="true">▾</span></button><div class="prog"><svg class="stick" aria-hidden="true"></svg><span class="count num"></span></div></div>';
  bar.querySelector('.pg').textContent = main.dataset.page;
  const sw = main.querySelector('.switch');
  if (sw) bar.querySelector('.prog').before(sw);

  const list = document.createElement('nav');
  list.className = 'seclist';
  list.id = 'seclist';
  list.setAttribute('aria-label', 'Sections of this page');
  const ol = document.createElement('ol');
  list.innerHTML = '<span class="lbl"></span>';
  list.querySelector('.lbl').textContent = main.dataset.page;
  secs.forEach((s, i) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.href = '#' + s.id;
    a.innerHTML = '<span class="n"></span><span></span>';
    a.firstChild.textContent = String(i + 1).padStart(2, '0');
    a.lastChild.textContent = name(s);
    li.append(a);
    ol.append(li);
  });
  list.append(ol);
  bar.firstChild.append(list);
  main.before(bar);
  const links = [...ol.querySelectorAll('a')];

  const where = bar.querySelector('.where');
  const wide = matchMedia('(min-width:1280px)');
  const close = () => { list.classList.remove('open'); where.setAttribute('aria-expanded', 'false'); };
  where.addEventListener('click', () => {
    if (wide.matches) return;
    const open = list.classList.toggle('open');
    where.setAttribute('aria-expanded', String(open));
  });
  links.forEach(a => a.addEventListener('click', close));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });

  // The stick: an uncut handle on the left, then one notch place per section.
  const svg = bar.querySelector('.stick');
  const H = 22, handle = 22, step = N > 12 ? 8 : 11, W = handle + N * step + 6;
  svg.setAttribute('width', W);
  svg.setAttribute('height', H);
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  const wood = `M0.5 5 L${handle - 4} 3 L${handle - 2} 1.5 L${W - 4} 1.5 L${W - 0.5} 5 L${W - 1} ${H - 1.5} L${handle - 2} ${H - 1.5} L${handle - 4} ${H - 3} L0.5 ${H - 4} Z`;
  svg.innerHTML = `<path class="wood" d="${wood}"/>`;
  const cuts = secs.map((s, i) => {
    const x = handle + i * step + 1;
    const a = document.createElementNS(NS, 'a');
    a.setAttribute('href', '#' + s.id);
    a.setAttribute('tabindex', '-1');
    const p = document.createElementNS(NS, 'path');
    p.setAttribute('class', 'cut');
    const r = document.createElementNS(NS, 'rect');
    r.setAttribute('class', 'hit');
    r.setAttribute('x', x - 1); r.setAttribute('y', 0); r.setAttribute('width', step); r.setAttribute('height', H);
    const t = document.createElementNS(NS, 'title');
    t.textContent = name(s);
    a.append(p, r, t);
    svg.append(a);
    return { p, x };
  });
  const notch = (c, depth) => {
    const w = step - 2;
    c.p.setAttribute('d', depth ? `M${c.x} 1.5 L${c.x + w / 2} ${1.5 + depth} L${c.x + w} 1.5 Z` : '');
  };

  const cur = bar.querySelector('.cur'), count = bar.querySelector('.count');
  let last = -2;
  const update = () => {
    const off = bar.getBoundingClientRect().bottom + innerHeight * 0.3;
    if (wide.matches) list.style.top = Math.max(bar.getBoundingClientRect().bottom + 8, 8) + 'px';
    let k = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top <= off) k = i; });
    const atEnd = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
    if (atEnd) k = N - 1;
    cuts.forEach((c, i) => notch(c, i < k || (atEnd && i === k) ? 11 : i === k ? 5 : 0));
    if (k === last) return;
    last = k;
    cur.textContent = k < 0 ? 'Start' : name(secs[k]);
    count.textContent = k < 0 ? `${N} sections` : `Section ${k + 1} of ${N}`;
    links.forEach((a, i) => a.setAttribute('aria-current', String(i === k)));
  };
  let pending = false;
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; update(); }); } }, { passive: true });
  addEventListener('resize', update);
  update();

  // The story's perspective switch: the choice is kept in the address.
  if (sw) {
    const btns = [...sw.querySelectorAll('button')];
    const set = (as, keep) => {
      const anchor = keep && secs[Math.max(last, 0)];
      const before = anchor && anchor.getBoundingClientRect().top;
      main.dataset.as = as;
      btns.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.as === as)));
      if (keep) {
        const u = new URL(location.href);
        u.searchParams.set('as', as);
        history.replaceState(null, '', u);
      }
      if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - before);
      update();
    };
    btns.forEach(b => b.addEventListener('click', () => set(b.dataset.as, true)));
    const q = new URLSearchParams(location.search).get('as');
    set(btns.some(b => b.dataset.as === q) ? q : btns[0].dataset.as, false);
  }
})();
