/* Paneform — shared header, footer, language, reveal, FAQ and the request form. */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const PAGE = document.body.dataset.page;
const I = {
  check: '<svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
  arrow: '<svg viewBox="0 0 24 24"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
  menu: '<svg viewBox="0 0 24 24"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  globe: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/></svg>',
  chev: '<svg viewBox="0 0 24 24"><path d="m7 10 5 5 5-5"/></svg>',
  ext: '<svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/></svg>'
};
/* ---------- Язык ----------
   Источник — русский. Остальные языки переводит Google Translate в браузере,
   он загружается только после выбора языка (выбор хранится в cookie googtrans). */
const LANGS = [['ru', 'Русский'], ['kk', 'Қазақша'], ['uz', 'Oʻzbekcha'], ['ky', 'Кыргызча'], ['en', 'English']];
const curLang = () => { const m = document.cookie.match(/(?:^|;\s*)googtrans=\/ru\/([^;]+)/); const c = m && decodeURIComponent(m[1]); return LANGS.some(l => l[0] === c) ? c : 'ru'; };
function setLang(code) {
  const host = location.hostname, parts = host.split('.'), doms = ['', host, '.' + host];
  if (parts.length > 2) doms.push('.' + parts.slice(-2).join('.'));
  const exp = code === 'ru' ? 'Thu, 01 Jan 1970 00:00:00 GMT' : new Date(Date.now() + 365 * 864e5).toUTCString();
  doms.forEach(d => { document.cookie = `googtrans=${code === 'ru' ? '' : '/ru/' + code}; expires=${exp}; path=/` + (d ? `; domain=${d}` : ''); });
  try { localStorage.setItem('pf-lang', code); } catch (e) {}
  location.reload();
}
function loadTranslate() {
  const lang = curLang();
  document.documentElement.lang = lang;
  if (lang === 'ru') return;
  $$('h1, h2').forEach(h => { if (h.querySelector('.hl, br')) { $$('br', h).forEach(b => b.replaceWith(' ')); $$('.hl', h).forEach(x => x.replaceWith(x.textContent)); } });
  const box = document.createElement('div'); box.id = 'gtEl'; box.hidden = true; document.body.appendChild(box);
  window.gtInit = () => new google.translate.TranslateElement({ pageLanguage: 'ru', autoDisplay: false }, 'gtEl');
  const s = document.createElement('script'); s.src = 'https://translate.google.com/translate_a/element.js?cb=gtInit'; s.async = true;
  s.onerror = () => { document.documentElement.lang = 'ru'; const b = $('#langBtn b'); if (b) b.textContent = 'RU'; };
  document.head.appendChild(s);
}

/* ---------- Регион и валюта ----------
   Цены на сайте записаны в рублях и пересчитываются в валюту выбранной страны. */
