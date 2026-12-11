/* Auto Master — UI behaviour (no dependencies) */
(() => {
  'use strict';
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  const html = document.documentElement;
  const ROOT = html.dataset.root || '';
  const ENDPOINT = html.dataset.leadEndpoint || 'api/lead.php';
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const icon = (n) => `<svg class="ico" aria-hidden="true"><use href="${ROOT}assets/img/icons.svg#${n}"/></svg>`;

  /* ---------- toast ---------- */
  const toastEl = $('#toast');
  let toastT;
  const toast = (msg) => {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastT);
    toastT = setTimeout(() => toastEl.classList.remove('is-visible'), 3200);
  };

  /* ---------- open / closed status (Kyiv time, daily 08–20) ---------- */
  try {
    const parts = new Intl.DateTimeFormat('uk-UA', { timeZone: 'Europe/Kyiv', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    const h = +parts.find((p) => p.type === 'hour').value;
    const open = h >= 8 && h < 20;
    $$('.js-open-dot').forEach((d) => d.classList.toggle('is-closed', !open));
    $$('.js-open-text').forEach((t) => { t.textContent = open ? 'Зараз відчинено · до 20:00' : 'Зачинено · відкриємось о 08:00'; });
    $$('.js-open-badge').forEach((b) => { b.textContent = open ? 'Зараз відчинено' : 'Відповімо з 08:00'; });
  } catch (e) { /* Intl timezone unsupported — keep static text */ }

  /* ---------- header shadow + mobile bar ---------- */
  const header = $('#header');
  const mbar = $('#mbar');
  if (mbar) document.body.classList.add('has-mbar');
  let ticking = false;
  const onScroll = () => {
    const y = window.scrollY;
    header && header.classList.toggle('is-scrolled', y > 8);
    mbar && mbar.classList.toggle('is-visible', y > 320);
    ticking = false;
  };
  window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- mega menu ---------- */
  const megaBtn = $('.js-mega-toggle');
  const mega = $('#mega');
  if (megaBtn && mega) {
    let closeT;
    const set = (open) => { megaBtn.setAttribute('aria-expanded', String(open)); mega.classList.toggle('is-open', open); };
    megaBtn.addEventListener('click', () => set(megaBtn.getAttribute('aria-expanded') !== 'true'));
    const canHover = window.matchMedia('(hover: hover)').matches;
    if (canHover) {
      [megaBtn, mega].forEach((el) => {
        el.addEventListener('mouseenter', () => { clearTimeout(closeT); set(true); });
        el.addEventListener('mouseleave', () => { closeT = setTimeout(() => set(false), 180); });
      });
    }
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && mega.classList.contains('is-open')) { set(false); megaBtn.focus(); } });
    document.addEventListener('click', (e) => { if (!mega.contains(e.target) && !megaBtn.contains(e.target)) set(false); });
    mega.addEventListener('focusout', (e) => { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== megaBtn) set(false); });
  }

  /* ---------- drawer ---------- */
  const drawer = $('#drawer');
  const drawerOpenBtn = $('.js-drawer-open');
  const setDrawer = (open) => {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    drawerOpenBtn && drawerOpenBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    if (open) setTimeout(() => { const f = $('.js-drawer-close.iconbtn', drawer); f && f.focus(); }, 50);
    else drawerOpenBtn && drawerOpenBtn.focus({ preventScroll: true });
  };
  drawerOpenBtn && drawerOpenBtn.addEventListener('click', () => setDrawer(true));
  $$('.js-drawer-close').forEach((b) => b.addEventListener('click', () => setDrawer(false)));
  drawer && drawer.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setDrawer(false);
    if (e.key === 'Tab') { // focus trap
      const f = $$('a,button,summary,input', $('.drawer__panel', drawer)).filter((x) => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  window.addEventListener('resize', () => { if (window.innerWidth > 1060 && drawer && drawer.classList.contains('is-open')) setDrawer(false); });

  /* ---------- dialogs ---------- */
  const openDialog = (d) => {
    if (!d) return;
    if (typeof d.showModal === 'function') d.showModal(); else d.setAttribute('open', '');
    document.body.style.overflow = 'hidden';
  };
  const closeDialog = (d) => { if (!d) return; if (typeof d.close === 'function') d.close(); else d.removeAttribute('open'); };
  $$('dialog.modal').forEach((d) => {
    d.addEventListener('close', () => { document.body.style.overflow = ''; });
    d.addEventListener('click', (e) => { if (e.target === d) closeDialog(d); }); // backdrop
  });
  $$('.js-modal-close').forEach((b) => b.addEventListener('click', () => closeDialog(b.closest('dialog'))));

  /* ---------- booking modal ---------- */
  const bookModal = $('#book-modal');
  const openBooking = (service = '', shop = '') => {
    if (!bookModal) return;
    setDrawer(false);
    if ($('#search-modal') && $('#search-modal').open) closeDialog($('#search-modal'));
    const wrap = $('.js-lead-wrap', bookModal);
    resetLead(wrap);
    const box = $('.modal__service', bookModal);
    const field = $('.js-service-field', bookModal);
    const select = $('select[name="service"]', bookModal);
    let hidden = $('input[name="service_detail"]', bookModal);
    if (!hidden) { hidden = document.createElement('input'); hidden.type = 'hidden'; hidden.name = 'service_detail'; $('form', bookModal).appendChild(hidden); }
    hidden.value = service;
    $('.js-modal-service', bookModal).textContent = service;
    box.hidden = !service;
    if (field) field.hidden = !!service;
    if (select && !service) select.value = '';
    if (shop) { const r = $(`input[name="shop"][value="${shop}"]`, bookModal); if (r) r.checked = true; }
    openDialog(bookModal);
    setTimeout(() => { const p = $('input[name="phone"]', bookModal); p && p.focus(); }, 60);
  };
  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-book]');
    if (!t) return;
    e.preventDefault();
    openBooking(t.dataset.service || '', t.dataset.shop || '');
  });

  /* ---------- phone mask ---------- */
  // Normalises anything typed or pasted (0XX…, 380XX…, +38 (0 + 0XX…, 80XX…) to a 10-digit local number "0XXXXXXXXX"
  const digitsOf = (v) => {
    let d = String(v).replace(/\D/g, '');
    for (let i = 0; i < 4; i++) {
      d = d.replace(/^0+/, '');
      if (d.startsWith('38')) { d = d.slice(2); continue; }
      if (d.startsWith('80')) { d = d.slice(1); continue; }
      break;
    }
    if (!d) return /\d/.test(v) ? '0' : '';
    return ('0' + d).slice(0, 10);
  };
  const formatPhone = (d) => {
    if (!d) return '';
    let out = '+38 (' + d.slice(0, 3);
    if (d.length > 3) out += ') ' + d.slice(3, 6);
    if (d.length > 6) out += ' ' + d.slice(6, 8);
    if (d.length > 8) out += ' ' + d.slice(8, 10);
    return out;
  };
  $$('.js-phone').forEach((inp) => {
    inp.addEventListener('input', () => {
      const d = digitsOf(inp.value);
      inp.value = formatPhone(d);
      if (d.length === 10) inp.closest('.field').classList.remove('is-invalid');
    });
    inp.addEventListener('focus', () => { if (!inp.value) inp.value = '+38 (0'; });
    inp.addEventListener('blur', () => { if (digitsOf(inp.value).length <= 1) inp.value = ''; });
  });

  /* ---------- lead forms ---------- */
  function resetLead(wrap) {
    if (!wrap) return;
    const form = $('form', wrap);
    form.hidden = false;
    $$('.form-status', wrap).forEach((s) => s.classList.remove('is-visible'));
    $$('.field.is-invalid', wrap).forEach((f) => f.classList.remove('is-invalid'));
  }
  $$('.js-lead-reset').forEach((b) => b.addEventListener('click', () => { const w = b.closest('.js-lead-wrap'); $('form', w).reset(); resetLead(w); }));

  const utm = (() => { try { const p = new URLSearchParams(location.search); const o = {}; ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid'].forEach((k) => { const v = p.get(k); if (v) o[k] = v; }); if (Object.keys(o).length) sessionStorage.setItem('am_utm', JSON.stringify(o)); return JSON.parse(sessionStorage.getItem('am_utm') || '{}'); } catch (e) { return {}; } })();

  $$('form.js-lead').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const wrap = form.closest('.js-lead-wrap');
      const phone = $('input[name="phone"]', form);
      const d = digitsOf(phone.value);
      if (d.length !== 10) {
        phone.closest('.field').classList.add('is-invalid');
        phone.focus();
        return;
      }
      if ($('input[name="website"]', form).value) return; // honeypot
      const fd = new FormData(form);
      const data = Object.fromEntries(fd.entries());
      delete data.website;
      data.phone = '+38' + d;
      data.page = location.pathname;
      data.page_title = document.title;
      data.source = form.dataset.source || 'form';
      Object.assign(data, utm);
      const btn = $('button[type="submit"]', form);
      btn.setAttribute('aria-busy', 'true');
      btn.disabled = true;
      let ok = false;
      try {
        const ctrl = new AbortController();
        const to = setTimeout(() => ctrl.abort(), 12000);
        const res = await fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data), signal: ctrl.signal });
        clearTimeout(to);
        if (res.ok) { const j = await res.json().catch(() => ({})); ok = j.ok === true; }
      } catch (err) { ok = false; }
      btn.removeAttribute('aria-busy');
      btn.disabled = false;
      form.hidden = true;
      const st = $(ok ? '.form-status--ok' : '.form-status--fail', wrap);
      st.classList.add('is-visible');
      st.focus({ preventScroll: true });
      if (!st.closest('dialog')) { const r = st.getBoundingClientRect(); if (r.top < 90 || r.bottom > innerHeight) st.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); }
      if (ok) {
        form.reset();
        (window.dataLayer = window.dataLayer || []).push({ event: 'lead_submit', lead_source: data.source, lead_shop: data.shop || '' });
      } else {
        // keep entered data: let the user go back to the form
        if (!$('.js-lead-back', st)) {
          const back = document.createElement('button');
          back.type = 'button'; back.className = 'btn btn--ghost btn--sm js-lead-back'; back.textContent = 'Спробувати ще раз';
          back.addEventListener('click', () => resetLead(wrap));
          $('.form-status__actions', st).appendChild(back);
        }
      }
    });
  });

  /* ---------- tabs (home price preview) ---------- */
  $$('[role="tablist"]').forEach((list) => {
    const tabs = $$('[role="tab"]', list);
    const select = (tab, focus) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
      });
      if (focus) tab.focus();
    };
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          select(n, true);
        }
      });
    });
  });

  /* ---------- text normalize & highlight ---------- */
  const norm = (s) => s.toLowerCase().replace(/[’'`ʼ]/g, '').replace(/ё/g, 'е').trim();
  const escapeHtml = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const highlight = (text, q) => {
    if (!q) return escapeHtml(text);
    const i = norm(text).indexOf(norm(q));
    if (i < 0) return escapeHtml(text);
    return escapeHtml(text.slice(0, i)) + '<mark>' + escapeHtml(text.slice(i, i + q.length)) + '</mark>' + escapeHtml(text.slice(i + q.length));
  };

  /* ---------- catalog filter ---------- */
  const catSearch = $('.js-cat-search');
  const shopBtns = $$('.js-shop-filter');
  if (catSearch || shopBtns.length) {
    let shop = '';
    const apply = () => {
      const q = norm(catSearch ? catSearch.value : '');
      let total = 0;
      $$('.js-cat').forEach((cat) => {
        const shopOk = !shop || cat.dataset.shop === shop;
        let n = 0;
        $$('.js-cat-item', cat).forEach((li) => {
          const ok = shopOk && (!q || norm(li.textContent).includes(q) || norm($('h2', cat).textContent).includes(q));
          li.hidden = !ok; if (ok) n++;
        });
        cat.hidden = n === 0; total += n;
      });
      const c = $('.js-cat-count'); if (c) c.textContent = total;
      const em = $('.js-cat-empty'); if (em) em.hidden = total > 0;
    };
    catSearch && catSearch.addEventListener('input', apply);
    shopBtns.forEach((b) => b.addEventListener('click', () => {
      shop = b.dataset.shop;
      shopBtns.forEach((x) => { const on = x === b; x.setAttribute('aria-pressed', String(on)); x.setAttribute('aria-selected', String(on)); });
      apply();
    }));
  }

  /* ---------- price search ---------- */
  const priceSearch = $('.js-price-search');
  if (priceSearch) {
    const groups = $$('.js-pricegroup');
    groups.forEach((g) => $$('tbody tr', g).forEach((tr) => { const td = tr.cells[0]; td.dataset.raw = td.textContent; }));
    priceSearch.addEventListener('input', () => {
      const q = priceSearch.value.trim();
      const nq = norm(q);
      let total = 0;
      groups.forEach((g) => {
        let n = 0;
        const titleHit = nq && norm($('h2', g).textContent).includes(nq);
        $$('tbody tr', g).forEach((tr) => {
          const td = tr.cells[0];
          if (tr.classList.contains('ptable__group')) { tr.hidden = !!nq && !titleHit; return; }
          const ok = !nq || titleHit || norm(td.dataset.raw).includes(nq);
          tr.hidden = !ok;
          td.innerHTML = ok && nq && !titleHit ? highlight(td.dataset.raw, q) : escapeHtml(td.dataset.raw);
          if (ok) n++;
        });
        g.hidden = n === 0; total += n;
      });
      $('.js-price-empty').hidden = total > 0;
    });
    // TOC scrollspy
    const toc = $$('.toc a');
    if ('IntersectionObserver' in window && toc.length) {
      const io = new IntersectionObserver((ents) => {
        ents.forEach((en) => { if (en.isIntersecting) toc.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === '#' + en.target.id)); });
      }, { rootMargin: '-30% 0px -60% 0px' });
      groups.forEach((g) => io.observe(g));
    }
  }

  /* ---------- blog filter ---------- */
  const blogBtns = $$('.js-blog-filter');
  blogBtns.forEach((b) => b.addEventListener('click', () => {
    const cat = b.dataset.cat;
    blogBtns.forEach((x) => { const on = x === b; x.setAttribute('aria-pressed', String(on)); x.setAttribute('aria-selected', String(on)); });
    $$('.post[data-cat]').forEach((p) => { p.hidden = !!cat && p.dataset.cat !== cat; });
  }));

  /* ---------- search palette ---------- */
  const sModal = $('#search-modal');
  if (sModal) {
    const input = $('.js-search-input', sModal);
    const results = $('.js-search-results', sModal);
    let index = null; let active = 0; let items = [];
    const loadIndex = () => new Promise((res) => {
      if (window.AM_INDEX) return res(window.AM_INDEX);
      const s = document.createElement('script');
      s.src = ROOT + 'assets/js/search-index.js';
      s.onload = () => res(window.AM_INDEX || []);
      s.onerror = () => res([]);
      document.head.appendChild(s);
    });
    const SUGGEST = ['ТО', 'Діагностика', 'Колодки', 'ГРМ', 'Кузовний ремонт', 'Фарбування', 'Шиномонтаж R17', 'Підмінне авто'];
    const render = () => {
      const q = input.value.trim();
      if (!q) {
        results.innerHTML = `<div class="palette__group">Популярні запити</div><div class="palette__hint">${SUGGEST.map((s) => `<button type="button" data-q="${s}">${s}</button>`).join('')}</div>`;
        items = []; return;
      }
      const words = norm(q).split(/\s+/).filter(Boolean);
      const scored = [];
      (index || []).forEach((e) => {
        const t = norm(e.t); const c = norm(e.c);
        if (!words.every((w) => t.includes(w) || c.includes(w))) return;
        let sc = 0;
        if (t.startsWith(words[0])) sc += 3;
        if (e.u) sc += 2;
        if (words.every((w) => t.includes(w))) sc += 2;
        scored.push([sc, e]);
      });
      scored.sort((a, b) => b[0] - a[0]);
      items = scored.slice(0, 40).map((x) => x[1]);
      active = 0;
      if (!items.length) {
        results.innerHTML = `<div class="palette__empty"><p>Нічого не знайдено за запитом «${escapeHtml(q)}».</p><p style="margin-top:12px"><button class="btn btn--primary btn--sm" type="button" data-book data-service="${escapeHtml(q)}">Запитати в менеджера</button></p></div>`;
        return;
      }
      results.innerHTML = items.map((e, i) => `<${e.u ? 'a' : 'button type="button"'} class="palette__item${i === 0 ? ' is-active' : ''}" role="option" data-i="${i}" ${e.u ? `href="${ROOT}${e.u}"` : `data-book data-service="${escapeHtml(e.s || e.t)}" data-shop="${e.w || ''}"`}><span class="svc__icon">${icon(e.i || 'wrench')}</span><span><b>${highlight(e.t, q)}</b><small>${escapeHtml(e.c)}${e.u ? '' : ' · записатися'}</small></span><em>${escapeHtml(e.p || '')}</em></${e.u ? 'a' : 'button'}>`).join('');
    };
    const setActive = (i) => {
      const els = $$('.palette__item', results);
      if (!els.length) return;
      active = (i + els.length) % els.length;
      els.forEach((el, k) => el.classList.toggle('is-active', k === active));
      els[active].scrollIntoView({ block: 'nearest' });
    };
    input.addEventListener('input', render);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown') { e.preventDefault(); setActive(active + 1); }
      if (e.key === 'ArrowUp') { e.preventDefault(); setActive(active - 1); }
      if (e.key === 'Enter') { const el = $$('.palette__item', results)[active]; if (el) { e.preventDefault(); el.click(); } }
    });
    results.addEventListener('click', (e) => { const b = e.target.closest('[data-q]'); if (b) { input.value = b.dataset.q; render(); input.focus(); } });
    const openSearch = async () => {
      setDrawer(false);
      openDialog(sModal);
      input.value = '';
      render();
      setTimeout(() => input.focus(), 30);
      index = await loadIndex();
    };
    $$('.js-search-open').forEach((b) => b.addEventListener('click', openSearch));
    document.addEventListener('keydown', (e) => {
      if ((e.key === '/' || (e.key.toLowerCase() === 'k' && (e.metaKey || e.ctrlKey))) && !/input|textarea|select/i.test(document.activeElement.tagName) && !document.querySelector('dialog[open]')) { e.preventDefault(); openSearch(); }
    });
  }

  /* ---------- YouTube lite ---------- */
  $$('.js-yt').forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = `https://www.youtube-nocookie.com/embed/${b.dataset.id}?autoplay=1&rel=0`;
    f.title = b.getAttribute('aria-label') || 'YouTube video';
    f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
    f.allowFullscreen = true;
    b.parentElement.replaceChildren(f);
  }));

  /* ---------- map (click to load) ---------- */
  $$('.js-map-load').forEach((b) => b.addEventListener('click', () => {
    const f = document.createElement('iframe');
    f.src = b.dataset.src; f.title = 'Auto Master на карті'; f.loading = 'lazy'; f.referrerPolicy = 'no-referrer-when-downgrade';
    const map = b.closest('.map');
    $('.map__placeholder', map).remove();
    map.appendChild(f);
  }));

  /* ---------- reveal on scroll ---------- */
  const rev = $$('.reveal');
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((ents) => ents.forEach((en) => { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } }), { rootMargin: '0px 0px -8% 0px', threshold: 0.06 });
    rev.forEach((el) => io.observe(el));
  } else rev.forEach((el) => el.classList.add('is-in'));

  /* ---------- tel/messenger click analytics ---------- */
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="tel:"],a[href^="viber:"],a[href*="t.me/"],a[href*="whatsapp"]');
    if (a) (window.dataLayer = window.dataLayer || []).push({ event: 'contact_click', contact_type: a.href.split(':')[0], contact_href: a.getAttribute('href') });
  });
})();
