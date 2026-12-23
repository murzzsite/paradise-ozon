const LEAD_ENDPOINT = 'https://lead-relay.leestygpt.workers.dev/lead/EMM9R4YBG2';
(() => {
  const root = document.documentElement;
  root.classList.add('js');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) root.classList.add('rm');
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];
  const safe = fn => { try { fn(); } catch (e) { console.error(e); } };
  const NB = ' ';
  const rub = n => Math.round(n).toLocaleString('ru-RU').replace(/\s/g, NB) + NB + '₽';
  const sgn = n => (n < 0 ? '−' : '+') + rub(Math.abs(n));

  // шапка
  safe(() => {
    const h = $('#header');
    const f = () => h.classList.toggle('scrolled', scrollY > 24);
    addEventListener('scroll', f, { passive: true }); f();
  });

  // плавный переход по якорям
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
    const id = a.getAttribute('href');
    if (id.length < 2) return;
    const t = $(id); if (!t) return;
    e.preventDefault();
    const top = t.getBoundingClientRect().top + scrollY - (id === '#contact' ? 0 : 20);
    scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
  }));

  // ситуации
  safe(() => {
    const SEG = {
      a: {
        title: 'Хотите продавать на Ozon, но не знаете, заработаете ли',
        body: 'Комиссия доходит до 52 % цены, к ней добавляются логистика и реклама. Ошибка становится понятна только после вложений в товар и запуск.',
        who: 'Для производителей, дистрибьюторов и импортёров с оборотом от 50 млн ₽ в оффлайне, у которых нет магазина на маркетплейсах.',
        free: 'Оценка ниши по реальным данным продаж',
        get: 'Получите рейтинг ниши и порог себестоимости, при котором нет убытка.',
        nextK: 'Если решите идти дальше', next: 'Расчёт экономики по вашим товарам: 20 000 ₽ и 2–3 рабочих дня.',
        obj: '«Ozon заберёт всю маржу, выходить туда невыгодно». Проверим на цифрах: при какой себестоимости и цене ваш товар работает без убытка.',
        cta: 'Получить оценку ниши', sel: 0
      },
      b: {
        title: 'Продаёте на Wildberries, а магазина на Ozon нет',
        body: 'Оборот на одной площадке не гарантирует прибыль на другой: комиссия, логистика и реклама считаются по-своему. Посчитаем, будет ли ваш товар приносить прибыль на Ozon, а не только оборот.',
        who: 'Для селлеров Wildberries, которые ещё не заходили на Ozon.',
        free: 'Оценка ниши по реальным данным продаж',
        get: 'Получите рейтинг ниши и порог себестоимости, при котором нет убытка.',
        nextK: 'Если решите идти дальше', next: 'Расчёт экономики по вашим товарам: 20 000 ₽ и 2–3 рабочих дня.',
        obj: '«Ozon заберёт всю маржу, выходить туда невыгодно». Проверим на цифрах до того, как вы закупите товар под новую площадку.',
        cta: 'Получить оценку ниши', sel: 1
      },
      c: {
        title: 'Магазин на Ozon есть, а продажи не растут',
        body: 'Реклама съедает маржу, продажи встали или не растут. Бюджет уходит, а непонятно куда и что даёт результат.',
        who: 'Для селлеров с действующим кабинетом на Ozon.',
        free: 'Аудит кабинета перед стартом',
        get: 'Покажем, где сливается рекламный бюджет, и дадим план роста.',
        nextK: 'Результат', next: 'Рост оборота при контролируемом ДРР: +81 % при ДРР 7 % у ювелирки, +106 % при ДРР 14 % у косметики.',
        obj: '«Уже пробовал менеджеров или агентство, толку не было» или «Дорого, а результат не гарантирован». Поэтому сначала юнит-экономика, потом бюджет, раз в неделю отчёт о том, куда ушли деньги.',
        cta: 'Получить аудит кабинета', sel: 2
      }
    };
    const pane = $('#pane'), tabs = $$('.tab');
    const set = (k, instant) => {
      const s = SEG[k];
      $('#pTitle').textContent = s.title; $('#pBody').textContent = s.body; $('#pWho').textContent = s.who;
      $('#pFree').textContent = s.free; $('#pGet').textContent = s.get;
      $('#pNextK').textContent = s.nextK; $('#pNext').textContent = s.next;
      $('#pObj').textContent = s.obj; $('#pCta span').textContent = s.cta;
      $('#pCta').dataset.sel = s.sel;
      tabs.forEach(t => { const on = t.dataset.seg === k; t.classList.toggle('is-on', on); t.setAttribute('aria-selected', on); });
      pane.setAttribute('aria-labelledby', 'tab-' + k);
    };
    tabs.forEach(t => t.addEventListener('click', () => {
      if (t.classList.contains('is-on')) return;
      if (reduce) return set(t.dataset.seg);
      pane.classList.add('swap');
      setTimeout(() => { set(t.dataset.seg); pane.classList.remove('swap'); }, 220);
    }));
    $('#pCta').addEventListener('click', e => { $('#segSel').selectedIndex = +e.currentTarget.dataset.sel; });
    set('a');
  });

  // калькулятор
  let calcTouched = false, calcText = '';
  safe(() => {
    const g = id => $('#' + id);
    const P = g('cP'), C = g('cC'), L = g('cL'), M = g('cM'), A = g('cA'), T = g('cT');
    const names = { cost: 'Себестоимость', comm: 'Комиссия Ozon', log: 'Логистика', ads: 'Реклама', tax: 'Налог', profit: 'Прибыль' };
    const cols = { cost: '#BFC9E8', comm: '#F1117E', log: '#F666A9', ads: '#F9A3CB', tax: '#FCD0E4', profit: '#2BB673' };
    const render = () => {
      const p = Math.max(1, +P.value || 0), c = +C.value || 0, l = +L.value || 0;
      const comm = p * M.value / 100, ads = p * A.value / 100, tax = p * T.value / 100;
      const costs = c + comm + l + ads + tax, profit = p - costs, thr = p - comm - l - ads - tax;
      g('oM').textContent = M.value + ' %'; g('oA').textContent = A.value + ' %'; g('oT').textContent = T.value + ' %';
      const v = { cost: c, comm, log: l, ads, tax, profit: Math.max(0, profit) };
      const sumPct = costs / p * 100, scale = Math.max(100, sumPct);
      $$('#bar i').forEach(i => { i.style.width = (v[i.dataset.k] / p * 100 / scale * 100) + '%'; });
      g('barLine').style.left = (100 / scale * 100) + '%';
      g('legend').innerHTML = Object.keys(names).map(k => {
        const val = k === 'profit' ? profit : v[k];
        return `<li><i style="background:${cols[k]}"></i>${names[k]}<b>${rub(val).replace('-', '−')} · ${Math.round(val / p * 100)} %</b></li>`;
      }).join('');
      const rP = g('rP');
      rP.textContent = sgn(profit); rP.className = 'res__v ' + (profit > 0.5 ? 'pos' : profit < -0.5 ? 'neg' : '');
      g('rPd').textContent = profit >= 0 ? 'Маржа ' + Math.round(profit / p * 100) + ' %' : 'Убыток на каждой проданной единице';
      g('rT').textContent = thr > 0 ? rub(thr) : '0' + NB + '₽';
      g('rTd').textContent = thr <= 0 ? 'Комиссия, логистика и реклама съедают всю цену' : (c <= thr ? 'Запас до порога ' + rub(thr - c) : 'Ваша себестоимость выше порога на ' + rub(c - thr));
      calcText = `Калькулятор: цена ${Math.round(p)} ₽, себестоимость ${Math.round(c)} ₽, комиссия ${M.value} %, логистика ${Math.round(l)} ₽, ДРР ${A.value} %, налог ${T.value} %. Прибыль с единицы ${Math.round(profit)} ₽, порог себестоимости ${Math.round(thr)} ₽.`;
    };
    [P, C, L, M, A, T].forEach(e => e.addEventListener('input', () => { calcTouched = true; render(); }));
    render();
  });

  // манифест: слова проявляются по скроллу
  safe(() => {
    const el = $('#manifest-t'); if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.setAttribute('aria-label', el.textContent.trim());
    el.innerHTML = words.map(w => `<span class="w" aria-hidden="true">${w}</span>`).join(' ');
    const ws = $$('.w', el);
    if (reduce) { ws.forEach(w => w.classList.add('on')); return; }
    const upd = () => {
      const r = el.getBoundingClientRect(), vh = innerHeight;
      const p = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .25)));
      const n = Math.round(p * ws.length);
      ws.forEach((w, i) => w.classList.toggle('on', i < n));
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  });

  // бегущая строка со скоростью от скролла
  safe(() => {
    const t = $('#marq'); if (!t) return;
    const unit = 'Сначала юнит-экономика, потом бюджет';
    const one = Array.from({ length: 4 }, () => `<span>${unit}</span>`).join('');
    t.innerHTML = one + one;
    if (reduce) return;
    let x = 0, last = performance.now(), ly = scrollY, vel = 0;
    const tick = now => {
      const dt = Math.min(50, now - last); last = now;
      const dy = scrollY - ly; ly = scrollY;
      vel += (Math.abs(dy) - vel) * .12;
      x -= (0.05 + Math.min(vel, 60) * 0.045) * dt;
      const w = t.scrollWidth / 2;
      if (-x >= w) x += w;
      t.style.transform = `translate3d(${x}px,0,0)`;
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  });

  // кейсы и цифры
  safe(() => {
    const io = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in'); io.unobserve(e.target);
    }), { threshold: .3 });
    $$('[data-bars]').forEach(el => io.observe(el));

    const fmt = (n, dec) => n.toLocaleString('ru-RU', { minimumFractionDigits: dec, maximumFractionDigits: dec }).replace(/\s/g, NB);
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return;
      const el = e.target; cio.unobserve(el);
      if (el.hasAttribute('data-plain') || reduce) return;
      const to = parseFloat(el.dataset.count), dec = +(el.dataset.dec || 0), plus = el.hasAttribute('data-plus');
      const t0 = performance.now();
      const step = t => {
        const k = Math.min(1, (t - t0) / 1400), v = to * (1 - Math.pow(1 - k, 4));
        el.textContent = fmt(v, dec) + (plus && k === 1 ? '+' : '');
        if (k < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }), { threshold: .6 });
    $$('[data-count]').forEach(el => {
      if (el.hasAttribute('data-plus')) el.textContent = fmt(parseFloat(el.dataset.count), 0) + '+';
      cio.observe(el);
    });
  });

  // маска телефона (только если вводят номер)
  $$('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      const raw = e.target.value;
      if (/[a-zA-Zа-яА-Я@_]/.test(raw)) return;
      let v = raw.replace(/\D/g, '');
      if (!v) { e.target.value = ''; return; }
      if (v[0] === '8') v = '7' + v.slice(1);
      if (v[0] !== '7') v = '7' + v;
      v = v.slice(0, 11);
      let out = '+7';
      if (v.length > 1) out += ' (' + v.slice(1, 4);
      if (v.length >= 4) out += ') ' + v.slice(4, 7);
      if (v.length >= 7) out += '-' + v.slice(7, 9);
      if (v.length >= 9) out += '-' + v.slice(9, 11);
      e.target.value = out;
    });
  });

  // форма → Worker → Telegram
  const form = $('#leadForm');
  form && form.addEventListener('submit', async e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]'), label = btn.querySelector('span'), orig = label.textContent;
    const payload = {}; new FormData(form).forEach((v, k) => { payload[k] = v; });
    if (payload._gotcha) return;
    if (!form.consent.checked) { label.textContent = 'Нужно согласие на обработку данных'; setTimeout(() => label.textContent = orig, 2500); return; }
    delete payload.consent;
    if (!payload.name || !payload.phone) { label.textContent = 'Заполните имя и контакт'; setTimeout(() => label.textContent = orig, 2500); return; }
    const parts = ['Ситуация: ' + payload.segment];
    if (payload.niche) parts.push('Категория/кабинет: ' + payload.niche);
    if (calcTouched) parts.push(calcText);
    if (location.search) parts.push('Метки: ' + location.search.slice(1, 200));
    payload.comment = parts.join('\n');
    delete payload.segment; delete payload.niche;
    btn.disabled = true; label.textContent = 'Отправляем...';
    try {
      const r = await fetch(LEAD_ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      label.textContent = 'Заявка отправлена'; form.reset();
    } catch (err) {
      console.error(err); label.textContent = 'Не отправилось, попробуйте ещё раз';
    } finally {
      setTimeout(() => { label.textContent = orig; btn.disabled = false; }, 3500);
    }
  });
})();
