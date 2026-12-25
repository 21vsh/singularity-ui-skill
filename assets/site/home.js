const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];

// Compare: the range input is the control, so mouse, touch and arrow keys all work.
const cmp = $('#cmp'), x = $('#cmp-x');
const set = v => { cmp.style.animation = 'none'; cmp.style.setProperty('--x', v + '%'); };
x.addEventListener('input', () => set(x.value));
cmp.addEventListener('pointerdown', e => { const r = cmp.getBoundingClientRect(); x.value = (e.clientX - r.left) / r.width * 100; set(x.value); });

const ALT = {
  mellow: ['The same brief as a generic page: a purple gradient, a gradient headline and three equal cards', 'Mellow, an avatar chat, made with Singularity UI: a black page, a lime headline and four bright character cards'],
  'atelier-noor': ['The same brief as a generic page: a centred purple headline and three rating boxes', 'Atelier Noor, a ceramics studio, made with Singularity UI: a large serif headline and pots in red, blue, green and yellow'],
  switchyard: ['The same brief as a generic page: a purple sidebar and eight equal cards with emoji', 'Switchyard, an integrations page, made with Singularity UI: a quiet field of tool icons around one green tile'],
};
const load = src => { const i = new Image(); i.src = src; return i.decode().catch(() => {}); };
let pick = 0;
$$('[data-brief]').forEach(b => b.addEventListener('click', async () => {
  const s = b.dataset.brief, n = ++pick, src = k => `assets/site/${s}-${k}.webp`;
  $$('[data-brief]').forEach(o => o.setAttribute('aria-pressed', o === b));
  await Promise.all([load(src('before')), load(src('after'))]);
  if (n !== pick) return;
  $('#cmp-before').src = src('before'); $('#cmp-after').src = src('after');
  [$('#cmp-before').alt, $('#cmp-after').alt] = ALT[s];
}));

// Copy buttons: the hero has one in the page; each agent row gets an icon button here.
$$('#agents li').forEach(li => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'icon'; b.dataset.copy = $('code', li).textContent;
  b.setAttribute('aria-label', `Copy the command for ${$('b', li).textContent}`); b.title = 'Copy';
  b.innerHTML = '<svg aria-hidden="true"><use href="#copy"/></svg>'; li.append(b);
});
$$('[data-copy]').forEach(b => b.addEventListener('click', async () => {
  const use = $('use', b), word = $('span', b);
  try { await navigator.clipboard.writeText(b.dataset.copy); }
  catch { $('#say').textContent = 'Could not copy. Select the command and copy it.'; const c = $('code', b.parentElement), r = document.createRange(); r.selectNodeContents(c); getSelection().removeAllRanges(); getSelection().addRange(r); return; }
  use.setAttribute('href', '#done'); if (word) word.textContent = 'Copied'; $('#say').textContent = 'Command copied';
  clearTimeout(b.t); b.t = setTimeout(() => { use.setAttribute('href', '#copy'); if (word) word.textContent = 'Copy'; $('#say').textContent = ''; }, 1800);
}));

// Examples: a still picture until a mouse or the keyboard rests on it, then its animation.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) $$('.grid a').forEach(a => {
  const img = $('img', a), still = img.getAttribute('src'), loop = img.dataset.loop; if (!loop) return;
  let on = false;
  const start = async () => { on = true; await load(loop); if (on) img.src = loop; }, stop = () => { on = false; img.src = still; };
  a.addEventListener('pointerenter', e => e.pointerType === 'mouse' && start()); a.addEventListener('pointerleave', stop);
  a.addEventListener('focus', () => a.matches(':focus-visible') && start()); a.addEventListener('blur', stop);
});
