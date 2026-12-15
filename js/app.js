'use strict';
const $ = (s) => document.querySelector(s);
const esc = (s) => String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const ALL = HEROES.concat(LOCAL_HEROES);
const catOf = (id) => CATEGORIES.find(c => c.id === id);
const regOf = (id) => REGIONS.find(r => r.id === id);
/* Apostrof turlarini birxillashtiradi: o‘ = o' = oʻ */
const norm = (s) => s.toLowerCase().replace(/[‘’ʻʼ'`]/g, '');

const initials = (name) => name.replace(/\(.*?\)/g,'').split(/\s+/)
  .filter(w => w && !/^(al-|at-|ibn|imom|amir|mirzo|abu)/i.test(w)).slice(0,2).map(w => w[0]).join('') || name[0];

function avatar(p){
  const img = p.rasm ? `<img src="${esc(p.rasm)}" alt="${esc(p.ism)} surati">` : '';
  return `<div class="avatar" aria-hidden="${p.rasm?'false':'true'}"><span>${esc(initials(p.ism))}</span><em>${catOf(p.kat).belgi}</em>${img}</div>`;
}
function card(p){
  return `<article class="card">${avatar(p)}<div class="card-body">
    <span class="tag">${catOf(p.kat).nom}</span><h3>${esc(p.ism)}</h3>
    <div class="meta">📅 ${esc(p.yillar)}<br>📍 ${esc(p.joy)}<br>💼 ${esc(p.soha)}</div>
    <p>${esc(p.qisqa)}</p><a class="btn blue" href="qahramon.html?id=${encodeURIComponent(p.id)}">Batafsil →</a></div></article>`;
}
function render(el, list, emptyText){
  el.innerHTML = list.length ? list.map(card).join('') : `<div class="empty">${emptyText || 'Hech narsa topilmadi. Boshqa so‘z yoki filtrni sinab ko‘ring.'}</div>`;
}

/* Umumiy: mobil menyu, yuqoriga tugmasi, animatsiya */
function initCommon(){
  const burger = $('.burger'), nav = $('.nav');
  const setMenu = (open) => {
    nav.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Menyuni yopish' : 'Menyuni ochish');
  };
  burger.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  const top = $('.to-top');
  addEventListener('scroll', () => top.classList.toggle('show', scrollY > 400), {passive:true});
  top.addEventListener('click', () => scrollTo({top:0, behavior:'smooth'}));
  if ('IntersectionObserver' in window){
    document.documentElement.classList.add('js');
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting){ e.target.classList.add('seen'); io.unobserve(e.target); } }));
    document.querySelectorAll('.reveal').forEach(el => io.observe(el));
  }
}