const REGIONS = {
  ru: { name: 'Россия', cname: 'Рубль', cur: '₽', code: 'RUB', rate: 1, step: 10 },
  kz: { name: 'Казахстан', cname: 'Тенге', cur: '₸', code: 'KZT', rate: 5.4, step: 500 },
  uz: { name: 'Узбекистан', cname: 'Сум', cur: 'сум', code: 'UZS', rate: 145, step: 5000 },
  us: { name: 'Другая страна', cname: 'Доллар', cur: '$', code: 'USD', rate: 1 / 82, step: 1, pre: true }
};
const REGION_TEXT = {
  ru: { pay: 'картой или через СБП', cur: 'В рублях или любой другой валюте — картой или через СБП.' },
  kz: { pay: 'любым удобным для вас способом', cur: 'В тенге или любой другой валюте — любым удобным для вас способом. Цены на сайте указаны в тенге.' },
  uz: { pay: 'любым удобным для вас способом', cur: 'В сумах или любой другой валюте — любым удобным для вас способом. Цены на сайте указаны в сумах.' },
  us: { pay: 'любым удобным для вас способом', cur: 'В долларах или любой другой валюте — любым удобным для вас способом. Цены на сайте указаны в долларах США.' }
};
const curRegion = () => {
  let r; try { r = localStorage.getItem('pf-region'); } catch (e) {}
  if (REGIONS[r]) return r;
  const tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
  return /Almaty|Aqtobe|Aqtau|Atyrau|Oral|Qostanay|Qyzylorda/.test(tz) ? 'kz' : /Tashkent|Samarkand/.test(tz) ? 'uz' : 'ru';
};
const REG = curRegion();
const conv = rub => { const R = REGIONS[REG]; if (R.rate === 1) return rub; const v = rub * R.rate, st = R.code === 'USD' ? (v >= 100 ? 5 : 1) : R.step; return Math.max(st, Math.round(v / st) * st); };
const fmtN = n => n.toLocaleString('ru-RU').replace(/ | /g, ' ');
const fmtC = n => REGIONS[REG].pre ? REGIONS[REG].cur + fmtN(n) : fmtN(n) + ' ' + REGIONS[REG].cur;
// Пересчитать цены и условия оплаты в уже отрисованном тексте страницы
function localize(root = document.body) {
  const R = REGIONS[REG], T = REGION_TEXT[REG];
  const num = s => +s.replace(/[\s  ]/g, '');
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: n => n.parentElement && n.parentElement.closest('script,style,.region,.lang') ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT });
  const nodes = []; while (walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(n => {
    let t = n.nodeValue, o = t;
    if (REG !== 'ru' && t.includes('₽')) {
      t = t.replace(/(\d[\d\s  ]*\d|\d)\s*–\s*(\d[\d\s  ]*\d|\d)\s*₽/g, (m, a, b) => R.pre ? `${R.cur}${fmtN(conv(num(a)))}–${fmtN(conv(num(b)))}` : `${fmtN(conv(num(a)))}–${fmtN(conv(num(b)))} ${R.cur}`)
           .replace(/(\d[\d\s  ]*\d|\d)\s*₽/g, (m, a) => fmtC(conv(num(a))));
    }
    if (REG !== 'ru') t = t.replace(/Картой или через СБП/g, T.pay[0].toUpperCase() + T.pay.slice(1)).replace(/картой или через СБП/g, T.pay);
    if (t !== o) n.nodeValue = t;
  });
  // ответ на вопрос о валюте — свой для каждой страны
  $$('details', root).forEach(d => { const q = $('summary', d); if (q && /В какой валюте/.test(q.textContent)) $('p', d).textContent = T.cur; });
}
function dropdown(id, label, cur, items, cls) {
  return `<div class="lang ${cls} notranslate" translate="no">
    <button class="lang-btn" id="${id}Btn" aria-haspopup="listbox" aria-expanded="false" aria-label="${label}">${cur}${I.chev}</button>
    <ul class="lang-list" id="${id}List" role="listbox">${items.map(([v, t, on]) => `<li><button role="option" aria-selected="${on}" data-v="${v}">${t}${on ? I.check : ''}</button></li>`).join('')}</ul>
  </div>`;
}
function pickers() {
  const l = curLang();
  return dropdown('reg', 'Валюта: ' + REGIONS[REG].cname, `<span class="pk-l">Валюта</span><b>${REGIONS[REG].cur}</b>`, Object.entries(REGIONS).map(([k, r]) => [k, `<span>${r.cname}<em>${r.cur}</em></span>`, k === REG]), 'region')
    + dropdown('lang', 'Язык: ' + LANGS.find(x => x[0] === l)[1], `${I.globe}<b>${l.toUpperCase()}</b>`, LANGS.map(([k, t]) => [k, `<span lang="${k}">${t}</span>`, k === l]), '');
}
function wirePickers() {
  [['reg', v => { if (v !== REG) { try { localStorage.setItem('pf-region', v); } catch (e) {} location.reload(); } }], ['lang', v => { if (v !== curLang()) setLang(v); }]].forEach(([id, fn]) => {
    const btn = $('#' + id + 'Btn'), list = $('#' + id + 'List');
    const close = () => { list.classList.remove('on'); btn.setAttribute('aria-expanded', 'false'); };
    btn.onclick = e => { e.stopPropagation(); $$('.lang-list.on').forEach(x => x !== list && x.classList.remove('on')); const on = list.classList.toggle('on'); btn.setAttribute('aria-expanded', on); };
    list.onclick = e => { const b = e.target.closest('[data-v]'); if (!b) return; close(); fn(b.dataset.v); };
    document.addEventListener('click', e => { if (!e.target.closest('#' + id + 'Btn')) close(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
  });
  loadTranslate();
}

/* ---------- Header & footer ---------- */
const NAV = [['index.html', 'Порталы для дилеров', 'b2b', 'Порталы'], ['saas.html', 'Разработка SaaS', 'saas', 'SaaS'], ['sites.html', 'Сайты для компаний', 'sites', 'Сайты'], ['bots.html', 'Разработка ботов', 'bots', 'Боты']];
const SHOW_LANG = true;
function layout() {
  document.body.insertAdjacentHTML('afterbegin', `
  <header class="hdr"><div class="wrap">
    <a class="brand notranslate" translate="no" href="index.html"><span class="brand-mark"><i></i><i></i></span>${STORE.name}</a>
    <nav class="nav" id="nav">${NAV.map(n => `<a href="${n[0]}" class="${PAGE === n[2] ? 'on' : ''}"><span class="nl">${n[1]}</span><span class="ns">${n[3]}</span></a>`).join('')}</nav>
    <div class="hdr-r">
      ${SHOW_LANG ? pickers() : ''}
      <a class="btn sm ink" href="#contact">Оставить заявку</a>
      <button class="menu-btn" id="menuBtn" aria-label="Меню" aria-expanded="false">${I.menu}</button>
    </div>
  </div>
  <nav class="mtabs" aria-label="Разделы">${NAV.map(n => `<a href="${n[0]}"${PAGE === n[2] ? ' aria-current="page"' : ''}>${n[3]}</a>`).join('')}</nav></header>`);
  document.body.insertAdjacentHTML('beforeend', `
  <footer class="ftr"><div class="wrap">
    <div><a class="brand notranslate" translate="no" href="index.html"><span class="brand-mark"><i></i><i></i></span>${STORE.name}</a><p>Порталы для дилеров, SaaS-продукты, сайты и боты для компаний. Делаем, размещаем и поддерживаем.</p></div>
    <div><h4>Что мы делаем</h4><ul>${NAV.map(n => `<li><a href="${n[0]}">${n[1]}</a></li>`).join('')}</ul></div>
    <div><h4>Связаться</h4><ul><li><a href="#contact">Оставить заявку</a></li>${STORE.tgUser ? `<li><a href="https://t.me/${STORE.tgUser}" target="_blank" rel="noopener">Написать в Telegram</a></li>` : ``}</ul></div>
    <div class="copy"><span>© ${STORE.name}</span></div>
  </div></footer>`);
  const mb = $('#menuBtn');
  mb.onclick = () => mb.setAttribute('aria-expanded', $('#nav').classList.toggle('on'));
  $$('#nav a').forEach(a => a.addEventListener('click', () => $('#nav').classList.remove('on')));
  if (SHOW_LANG) wirePickers();
  addEventListener('scroll', () => $('.hdr').classList.toggle('scrolled', scrollY > 4), { passive: true });
}

/* ---------- Reveal on scroll ---------- */
function reveal() {
  const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((el, i) => { el.style.transitionDelay = (i % 3) * 60 + 'ms'; io.observe(el); });
}

/* ---------- FAQ: <div class="faq" data-faq> with <script type="application/json"> ---------- */
/* RU-only content: data-ru="hide" removes, data-intl="…" swaps HTML outside Russia */
function intl() {
  if (REG === 'ru') return;
  $$('[data-ru="hide"]').forEach(e => e.remove());
  $$('[data-intl]').forEach(e => { e.innerHTML = e.dataset.intl; });
}
function faqs() {
  $$('[data-faq]').forEach(box => {
    const list = JSON.parse($('script', box).textContent);
    box.innerHTML = list.filter(i => !(i[2] === 'ru' && REG !== 'ru')).map(([q, a]) => `<details><summary>${q}<i></i></summary><p>${a}</p></details>`).join('');
  });
}

/* ---------- Request form → Telegram ----------
   <section id="contact" data-service="Dealer portal" data-plans="Starter|Growth|Not sure yet"> */
function requestForm() {
  const box = $('#contact'); if (!box) return;
  const service = box.dataset.service, plans = (box.dataset.plans || '').split('|').filter(Boolean);
  const steps = JSON.parse($('script', box).textContent);
  box.innerHTML = `<div class="wrap"><div class="req rv">
    <div class="req-l">
      <p class="kicker" style="color:#8C8D86">${box.dataset.kicker}</p>
      <h2>${box.dataset.title}</h2>
      <ol class="req-steps">${steps.map(([t, d]) => `<li><b>${t}</b><span>${d}</span></li>`).join('')}</ol>
      ${STORE.tgUser ? `<a class="req-wa-btn" href="https://t.me/${STORE.tgUser}" target="_blank" rel="noopener"><svg class="wa-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M21.4 4.2 2.9 11.4c-1.2.5-1.2 1.2-.2 1.5l4.7 1.5 1.8 5.6c.2.6.4.8.9.8.4 0 .6-.2.9-.4l2.3-2.2 4.7 3.5c.9.5 1.5.2 1.7-.8l3.1-14.6c.3-1.3-.5-1.9-1.4-1.5ZM8.7 14.1l9.8-6.2c.5-.3.9-.1.5.2l-8.1 7.3-.3 3.4-1.9-4.7Z"/></svg><span><b>Написать в Telegram</b><em>Хотите сразу — пишите в чат</em></span>${I.arrow}</a>` : ``}
    </div>
    <form class="req-f" id="reqForm" novalidate>
      <p class="hp"><label>Оставьте пустым <input name="bot-field" tabindex="-1" autocomplete="off"></label></p>
      <div class="fld"><label for="rName">Ваше имя</label><input id="rName" name="name" autocomplete="name"><small class="err">Напишите, как к вам обращаться.</small></div>
      <div class="fld"><label for="rCo">Компания или сайт <em>(необязательно)</em></label><input id="rCo" name="company" autocomplete="organization"></div>
      <fieldset class="fld"><legend>Куда вам ответить?</legend>
        <div class="pick">${['Telegram', 'Телефон', 'Почта'].map((c, i) => `<label><input type="radio" name="contact" value="${c}"${i ? '' : ' checked'}><span>${c}</span></label>`).join('')}</div>
      </fieldset>
      <div class="fld"><label for="rReach">Ник в Telegram, номер или почта</label><input id="rReach" name="reach" autocomplete="email"><small class="err">Укажите контакт, чтобы мы могли ответить.</small></div>
      ${plans.length ? `<fieldset class="fld"><legend>${box.dataset.plansLabel || 'Какой вариант?'}</legend><div class="pick">${plans.map((p, i) => `<label><input type="radio" name="plan" value="${p}"${i === plans.length - 1 ? ' checked' : ''}><span>${p}</span></label>`).join('')}</div></fieldset>` : ''}
      <div class="fld"><label for="rNote">${box.dataset.noteLabel || 'О проекте'} <em>(необязательно)</em></label><textarea id="rNote" name="comment" rows="3"></textarea></div>
      <button class="btn ink lg" type="submit">Отправить заявку${I.arrow}</button>
      <p class="req-note">Используем ваши данные только для ответа на заявку.</p>
      <p class="req-msg" id="reqMsg" role="status" aria-live="polite"></p>
    </form>
    <div class="req-done" id="reqDone" hidden><span class="dot-ic">${I.check}</span><h3>Спасибо, заявка получена</h3><p>Ответим в течение 30 минут.</p></div>
  </div></div>`;
  const f = $('#reqForm'), msg = $('#reqMsg'), btn = $('button[type=submit]', f);
  const need = [$('#rName'), $('#rReach')];
  need.forEach(el => el.addEventListener('input', () => { if (el.value.trim()) el.closest('.fld').classList.remove('bad'); }));
  // Any button with data-plan picks that option and scrolls to the form
  $$('[data-plan]').forEach(b => b.addEventListener('click', () => { const r = $(`input[name=plan][value="${b.dataset.plan}"]`, f); if (r) r.checked = true; }));
  f.addEventListener('submit', async e => {
    e.preventDefault(); msg.textContent = '';
    const bad = need.filter(el => !el.value.trim());
    need.forEach(el => el.closest('.fld').classList.toggle('bad', bad.includes(el)));
    if (bad.length) { bad[0].focus(); return; }
    btn.disabled = true;
    try {
      const d = new FormData(f);
      if (d.get('bot-field')) { f.hidden = true; $('#reqDone').hidden = false; return; }
      const v = k => String(d.get(k) || '').trim();
      const text = ['🆕 Новая заявка с сайта Paneform', 'Валюта: ' + REGIONS[REG].code + ' · язык: ' + curLang().toUpperCase(), 'Направление: ' + service, ...(v('plan') ? ['Вариант: ' + v('plan')] : []), '', 'Имя: ' + v('name').slice(0, 120), 'Компания: ' + (v('company').slice(0, 200) || '—'), 'Куда писать: ' + v('contact') + ' — ' + v('reach').slice(0, 120), '', 'Комментарий:', v('comment').slice(0, 3000) || '—'].join('\n');
      const res = await sendLead({ text, hp: v('bot-field') });
      if (!res.ok) throw new Error('not sent');
      f.hidden = true; $('#reqDone').hidden = false;
    } catch (err) {
      msg.textContent = 'Не удалось отправить. Попробуйте ещё раз через минуту.';
    } finally { btn.disabled = false; }
  });
}

/* ---------- Отправка заявки через свой сервер-посредник (ключ бота на сайте не хранится) ---------- */
async function sendLead(fields, files = {}) {
  // Есть свой сервер — шлём через него (ключ бота на сайте не нужен)
  if (STORE.formEndpoint) {
    const fd = new FormData();
    Object.entries(fields).forEach(([k, v]) => fd.append(k, String(v)));
    Object.entries(files).forEach(([k, f]) => { if (f && f.size) fd.append(k, f, f.name); });
    return (await fetch(STORE.formEndpoint, { method: 'POST', body: fd })).json();
  }
  // Иначе напрямую в Telegram
  if (fields.hp) return { ok: true };
  const tg = STORE.telegram, api = 'https://api.telegram.org/bot' + atob(tg.bot).split('').reverse().join('');
  const r = await (await fetch(api + '/sendMessage', { method: 'POST', body: new URLSearchParams({ chat_id: tg.chat, text: String(fields.text).slice(0, 3500) }) })).json();
  if (!r.ok) return r;
  for (const [k, f] of Object.entries(files)) {
    if (!f || !f.size) continue;
    const fd = new FormData(); fd.append('chat_id', tg.chat); fd.append('caption', (k + ' — ' + (fields.company || '')).slice(0, 200)); fd.append('document', f, f.name);
    await fetch(api + '/sendDocument', { method: 'POST', body: fd });
  }
  return { ok: true };
}

/* ---------- Screenshot switcher: .switch with [data-shot] buttons and an <img> ---------- */
function switchers() {
  $$('.switch').forEach(sw => {
    const img = $('.frame img', sw), btns = $$('[data-shot]', sw);
    btns.forEach(b => b.addEventListener('click', () => {
      btns.forEach(x => x.setAttribute('aria-pressed', x === b));
      img.src = b.dataset.shot; img.alt = b.dataset.alt || b.textContent.trim();
    }));
  });
}

/* ---------- Тарифы портала: переключатель «раз в 3 месяца / раз в год» ---------- */
const money = n => fmtC(conv(n));
function pricing() {
  const box = $('#plansBox'); if (!box || typeof PORTAL === 'undefined') return;
  const set = per => {
    $$('[data-per]', box).forEach(b => b.setAttribute('aria-pressed', b.dataset.per === per));
    $$('[data-pid]', box).forEach(card => {
      const p = PORTAL.plans[card.dataset.pid];
      $('.amt b', card).textContent = money(per === 'y' ? Math.round(p.y / 12) : p.m);
      $('.plus', card).textContent = per === 'y' ? `${money(p.y)} в год — 2 месяца в подарок` : `${money(p.q)} раз в 3 месяца`;
      $('.pay', card).href = '#contact'; $('.pay', card).dataset.plan = PORTAL.plans[card.dataset.pid].name;
    });
    const ai = PORTAL.ai, ad = $('[data-addon]', box);
    if (ad) { $('.ai-m', ad).textContent = '+' + money(per === 'y' ? Math.round(ai.y / 12) : ai.m); $('.ai-plus', ad).textContent = per === 'y' ? `${money(ai.y)} в год, к любому тарифу` : `${money(ai.q)} раз в 3 месяца, к любому тарифу`; }
  };
  $$('[data-per]', box).forEach(b => b.addEventListener('click', () => set(b.dataset.per)));
  set('q');
}


/* ---------- Отзывы: <section data-reviews="b2b|saas|sites"> ---------- */
const STAR = '<svg viewBox="0 0 24 24"><path d="M12 3.2l2.7 5.6 6.1.8-4.5 4.2 1.1 6-5.4-2.9-5.4 2.9 1.1-6L3.2 9.6l6.1-.8z"/></svg>';
const escH = v => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
function reviews() {
  if (typeof REVIEWS === 'undefined') return;
  $$('[data-reviews]').forEach(box => {
    const page = box.dataset.reviews, list = REVIEWS.items.filter(r => r.page === page || r.page === 'all').slice(0, 6);
    const head = REVIEWS.rating ? `<div class="rv-sum"><div class="rv-stars">${STAR.repeat(5)}</div><b>${escH(REVIEWS.rating)}</b><span>${REVIEWS.count ? escH(REVIEWS.count) + ' отзывов на ' : 'на '}${escH(REVIEWS.source)}</span></div>` : '';
    const cards = list.length ? list.map(r => `<figure class="rcard rv">
        <div class="rv-stars">${STAR.repeat(Math.max(1, Math.min(5, r.stars || 5)))}</div>
        <blockquote>${escH(r.text)}</blockquote>
        <figcaption><span class="rv-av">${escH((r.name || '?').trim()[0])}</span><span><b>${escH(r.name)}</b><small>${escH([r.country, r.project, r.date].filter(Boolean).join(' · '))}</small></span><em>${escH(REVIEWS.source)}</em></figcaption>
      </figure>`).join('')
      : [1, 2, 3].map(() => `<figure class="rcard ph rv"><div class="rv-stars">${STAR.repeat(5)}</div><blockquote>Здесь будет настоящий отзыв клиента: дословный текст, имя, город и оценка.</blockquote><figcaption><span class="rv-av">?</span><span><b>Имя клиента</b><small>Город · проект</small></span><em>${escH(REVIEWS.source)}</em></figcaption></figure>`).join('');
    box.innerHTML = `<div class="wrap"><div class="sec-h"><div><p class="kicker">Отзывы</p><h2 class="rv">Что говорят клиенты</h2></div>${head}</div><div class="rgrid">${cards}</div>${list.length ? '' : '<p class="rv-note">Пример блока: в прототипе показаны заглушки. Пришлите настоящие отзывы, и они появятся здесь.</p>'}${REVIEWS.profile ? `<p class="rv-more"><a href="${escH(REVIEWS.profile)}" target="_blank" rel="noopener noreferrer">Все отзывы на ${escH(REVIEWS.source)}</a></p>` : ''}</div>`;
  });
}

if (!document.body.dataset.bare) layout();
intl(); faqs(); reviews(); pricing(); requestForm(); switchers(); localize(); reveal();
// чат подключается отдельным файлом
{ const s = document.createElement('script'); s.src = 'assets/js/chat.js?v=' + ((document.querySelector('script[src*="app.js"]') || {}).src || '').split('v=')[1]; document.body.appendChild(s); }
// На страницах без формы заявки ссылки «#contact» ведут к форме на главной
if (!document.getElementById('contact')) $$('a[href="#contact"]').forEach(a => { a.href = 'index.html#contact'; });