const PAGES = {
  index(){
    const stats = [[ALL.length,'qahramon va ibratli inson'],[CATEGORIES.length,'faoliyat yo‘nalishi'],[REGIONS.length,'hudud sahifasi'],[ALL.filter(p=>p.hudud==='andijon').length,'andijonlik shaxs']];
    $('#stats').innerHTML = stats.map(([n,t]) => `<div class="stat"><b>${n}</b><span>${t}</span></div>`).join('');
    render($('#featured'), ALL.filter(p => p.mashhur).slice(0,8));
  },
  qahramonlar(){
    const q = $('#q'), kat = $('#kat'), hud = $('#hudud');
    CATEGORIES.forEach(c => kat.add(new Option(c.nom, c.id)));
    REGIONS.forEach(r => hud.add(new Option(r.nom, r.id)));
    const params = new URLSearchParams(location.search);
    q.value = params.get('q') || '';
    kat.value = catOf(params.get('kat')) ? params.get('kat') : '';
    hud.value = regOf(params.get('hudud')) ? params.get('hudud') : '';
    const apply = () => {
      const s = norm(q.value.trim());
      const list = ALL.filter(p =>
        (!kat.value || p.kat === kat.value) && (!hud.value || p.hudud === hud.value) &&
        (!s || norm([p.ism,p.soha,p.joy,p.qisqa,p.yillar,regOf(p.hudud)?.nom||''].join(' ')).includes(s)));
      $('#count').textContent = `Topildi: ${list.length} ta`;
      render($('#list'), list);
    };
    q.addEventListener('input', apply);
    kat.addEventListener('change', apply);
    hud.addEventListener('change', apply);
    $('#reset').addEventListener('click', () => { q.value = kat.value = hud.value = ''; apply(); });
    apply();
  },
  qahramon(){
    const p = ALL.find(x => x.id === new URLSearchParams(location.search).get('id'));
    const box = $('#detail');
    if (!p){
      box.innerHTML = '<section class="section wrap"><h1>Qahramon topilmadi</h1><p><a href="qahramonlar.html">Ro‘yxatga qaytish</a></p></section>';
      return;
    }
    document.title = `${p.ism} | Mahalliy Qahramonlar`;
    box.innerHTML = `<section class="page-banner"><div class="wrap"><h1>${esc(p.ism)}</h1><p>${esc(p.qisqa)}</p></div></section>
    <section class="section wrap detail"><div>${avatar(p)}<p class="note">${p.rasm?'':'Ramziy belgi, portret emas.'}</p></div>
    <div><dl><dt>Yillar</dt><dd>${esc(p.yillar)}</dd><dt>Tug‘ilgan joyi</dt><dd>${esc(p.joy)}</dd>
    <dt>Hudud</dt><dd>${esc(regOf(p.hudud)?.nom || 'O‘zbekistondan tashqarida')}</dd><dt>Soha</dt><dd>${esc(p.soha)}</dd><dt>Yo‘nalish</dt><dd>${catOf(p.kat).nom}</dd></dl>
    <h2>Hayoti va faoliyati</h2><p>${esc(p.hayot)}</p>
    <h2>Yutuqlari va mukofotlari</h2><ul>${p.yutuq.map(y=>`<li>${esc(y)}</li>`).join('')}</ul>
    <p><a href="https://uz.wikipedia.org/w/index.php?search=${encodeURIComponent(p.ism)}" target="_blank" rel="noopener">Qo‘shimcha o‘qish: Vikipediyadan qidirish ↗</a></p>
    <a class="btn blue" href="qahramonlar.html">← Ro‘yxatga qaytish</a></div></section>`;
  },
  yonalishlar(){
    $('#cats').innerHTML = CATEGORIES.map(c => `<a class="tile" href="qahramonlar.html?kat=${c.id}"><div class="ico">${c.belgi}</div><h3>${c.nom}</h3><p>${c.tavsif}</p><small>${ALL.filter(p=>p.kat===c.id).length} ta shaxs →</small></a>`).join('');
  },
  hududlar(){
    const box = $('#regions');
    box.innerHTML = REGIONS.map(r => `<button type="button" class="chip" data-id="${r.id}">${r.nom}</button>`).join('');
    const select = (id) => {
      const r = regOf(id) || REGIONS[0];
      const list = ALL.filter(p => p.hudud === r.id);
      box.querySelectorAll('.chip').forEach(b => { b.classList.toggle('on', b.dataset.id === r.id); b.setAttribute('aria-pressed', b.dataset.id === r.id); });
      $('#regionInfo').innerHTML = `<h2>${r.nom}</h2><p><b>Markazi:</b> ${r.markaz}</p><p>${r.tavsif}</p><p><b>Saytdagi shaxslar:</b> ${list.length} ta</p>`;
      render($('#regionList'), list, 'Bu hudud bo‘yicha tekshirilgan ma’lumot hali kiritilmagan. Taklifingizni “Bog‘lanish” sahifasi orqali yozing.');
    };
    box.addEventListener('click', e => { const b = e.target.closest('.chip'); if (b){ select(b.dataset.id); history.replaceState(null,'','#'+b.dataset.id); } });
    select(location.hash.slice(1));
  },
  xojaobod(){
    const d = DISTRICT;
    $('#facts').innerHTML = [[d.tashkil,'tashkil etilgan yili'],[d.maydon,'maydoni'],[d.aholi,'aholisi'],[d.markaz,'ma’muriy markazi'],[d.posyolkalar.join(', '),'shaharchalari']]
      .map(([a,b]) => `<div class="stat"><b>${a}</b><span>${b}</span></div>`).join('');
    const box = $('#local');
    if (LOCAL_HEROES.length){ box.className = 'cards'; render(box, LOCAL_HEROES); }
    else box.innerHTML = '<div class="empty"><h3>Ma’lumot yig‘ilmoqda</h3><p>Tumanda tug‘ilgan shaxslar haqidagi tasdiqlangan ma’lumotlar hali kiritilmagan. Hokimlik, maktab muzeyi yoki oila arxivi ma’lumotlariga ega bo‘lsangiz, yuboring.</p><a class="btn gold" href="boglanish.html">Ma’lumot yuborish</a></div>';
    render($('#andijon'), ALL.filter(p => p.hudud === 'andijon'));
  },
  boglanish(){
    const form = $('#contact');
    const rules = {
      ism: v => v.length >= 2 ? '' : 'Ismingizni kiriting (kamida 2 ta belgi).',
      email: v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : 'To‘g‘ri elektron pochta kiriting.',
      xabar: v => v.length >= 10 ? '' : 'Xabar kamida 10 ta belgidan iborat bo‘lsin.'
    };
    const check = (name) => {
      const el = form.elements[name], msg = rules[name](el.value.trim());
      el.classList.toggle('invalid', !!msg);
      el.nextElementSibling.textContent = msg;
      return !msg;
    };
    Object.keys(rules).forEach(n => form.elements[n].addEventListener('input', () => { if (form.elements[n].classList.contains('invalid')) check(n); }));
    form.addEventListener('submit', e => {
      e.preventDefault();
      $('#success').textContent = '';
      if (!Object.keys(rules).map(check).every(Boolean)) return;
      const msg = {sana:new Date().toISOString()};
      Object.keys(rules).forEach(n => msg[n] = form.elements[n].value.trim());
      let saved = true;
      try {
        const all = JSON.parse(localStorage.getItem('xabarlar') || '[]');
        all.push(msg);
        localStorage.setItem('xabarlar', JSON.stringify(all));
      } catch (err) { saved = false; }
      $('#success').textContent = saved ? `Rahmat, ${msg.ism}! Xabaringiz brauzeringizda saqlandi.` : 'Brauzer xotirasi o‘chirilgan, xabar saqlanmadi.';
      if (saved) form.reset();
    });
  }
};

initCommon();
PAGES[document.body.dataset.page]?.();
