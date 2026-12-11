// Static site generator for the Auto Master redesign.
// Usage: node src/build.mjs   → writes HTML into ./docs
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { icons } from './icons.mjs';
import { services } from './services.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const OUT = path.join(ROOT, 'docs');
const read = (f) => JSON.parse(fs.readFileSync(path.join(__dirname, 'data', f), 'utf8'));
const prices = read('prices.json');
const catalogRaw = read('catalog.json');
const reviewsRaw = read('reviews.json');
const posts = read('posts.json');
posts.forEach((p, i) => { p.img = ['b-checkengine', 'b-frost', 'b-heat', 'b-suspension', 'b-timing', 'b-braking', 'b-mounts', 'b-pothole', 'b-bulbs', 'b-wash', 'b-used', 'b-crash', 'b-polish', 'b-paintcheck'][i]; });
const ASSET_V = '20261211c';

/* ------------------------------------------------------------------ */
/* Site facts (all taken from the original site)                       */
/* ------------------------------------------------------------------ */
const SITE = {
  url: 'https://auto-master.in.ua/',
  name: 'Auto Master',
  address: 'вул. Квітуча, 20',
  city: 'Київ',
  district: 'Троєщина',
  zip: '02000',
  hours: 'Щоденно 08:00–20:00',
  email: 'info@auto-master.in.ua',
  map: 'https://maps.app.goo.gl/sk4CeJk6pGiBgCMq5',
  mapEmbed: 'https://www.google.com/maps?q=%D0%B2%D1%83%D0%BB.+%D0%9A%D0%B2%D1%96%D1%82%D1%83%D1%87%D0%B0,+20,+%D0%9A%D0%B8%D1%97%D0%B2&z=16&output=embed',
  shops: {
    slus: { name: 'Слюсарний цех', full: 'Auto Master — Слюсарний цех', short: 'Слюсарка', phone: '+38 (096) 299 29 91', tel: '+380962992991', viber: 'viber://chat?number=%2B380962992991', telegram: 'https://t.me/auto_master_slusarka' },
    kuz: { name: 'Кузовний цех', full: 'Auto Master — Кузовний ремонт', short: 'Кузовний', phone: '+38 (067) 490 28 78', tel: '+380674902878', viber: 'viber://chat?number=%2B380674902878', telegram: 'https://t.me/stoautomaster' },
  },
  whatsapp: 'https://api.whatsapp.com/send?phone=380671877178',
  socials: [
    ['instagram', 'Instagram', 'https://www.instagram.com/auto_master.in.ua/'],
    ['facebook', 'Facebook', 'https://www.facebook.com/automaster.in.ua'],
    ['tiktok', 'TikTok', 'https://www.tiktok.com/@automasterua'],
    ['youtube', 'YouTube', 'https://www.youtube.com/@carmasterUA'],
    ['telegram', 'Telegram', 'https://t.me/stoautomaster'],
  ],
  videos: [
    ['RmpMcjDa4L8', 'Стук у двигуні на 220 000 км', '#сто #автосервіс #двигун'],
    ['OWgsDso7aKY', 'Що потрібно перевіряти в машині перед поїздкою?', '#то #моторнемасло'],
    ['xPOs8hD0tqM', 'Машина після США! Вигода чи пастка?', '#автозісша #ремонтавто #кузов'],
  ],
};

/* ------------------------------------------------------------------ */
/* Catalog                                                             */
/* ------------------------------------------------------------------ */
const CAT_META = {
  'Технічне обслуговування': ['tekhobsluhovuvannia', 'wrench', 'slus'],
  'Діагностика авто': ['diahnostyka', 'diag', 'slus'],
  'Автоелектрика': ['avtoelektryka', 'bolt', 'slus'],
  'Двигун': ['dvyhun', 'engine', 'slus'],
  'Ходова система': ['khodova', 'suspension', 'slus'],
  'Коробка передач (АКПП,МКПП,DSG)': ['korobka-peredach', 'gearbox', 'slus', 'Коробка передач (АКПП, МКПП, DSG)'],
  'Гальмівна система': ['halma', 'brake', 'slus'],
  'Кермове управління': ['kermo', 'steering', 'slus'],
  'Система кондиціонування': ['kondytsioner', 'snow', 'slus'],
  'Система опалення': ['opalennia', 'flame', 'slus'],
  'Кузовні роботи': ['kuzovni-roboty', 'carbody', 'kuz'],
  'Шиномонтаж /АвтоМийка': ['shynomontazh-myika', 'tire', 'slus', 'Шиномонтаж і автомийка'],
  'Фарбування авто': ['farbuvannia', 'spray', 'kuz'],
  'Фари': ['fary', 'headlight', 'kuz'],
  'Поліровка': ['poliruvannia', 'sparkle', 'kuz', 'Полірування'],
  'Відновлення безпеки': ['bezpeka', 'airbag', 'slus'],
  'Детейлінг': ['deteilinh', 'drop', 'kuz'],
  'Інші послуги': ['inshi', 'grid', 'slus'],
};
const PAGE_BY_NAME = {
  'Технічне обслуговування': 'tekhnichne-obsluhovuvannia',
  'Комп’ютерна діагностика автомобіля': 'kompiuterna-diahnostyka',
  'Комплексна діагностика авто перед купівлею': 'kompleksna-diahnostyka',
  'Кузовний ремонт авто': 'kuzovnyi-remont',
  'Фарбування авто': 'farbuvannia-avto',
  'Ремонт АКПП': 'remont-akpp',
  'Шиномонтаж': 'shynomontazh',
  'Автомийка': 'avtomyika',
  'Детейлінг': 'deteilinh',
  'Підмінне авто': 'pidminne-avto',
  'Консьєрж — сервіс': 'konsierzh-servis',
  'Обслуговування юридичних осіб': 'yurydychnym-osobam',
  'Пригін авто із США': 'pryhin-avto-zi-ssha',
};
const RENAME = {
  'Заміна салоного фільтра': 'Заміна салонного фільтра',
  'Рихтовка порогів': 'Рихтування порогів',
  'Ремонт бамперу': 'Ремонт бампера',
  'Консьєрж — сервіс': 'Консьєрж-сервіс',
};
const catalog = catalogRaw.filter((c) => CAT_META[c.title]).map((c) => {
  const [slug, icon, shop, title] = CAT_META[c.title];
  const seen = new Set();
  const items = c.items.filter((i) => !seen.has(i.name) && seen.add(i.name)).map((i) => ({ name: RENAME[i.name] || i.name, page: PAGE_BY_NAME[i.name] || null }));
  return { title: title || c.title, slug, icon, shop, items };
});
// categories present in the original menu as separate blocks
catalog.splice(catalog.length - 1, 0,
  { title: 'Електромобілі', slug: 'elektromobili', icon: 'plug', shop: 'slus', items: [
    'Технічне обслуговування електромобілів', 'Обслуговування та ремонт електромобілів (Audi e-tron, VW ID.4, VW ID.6, Porsche Taycan)', 'Ремонт електроустаткування електромобіля', 'Заміна охолоджуючої рідини електромобіля', 'Діагностика ходової частини електромобіля', 'Заміна мастила в редукторі електромобіля',
  ].map((name) => ({ name, page: null })) },
  { title: 'Пригін авто зі США', slug: 'pryhin', icon: 'ship', shop: 'slus', items: [{ name: 'Пригін авто зі США під ключ', page: 'pryhin-avto-zi-ssha' }, { name: 'Ремонт авто зі США', page: null }] },
);

/* price list cleanup (typos / RU leftovers in the original) */
const PRICE_FIX = [
  [/^Замена комплекта цепа ГРМ и цепа масляного насоса \(3-4 цилиндра\)$/, 'Заміна комплекту ланцюга ГРМ і ланцюга масляного насоса (3–4 циліндри)'],
  [/^Замена комплекта цепа ГРМ \(3-4 цилиндра\)$/, 'Заміна комплекту ланцюга ГРМ (3–4 циліндри)'],
  [/сайлентблоков/g, 'сайлентблоків'], [/роздавальної коробці/g, 'роздавальній коробці'], [/потолка салона/g, 'стелі салону'],
  [/^Розборка /, 'Розбирання '], [/погружного/g, 'заглибного'], [/^Установка /, 'Встановлення '], [/ремкомплекта/g, 'ремкомплекту'],
  [/компьютер/g, 'комп’ютер'], [/ШРУСа/g, 'ШРУСа'], [/Заміна подушки двигуна верхній/, 'Заміна верхньої подушки двигуна'], [/Заміна подушки двигуна нижньої/, 'Заміна нижньої подушки двигуна'],
];
for (const c of prices) {
  c.title = c.title.replace('Комп’ютерна діагностика авто', 'Комп’ютерна діагностика');
  for (const r of c.rows) {
    if (r.name) { for (const [a, b] of PRICE_FIX) r.name = r.name.replace(a, b); r.price = r.price.replace(/\s+/g, ' ').replace(/^від /, 'від '); }
  }
}
const PRICE_ICON = { 'Комп’ютерна діагностика': 'diag', 'Заміна технічних рідин і фільтрів': 'drop', 'Гальмівна система': 'brake', 'Рульове управління': 'steering', 'Ходова частина': 'suspension', 'Паливна система': 'engine', 'Система зчеплення': 'gearbox', 'ГРМ (газорозподільний механізм)': 'engine', 'Діагностика автомобіля': 'diag', 'Діагностика та ремонт газового обладнання': 'flame', 'Обслуговування та ремонт системи охолодження': 'snow', 'Арматурні роботи': 'carbody', 'Акумулятори': 'bolt', 'Обслуговування системи запалювання': 'bolt', 'Обслуговування кондиціонера': 'snow', 'Шиномонтажні роботи': 'tire' };
const priceSlug = (t) => 'p-' + (Object.keys(PRICE_ICON).indexOf(t) + 1);
const allPriceRows = prices.flatMap((c) => c.rows.filter((r) => r.name).map((r) => ({ ...r, cat: c.title })));

const reviews = (key) => (reviewsRaw[key] || []).map((r) => ({ ...r, name: r.name === 'Виктор' ? 'Віктор' : r.name }));
const svcBySlug = Object.fromEntries(services.map((s) => [s.slug, s]));

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */
let R = ''; // relative prefix to site root for the page being rendered
const esc = (s = '') => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const ic = (n, cls = '') => `<svg class="ico${cls ? ' ' + cls : ''}" aria-hidden="true"><use href="${R}assets/img/icons.svg#${n}"/></svg>`;
const link = (p) => `${R}${p}`;
const svcUrl = (slug) => link(`poslugy/${slug}/`);
// Real photos from the original site (processed into assets/img/photo/<name>-<w>.webp)
const PHOTOS = {"hero": [[1280, 1051], [760, 624]], "engine": [[900, 1200], [560, 747]], "body": [[655, 491]], "diag": [[960, 960], [560, 560]], "vag": [[960, 960], [560, 560]], "yard": [[960, 1280], [560, 747]], "lift": [[960, 1280], [560, 747]], "hood": [[960, 1280], [560, 747]], "paint": [[727, 491]], "dent": [[600, 399]], "b-checkengine": [[1280, 720], [720, 405]], "b-frost": [[1280, 720], [720, 405]], "b-heat": [[1280, 720], [720, 405]], "b-suspension": [[1280, 720], [720, 405]], "b-timing": [[1280, 720], [720, 405]], "b-braking": [[1280, 720], [720, 405]], "b-mounts": [[1280, 720], [720, 405]], "b-pothole": [[1280, 720], [720, 405]], "b-bulbs": [[1280, 720], [720, 405]], "b-wash": [[1280, 720], [720, 405]], "b-used": [[1280, 720], [720, 405]], "b-crash": [[1280, 720], [720, 405]], "b-polish": [[1280, 720], [720, 405]], "b-paintcheck": [[1280, 720], [720, 405]], "jetta": [[633, 408]], "passat": [[634, 408]]};
const pic = (name, { alt = '', sizes = '100vw', cls = '', eager = false } = {}) => {
  const v = PHOTOS[name];
  const big = v[0];
  return `<img${cls ? ` class="${cls}"` : ''} src="${R}assets/img/photo/${name}-${v[v.length - 1][0]}.webp" srcset="${v.map(([w]) => `${R}assets/img/photo/${name}-${w}.webp ${w}w`).join(', ')}" sizes="${sizes}" width="${big[0]}" height="${big[1]}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy"'} decoding="async">`;
};
const stars = (n = 5) => `<span class="stars" aria-label="Оцінка ${n} з 5">${ic('star').repeat(n)}</span>`;
const initials = (n) => n.trim()[0].toUpperCase();
const fmtDate = (d) => { const [y, m, dd] = d.split('-'); return `${dd}.${m}.${y}`; };
const bookAttrs = (service = '', shop = '') => `data-book${service ? ` data-service="${esc(service)}"` : ''}${shop ? ` data-shop="${shop}"` : ''}`;

const msgr = (shop = 'slus') => {
  const s = SITE.shops[shop];
  return `<div class="msgr">
    <a href="${s.viber}" aria-label="Написати у Viber">${ic('viber', 'ico--fill')}</a>
    <a href="${s.telegram}" target="_blank" rel="noopener" aria-label="Написати в Telegram">${ic('telegram', 'ico--fill')}</a>
    <a href="${SITE.whatsapp}" target="_blank" rel="noopener" aria-label="Написати у WhatsApp">${ic('whatsapp', 'ico--fill')}</a>
  </div>`;
};
const socials = (light = false) => `<div class="socials${light ? ' socials--light' : ''}">${SITE.socials.map(([i, n, u]) => `<a href="${u}" target="_blank" rel="noopener" aria-label="${n}">${ic(i, 'ico--fill')}${light ? `<span>${n}</span>` : ''}</a>`).join('')}</div>`;

/* ------------------------------------------------------------------ */
/* Lead form                                                           */
/* ------------------------------------------------------------------ */
const SERVICE_OPTIONS = ['Технічне обслуговування', 'Діагностика', 'Двигун / ГРМ', 'Ходова, гальма, кермо', 'Коробка передач (АКПП, DSG)', 'Автоелектрика', 'Кондиціонер / опалення', 'Шиномонтаж / автомийка', 'Кузовний ремонт', 'Фарбування / полірування', 'Детейлінг', 'Підмінне авто / консьєрж', 'Обслуговування автопарку', 'Пригін авто зі США', 'Інше — підкажіть'];
let formSeq = 0;
function leadForm({ source = 'form', shop = 'slus', service = '', button = 'Записатися на сервіс', withShop = true, withService = true, withComment = false, commentLabel = 'Коментар', commentPh = 'Марка, модель, що турбує', select = true } = {}) {
  const id = `f${++formSeq}`;
  return `<div class="js-lead-wrap">
  <form class="form js-lead" novalidate data-source="${source}" aria-label="Форма запису">
    ${withShop ? `<fieldset class="segmented" aria-label="Оберіть цех">
      <input type="radio" name="shop" id="${id}-s" value="slus"${shop === 'slus' ? ' checked' : ''}><label for="${id}-s">Слюсарний цех<small>ремонт і ТО</small></label>
      <input type="radio" name="shop" id="${id}-k" value="kuz"${shop === 'kuz' ? ' checked' : ''}><label for="${id}-k">Кузовний цех<small>кузов і фарбування</small></label>
    </fieldset>` : `<input type="hidden" name="shop" value="${shop}">`}
    <div class="form__row">
      <div class="field">
        <label class="field__label" for="${id}-n">Ім’я <i>(необов’язково)</i></label>
        <input class="input" id="${id}-n" name="name" type="text" autocomplete="given-name" placeholder="Як до вас звертатися" maxlength="60">
      </div>
      <div class="field">
        <label class="field__label" for="${id}-p">Телефон</label>
        <input class="input js-phone" id="${id}-p" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___ __ __" required aria-describedby="${id}-pe">
        <span class="field__error" id="${id}-pe">Вкажіть номер повністю, щоб ми могли передзвонити</span>
      </div>
    </div>
    ${withService ? (select ? `<div class="field js-service-field">
      <label class="field__label" for="${id}-sv">Послуга</label>
      <select class="input" id="${id}-sv" name="service">
        <option value="">Оберіть послугу або залиште порожнім</option>
        ${SERVICE_OPTIONS.map((o) => `<option${o === service ? ' selected' : ''}>${o}</option>`).join('')}
      </select>
    </div>` : `<input type="hidden" name="service" value="${esc(service)}">`) : ''}
    ${withComment ? `<div class="field">
      <label class="field__label" for="${id}-c">${commentLabel} <i>(необов’язково)</i></label>
      <textarea class="input" id="${id}-c" name="comment" rows="3" maxlength="600" placeholder="${esc(commentPh)}"></textarea>
    </div>` : ''}
    <input type="text" name="website" tabindex="-1" autocomplete="off" class="sr-only" aria-hidden="true">
    <button class="btn btn--primary btn--lg btn--block" type="submit"><span class="btn__label">${button}</span>${ic('arrow-right', 'btn__arrow')}</button>
    <p class="form__consent">Натискаючи кнопку, ви погоджуєтесь з <a href="${link('polityka-konfidentsiinosti/')}">політикою конфіденційності</a>. Менеджер передзвонить, щоб погодити час.</p>
  </form>
  <div class="form-status form-status--ok" role="status" tabindex="-1">
    <h3>${ic('check-circle')}Заявку прийнято!</h3>
    <p class="js-ok-text">Менеджер зателефонує вам найближчим часом, щоб погодити час візиту. Ми працюємо щоденно з 08:00 до 20:00.</p>
    <div class="form-status__actions"><button type="button" class="btn btn--ghost btn--sm js-lead-reset">Надіслати ще одну заявку</button></div>
  </div>
  <div class="form-status form-status--fail" role="alert" tabindex="-1">
    <h3>${ic('alert')}Не вдалося надіслати заявку</h3>
    <p>Схоже, зв’язок перервався. Зателефонуйте нам або напишіть у месенджер — відповімо одразу.</p>
    <div class="form-status__actions">
      <a class="btn btn--primary btn--sm" href="tel:${SITE.shops.slus.tel}">${ic('phone')}Слюсарний цех</a>
      <a class="btn btn--ghost btn--sm" href="tel:${SITE.shops.kuz.tel}">${ic('phone')}Кузовний цех</a>
    </div>
    ${msgr()}
  </div>
</div>`;
}

const leadCard = (opts = {}) => `<div class="leadcard">
  <div class="leadcard__head">
    <div><h2>${opts.title || 'Запис на сервіс'}</h2><p>${opts.sub || 'Передзвонимо й погодимо зручний час'}</p></div>
    <span class="leadcard__badge js-open-badge">08:00–20:00</span>
  </div>
  ${leadForm(opts)}
  <div class="leadcard__alt"><span>Або напишіть нам:</span>${msgr(opts.shop || 'slus')}</div>
</div>`;

// compact one-line booking form (hero): shop + name + phone + submit
function quickForm({ source = 'hero' } = {}) {
  const id = `f${++formSeq}`;
  return `<div class="js-lead-wrap qbook">
  <div class="qbook__head"><b>Онлайн-запис</b><span class="leadcard__badge js-open-badge">08:00–20:00</span></div>
  <form class="qbook__form js-lead" novalidate data-source="${source}" aria-label="Швидкий запис на сервіс">
    <fieldset class="segmented qbook__shop" aria-label="Оберіть цех">
      <input type="radio" name="shop" id="${id}-s" value="slus" checked><label for="${id}-s">Слюсарний<small>ремонт і ТО</small></label>
      <input type="radio" name="shop" id="${id}-k" value="kuz"><label for="${id}-k">Кузовний<small>кузов, фарбування</small></label>
    </fieldset>
    <div class="field qbook__name"><label class="sr-only" for="${id}-n">Ім’я (необов’язково)</label><input class="input" id="${id}-n" name="name" type="text" autocomplete="given-name" placeholder="Ім’я" maxlength="60"></div>
    <div class="field qbook__phone"><label class="sr-only" for="${id}-p">Телефон</label><input class="input js-phone" id="${id}-p" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+38 (0__) ___ __ __" required aria-describedby="${id}-pe"><span class="field__error" id="${id}-pe">Вкажіть номер повністю</span></div>
    <input type="text" name="website" tabindex="-1" autocomplete="off" class="sr-only" aria-hidden="true">
    <button class="btn btn--primary btn--lg qbook__submit" type="submit"><span class="btn__label">Записатися</span>${ic('arrow-right', 'btn__arrow')}</button>
  </form>
  <p class="qbook__note">Менеджер передзвонить і погодить час. Натискаючи кнопку, ви погоджуєтесь з <a href="${link('polityka-konfidentsiinosti/')}">політикою конфіденційності</a>.</p>
  <div class="form-status form-status--ok" role="status" tabindex="-1"><h3>${ic('check-circle')}Заявку прийнято!</h3><p>Менеджер зателефонує вам найближчим часом, щоб погодити час візиту. Ми працюємо щоденно з 08:00 до 20:00.</p><div class="form-status__actions"><button type="button" class="btn btn--ghost btn--sm js-lead-reset">Надіслати ще одну заявку</button></div></div>
  <div class="form-status form-status--fail" role="alert" tabindex="-1"><h3>${ic('alert')}Не вдалося надіслати заявку</h3><p>Схоже, зв’язок перервався. Зателефонуйте нам або напишіть у месенджер — відповімо одразу.</p><div class="form-status__actions"><a class="btn btn--primary btn--sm" href="tel:${SITE.shops.slus.tel}">${ic('phone')}Слюсарний цех</a><a class="btn btn--ghost btn--sm" href="tel:${SITE.shops.kuz.tel}">${ic('phone')}Кузовний цех</a></div>${msgr()}</div>
</div>`;
}

/* ------------------------------------------------------------------ */
/* Chrome: head, header, footer                                        */
/* ------------------------------------------------------------------ */
const NAV = [
  ['poslugy/', 'Послуги', true],
  ['tsiny/', 'Ціни'],
  ['pro-nas/', 'Про нас'],
  ['blog/', 'Блог'],
  ['kontakty/', 'Контакти'],
];
const POPULAR = ['tekhnichne-obsluhovuvannia', 'kompiuterna-diahnostyka', 'kompleksna-diahnostyka', 'kuzovnyi-remont', 'farbuvannia-avto', 'remont-akpp', 'shynomontazh', 'pidminne-avto'];

function header(active) {
  const s = SITE.shops;
  return `<a class="skip-link" href="#main">Перейти до вмісту</a>
<div class="topbar">
  <div class="container">
    <div class="topbar__group">
      <a class="topbar__item" href="${SITE.map}" target="_blank" rel="noopener">${ic('pin')}${SITE.city}, ${SITE.address}<span class="topbar__hide-md">&nbsp;· ${SITE.district}</span></a>
      <span class="topbar__item"><span class="topbar__dot js-open-dot"></span><span class="js-open-text">${SITE.hours}</span></span>
    </div>
    <div class="topbar__group">
      <a class="topbar__item" href="tel:${s.slus.tel}"><span class="topbar__hide-md">Слюсарний:</span> ${s.slus.phone}</a>
      <a class="topbar__item" href="tel:${s.kuz.tel}"><span class="topbar__hide-md">Кузовний:</span> ${s.kuz.phone}</a>
    </div>
  </div>
</div>
<header class="header" id="header">
  <div class="container"><div class="header__inner">
    <a class="logo" href="${link('')}" aria-label="Auto Master — на головну"><img src="${R}assets/img/logo.svg" width="145" height="60" alt="Auto Master"></a>
    <nav class="nav" aria-label="Головне меню">
      ${NAV.map(([href, label, mega]) => mega
        ? `<button class="nav__link js-mega-toggle" type="button" aria-expanded="false" aria-controls="mega"${active === href ? ' aria-current="page"' : ''}>${label}${ic('chevron-down')}</button>`
        : `<a class="nav__link" href="${link(href)}"${active === href ? ' aria-current="page"' : ''}>${label}</a>`).join('')}
    </nav>
    <div class="header__actions">
      <button class="iconbtn js-search-open" type="button" aria-label="Пошук послуги або ціни">${ic('search')}</button>
      <div class="header-phone"><a href="tel:${s.slus.tel}">${s.slus.phone}</a><small>${SITE.hours}</small></div>
      <button class="btn btn--primary btn--sm" type="button" ${bookAttrs()}>Записатися</button>
      <button class="iconbtn burger js-drawer-open" type="button" aria-label="Відкрити меню" aria-controls="drawer" aria-expanded="false">${ic('menu')}</button>
    </div>
  </div></div>
  <div class="mega" id="mega" role="region" aria-label="Каталог послуг">
    <div class="container"><div class="mega__inner">
      <div class="mega__aside">
        <span class="eyebrow">Каталог</span>
        <h2 class="h3">150+ послуг для вашого авто</h2>
        <p>Від заміни оливи до відновлення після ДТП — слюсарний і кузовний цехи на одній адресі.</p>
        <a class="btn btn--primary btn--sm" href="${link('poslugy/')}">Усі послуги${ic('arrow-right')}</a>
        <a class="link-arrow" href="${link('tsiny/')}">Прайс-лист${ic('arrow-right')}</a>
      </div>
      <div class="mega__grid">
        <div class="mega__col">
          <h3>${ic('wrench')}Популярне</h3>
          ${POPULAR.map((sl) => `<a href="${svcUrl(sl)}">${svcBySlug[sl].name}${svcBySlug[sl].price ? `<span>${svcBySlug[sl].price}</span>` : ''}</a>`).join('')}
        </div>
        <div class="mega__col">
          <h3>${ic('grid')}Слюсарний цех</h3>
          ${catalog.filter((c) => c.shop === 'slus').slice(0, 11).map((c) => `<a href="${link('poslugy/')}#${c.slug}">${c.title}<span>${c.items.length}</span></a>`).join('')}
        </div>
        <div class="mega__col">
          <h3>${ic('carbody')}Кузовний цех та інше</h3>
          ${catalog.filter((c) => c.shop === 'kuz').map((c) => `<a href="${link('poslugy/')}#${c.slug}">${c.title}<span>${c.items.length}</span></a>`).join('')}
          ${catalog.filter((c) => c.shop === 'slus').slice(11).map((c) => `<a href="${link('poslugy/')}#${c.slug}">${c.title}<span>${c.items.length}</span></a>`).join('')}
        </div>
      </div>
    </div></div>
  </div>
</header>
<div class="drawer" id="drawer" aria-hidden="true">
  <div class="drawer__scrim js-drawer-close"></div>
  <div class="drawer__panel" role="dialog" aria-modal="true" aria-label="Меню">
    <div class="drawer__head">
      <a class="logo" href="${link('')}"><img src="${R}assets/img/logo.svg" width="145" height="60" alt="Auto Master"></a>
      <button class="iconbtn js-drawer-close" type="button" aria-label="Закрити меню">${ic('close')}</button>
    </div>
    <div class="drawer__body">
      <nav class="drawer__nav" aria-label="Мобільне меню">
        <details><summary>Послуги${ic('chevron-down')}</summary>
          <div class="drawer__sub">
            ${POPULAR.map((sl) => `<a href="${svcUrl(sl)}">${svcBySlug[sl].name}</a>`).join('')}
            <a href="${link('poslugy/')}" style="color:var(--g-300);font-weight:600">Усі 150+ послуг →</a>
          </div>
        </details>
        ${NAV.slice(1).map(([href, label]) => `<a href="${link(href)}"${active === href ? ' aria-current="page"' : ''}>${label}${ic('arrow-right')}</a>`).join('')}
        <a href="${link('vakansii/')}">Вакансії${ic('arrow-right')}</a>
      </nav>
      <div class="drawer__phones">
        <a href="tel:${s.slus.tel}"><span><small>Слюсарний цех</small><br><b>${s.slus.phone}</b></span>${ic('phone')}</a>
        <a href="tel:${s.kuz.tel}"><span><small>Кузовний цех</small><br><b>${s.kuz.phone}</b></span>${ic('phone')}</a>
      </div>
      <p class="small" style="color:#9aa19a">${SITE.city}, ${SITE.address} · ${SITE.hours}</p>
    </div>
    <div class="drawer__foot">
      <button class="btn btn--primary btn--block" type="button" ${bookAttrs()}>Записатися на сервіс</button>
      ${msgr()}
    </div>
  </div>
</div>`;
}

function footer() {
  const s = SITE.shops;
  return `<footer class="footer">
  <div class="container">
    <div class="footer__top">
      <div class="footer__brand">
        <a class="logo" href="${link('')}" aria-label="Auto Master — на головну"><img src="${R}assets/img/logo.svg" width="145" height="60" alt="Auto Master" loading="lazy"></a>
        <p>Мережа автосервісів у Києві: слюсарний і кузовний цехи, ТО, діагностика та ремонт авто будь-якої складності. Спеціалізація — VAG, преміальні марки та multi-brand.</p>
        ${socials()}
      </div>
      <div>
        <h3>Послуги</h3>
        <div class="footer__links">${POPULAR.slice(0, 7).map((sl) => `<a href="${svcUrl(sl)}">${svcBySlug[sl].name}</a>`).join('')}<a href="${link('poslugy/')}" class="hl" style="color:#fff">Усі послуги →</a></div>
      </div>
      <div>
        <h3>Компанія</h3>
        <div class="footer__links">
          <a href="${link('pro-nas/')}">Про автосервіс</a><a href="${link('tsiny/')}">Прайс-лист</a><a href="${svcUrl('yurydychnym-osobam')}">Юридичним особам</a><a href="${svcUrl('pryhin-avto-zi-ssha')}">Пригін авто зі США</a><a href="${link('blog/')}">Блог</a><a href="${link('vakansii/')}">Вакансії</a><a href="${link('kontakty/')}">Контакти</a>
        </div>
      </div>
      <div>
        <h3>Контакти</h3>
        <div class="footer__contact">
          <a class="hl" href="${SITE.map}" target="_blank" rel="noopener"><b>${SITE.address}</b><small>${SITE.city}, ${SITE.zip}</small></a>
          <a class="hl" href="tel:${s.slus.tel}"><b>${s.slus.phone}</b><small>Слюсарний цех, автомийка, шиномонтаж</small></a>
          <a class="hl" href="tel:${s.kuz.tel}"><b>${s.kuz.phone}</b><small>Кузовний ремонт і фарбування</small></a>
          <a class="hl" href="mailto:${SITE.email}"><b>${SITE.email}</b><small>${SITE.hours}</small></a>
        </div>
      </div>
    </div>
    <div class="footer__mega" aria-hidden="true">Auto<span>Master</span></div>
    <div class="footer__bottom">
      <span>© ${new Date().getFullYear()} Auto Master. Усі права захищені.</span>
      <nav aria-label="Юридична інформація"><a href="${link('polityka-konfidentsiinosti/')}">Політика конфіденційності</a><a href="${link('tsiny/')}">Ціни орієнтовні</a></nav>
    </div>
  </div>
</footer>
<div class="mbar" id="mbar">
  <a href="tel:${s.slus.tel}" aria-label="Подзвонити">${ic('phone')}Дзвінок</a>
  <a href="${s.slus.viber}" aria-label="Написати у Viber">${ic('viber', 'ico--fill')}Viber</a>
  <button class="mbar__main" type="button" ${bookAttrs()}>${ic('calendar')}Записатися</button>
</div>
<dialog class="modal" id="book-modal" aria-labelledby="book-title">
  <div class="modal__inner">
    <button class="modal__close js-modal-close" type="button" aria-label="Закрити">${ic('close')}</button>
    <div class="modal__head"><h2 id="book-title">Запис на сервіс</h2><p>Залиште номер — менеджер передзвонить і погодить час та деталі.</p></div>
    <div class="modal__service" hidden>${ic('wrench')}<span>Послуга: <b class="js-modal-service"></b></span></div>
    ${leadForm({ source: 'modal' })}
    <div class="leadcard__alt"><span>Швидше написати?</span>${msgr()}</div>
  </div>
</dialog>
<dialog class="modal palette" id="search-modal" aria-label="Пошук послуг і цін">
  <div class="palette__bar">${ic('search')}<input type="search" class="js-search-input" placeholder="Знайти послугу або ціну, напр. «колодки», «ГРМ», «R17»" aria-label="Пошук" autocomplete="off"><kbd>Esc</kbd></div>
  <div class="palette__results js-search-results" role="listbox" aria-label="Результати пошуку"></div>
</dialog>
<div class="toast" id="toast" role="status" aria-live="polite"></div>`;
}

function layout({ path: pth, title, description, body, active = '', schema = [], ogImage = 'assets/img/og.jpg', noindex = false }) {
  const canonical = SITE.url + pth;
  const ld = [
    { '@context': 'https://schema.org', '@type': 'AutoRepair', name: 'Auto Master', url: SITE.url, logo: SITE.url + 'assets/img/logo.svg', image: SITE.url + 'assets/img/team-1280.jpg', email: SITE.email, telephone: SITE.shops.slus.tel, priceRange: '₴₴',
      address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressLocality: SITE.city, postalCode: SITE.zip, addressCountry: 'UA' },
      openingHoursSpecification: [{ '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], opens: '08:00', closes: '20:00' }],
      sameAs: SITE.socials.map((s) => s[2]),
      department: Object.values(SITE.shops).map((s) => ({ '@type': 'AutoRepair', name: s.full, telephone: s.tel })) },
    ...schema,
  ];
  return `<!doctype html>
<html lang="uk" data-root="${R}" data-lead-endpoint="${R}api/lead.php">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
${noindex ? '<meta name="robots" content="noindex">' : ''}
<link rel="canonical" href="${canonical}">
<meta name="theme-color" content="#121412">
<meta property="og:type" content="website">
<meta property="og:locale" content="uk_UA">
<meta property="og:site_name" content="Auto Master">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${SITE.url}${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="${R}assets/img/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${R}assets/img/apple-touch-icon.png">
<link rel="preload" href="${R}assets/fonts/montserrat-cyr.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="${R}assets/fonts/inter-cyr.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${R}assets/css/main.css?v=${ASSET_V}">
<script>document.documentElement.classList.add('js')</script>
<script type="application/ld+json">${JSON.stringify(ld.length === 1 ? ld[0] : ld)}</script>
</head>
<body>
${header(active)}
<main id="main">
${body}
</main>
${footer()}
<script src="${R}assets/js/main.js?v=${ASSET_V}" defer></script>
</body>
</html>`;
}

/* ------------------------------------------------------------------ */
/* Shared sections                                                     */
/* ------------------------------------------------------------------ */
const crumbs = (items) => `<nav class="crumbs" aria-label="Хлібні крихти"><a href="${link('')}">Головна</a>${items.map(([label, href], i) => `${ic('chevron-right')}${href && i < items.length - 1 ? `<a href="${link(href)}">${label}</a>` : `<span aria-current="page">${label}</span>`}`).join('')}</nav>`;
const crumbsLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [['Головна', ''], ...items].map(([n, h], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: SITE.url + (h || '') })) });
const faqLd = (faq) => ({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faq.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() } })) });

const accordion = (faq) => `<div class="acc">${faq.map(([q, a], i) => `<details${i === 0 ? ' open' : ''}><summary>${q}<span class="acc__icon">${ic('plus')}</span></summary><div class="acc__body">${a.startsWith('<') ? a : `<p>${a}</p>`}</div></details>`).join('')}</div>`;

const reviewCards = (list, tag = '') => list.map((r) => `<article class="review reveal">
  <div class="review__head"><span class="review__ava" aria-hidden="true">${initials(r.name)}</span><div><b>${esc(r.name)}</b><small>${fmtDate(r.date)}</small></div>${stars()}</div>
  <p>${esc(r.text)}</p>${tag ? `<span class="review__tag">${tag}</span>` : ''}
</article>`).join('');

function reviewsSection(list, { title = 'Що кажуть клієнти', lead = 'Відгуки клієнтів про роботу автосервісу.', dark = false } = {}) {
  return `<section class="section${dark ? ' section--dark' : ' section--paper'}" aria-labelledby="rev-title">
  <div class="container reviews">
    <aside class="rating reveal">
      <span class="eyebrow">Відгуки</span>
      <div class="rating__score num">4.9</div>
      ${stars()}
      <p>Середній рейтинг за оцінкою наших клієнтів</p>
      <a class="btn btn--light btn--sm" href="${SITE.map}" target="_blank" rel="noopener">Відгуки на Google${ic('arrow-up-right')}</a>
    </aside>
    <div>
      <div class="section-head" style="margin-bottom:28px"><div class="section-head__text"><h2 class="h2" id="rev-title">${title}</h2><p class="lead">${lead}</p></div></div>
      <div class="revgrid">${list.map((r) => reviewCards([r], r.tag)).join('')}</div>
    </div>
  </div>
</section>`;
}

function ctaBand({ title = 'Запишіться на сервіс — передзвонимо й погодимо час', text = 'Залиште номер телефону або зателефонуйте напряму в потрібний цех. Працюємо щоденно з 08:00 до 20:00.', shop = 'slus', service = '', source = 'cta' } = {}) {
  const s = SITE.shops;
  return `<section class="section section--tight" aria-label="Запис на сервіс">
  <div class="container">
    <div class="ctaband reveal">
      <div class="on-dark ctaband__text">
        <h2>${title}</h2>
        <p>${text}</p>
        <div class="ctaband__phones">
          <a href="tel:${s.slus.tel}"><small>Слюсарний цех</small><b>${s.slus.phone}</b></a>
          <a href="tel:${s.kuz.tel}"><small>Кузовний цех</small><b>${s.kuz.phone}</b></a>
        </div>
      </div>
      ${leadCard({ title: 'Залишити заявку', sub: 'Відповідаємо протягом робочого дня', shop, service, source, withShop: true })}
    </div>
  </div>
</section>`;
}

function contactSection({ heading = true } = {}) {
  const s = SITE.shops;
  return `<section class="section" id="contacts" aria-labelledby="contacts-title">
  <div class="container">
    ${heading ? `<div class="section-head"><div class="section-head__text"><span class="eyebrow">Як нас знайти</span><h2 class="h2" id="contacts-title">Обидва цехи — на Квітучій, 20</h2><p class="lead">Зручний заїзд, парковка та комфортна зона очікування.</p></div><a class="btn btn--ghost" href="${SITE.map}" target="_blank" rel="noopener">${ic('route')}Прокласти маршрут</a></div>` : ''}
    <div class="contact">
      <div class="contact__card reveal">
        <div class="contact__rows">
          <div class="contact__row"><span class="contact__ic">${ic('pin')}</span><div><small>Адреса</small><b>${SITE.city}, ${SITE.address}</b><p class="small muted" style="color:#9aa19a">${SITE.district}, ${SITE.zip}</p></div></div>
          <div class="contact__row"><span class="contact__ic">${ic('wrench')}</span><div><small>Слюсарний цех · автомийка · шиномонтаж</small><a class="big" href="tel:${s.slus.tel}">${s.slus.phone}</a></div></div>
          <div class="contact__row"><span class="contact__ic">${ic('carbody')}</span><div><small>Кузовний ремонт · фарбування</small><a class="big" href="tel:${s.kuz.tel}">${s.kuz.phone}</a></div></div>
          <div class="contact__row"><span class="contact__ic">${ic('clock')}</span><div><small>Графік роботи</small><b>${SITE.hours}</b></div></div>
          <div class="contact__row"><span class="contact__ic">${ic('mail')}</span><div><small>Електронна пошта</small><a class="big" href="mailto:${SITE.email}">${SITE.email}</a></div></div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:12px;align-items:center;justify-content:space-between">${msgr()}<button class="btn btn--primary" type="button" ${bookAttrs()}>Записатися</button></div>
      </div>
      <div class="map reveal" data-delay="1">
        <div class="map__placeholder">
          <div>
            <span class="map__pin">${ic('pin')}</span>
            <b>Auto Master на Квітучій, 20</b>
            <p>${SITE.city}, ${SITE.district}</p>
            <div class="map__actions">
              <button class="btn btn--dark btn--sm js-map-load" type="button" data-src="${SITE.mapEmbed}">Показати карту</button>
              <a class="btn btn--ghost btn--sm" href="${SITE.map}" target="_blank" rel="noopener">Google Maps${ic('arrow-up-right')}</a>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</section>`;
}

function priceTable(rows, { book = true } = {}) {
  return `<div class="ptable"><table>
    <thead><tr><th scope="col">Послуга</th><th scope="col">Ціна</th></tr></thead>
    <tbody>${rows.map((r) => r.group ? `<tr class="ptable__group"><td colspan="2">${esc(r.group)}</td></tr>` : `<tr><td>${esc(r.name)}</td><td>${esc(r.price)}${book ? `<button class="ptable__book" type="button" ${bookAttrs(r.name)} aria-label="Записатися: ${esc(r.name)}">${ic('calendar')}</button>` : ''}</td></tr>`).join('')}</tbody>
  </table></div>`;
}
const priceNote = () => `<p class="pricenote">${ic('info')}Ціни орієнтовні та можуть відрізнятися залежно від складності робіт, технічних особливостей автомобіля і його маси. Точну вартість назве майстер після огляду — до початку робіт.</p>`;

/* ------------------------------------------------------------------ */
/* HOME                                                                */
/* ------------------------------------------------------------------ */
const BOARD = {
  slus: [
    ['Технічне обслуговування', 'Олива, фільтри, рідини — запчастини в наявності', 'від 1500 грн', 'wrench', 'tekhnichne-obsluhovuvannia'],
    ['Комп’ютерна діагностика', 'Розшифруємо помилки й пояснимо, що робити', 'від 800 грн', 'diag', 'kompiuterna-diahnostyka'],
    ['Діагностика ходової', 'Підвіска, сайлентблоки, амортизатори', 'від 700 грн', 'suspension', null],
    ['Заміна ГРМ', 'Ремінь або ланцюг, бензин і дизель', 'від 3500 грн', 'engine', null],
    ['Ремонт автоелектрики', 'Проводка, датчики, блоки керування', 'від 900 грн', 'bolt', null],
    ['Ремонт АКПП і DSG', 'Діагностика, ремонт, мехатронік', 'від 1800 грн', 'gearbox', 'remont-akpp'],
    ['Гальмівна система', 'Колодки, диски, супорти, рідина', 'від 1200 грн', 'brake', null],
    ['Заправка кондиціонера', 'Фреон і масло, антибактеріальна чистка', 'від 800 грн', 'snow', null],
    ['Шиномонтаж', 'Монтаж + балансування 4 коліс', 'від 680 грн', 'tire', 'shynomontazh'],
  ],
  kuz: [
    ['Кузовний ремонт', 'Вм’ятини, рихтування, зварювання', 'від 1800 грн', 'carbody', 'kuzovnyi-remont'],
    ['Фарбування авто', 'Локальне й повне, комп’ютерний підбір фарби', 'від 1000 грн', 'spray', 'farbuvannia-avto'],
    ['Відновлення після ДТП', 'Геометрія кузова, заміна елементів', null, 'shield', null],
    ['Полірування авто', 'Видалення подряпин, нанокераміка', null, 'sparkle', null],
    ['Ремонт бампера і пластику', 'Відновлення без заміни деталі', null, 'carbody', null],
    ['Детейлінг', 'Мийка, кераміка, PPF, антихром', null, 'drop', 'deteilinh'],
    ['Відновлення фар', 'Полірування та відновлення оптики', null, 'headlight', null],
    ['Ремонт авто зі США', 'Відновлення авто з аукціонів', null, 'ship', null],
    ['Заміна лобового скла', 'Оригінал і замінники Sekurit, Pilkington, XYG', null, 'grid', null],
  ],
};
const boardRow = ([name, sub, price, icon, page], shop) => {
  const inner = `<span class="svc__icon">${ic(icon)}</span><span class="svc__name">${name}<small>${sub}</small></span><span class="svc__price">${price ? price : '<small>ціна</small>після огляду'}</span>${ic('arrow-right', 'svc__go')}`;
  return page ? `<a class="svc" href="${svcUrl(page)}">${inner}</a>` : `<button class="svc" type="button" style="width:100%;text-align:left" ${bookAttrs(name, shop)}>${inner}</button>`;
};

const HOME_FAQ = [
  ['Які послуги ви надаєте?', `<p>Auto Master — спеціалізований автосервіс для легкових автомобілів групи VAG та multi-brand. Ми виконуємо:</p><ul><li>комп’ютерну та технічну діагностику;</li><li>ремонт двигуна, коробки передач, ходової;</li><li>технічне обслуговування — заміну ГРМ, мастил, фільтрів, розхідників;</li><li>чіп-тюнінг і програмне оновлення;</li><li>ремонт електросистем та електроніки;</li><li>кузовний ремонт і малярні роботи.</li></ul>`],
  ['Як записатися на обслуговування?', 'Залиште заявку на сайті або зателефонуйте в потрібний цех. Ми підберемо зручний час і проконсультуємо щодо всіх питань.'],
  ['Скільки часу займає ремонт або діагностика?', `<ul><li>Діагностика — від 30 хвилин.</li><li>Технічне обслуговування — 1–2 години.</li><li>Ремонт — залежить від складності; точний час повідомимо після діагностики.</li></ul>`],
  ['Чи є у вас оригінальні запчастини?', 'Так. Працюємо з оригінальними запчастинами та перевіреними аналогами — допоможемо підібрати найкращий варіант за якістю та ціною.'],
  ['Чи дізнаюся я вартість до початку ремонту?', 'Так. Ми завжди виконуємо діагностику перед початком ремонту й узгоджуємо кошторис. Після робіт ви отримуєте документи, що підтверджують виконані послуги.'],
  ['Де ви знаходитесь?', `Київ, ${SITE.address} (${SITE.district}). Зручний заїзд, парковка, комфортна зона очікування. Слюсарний і кузовний цехи працюють за однією адресою.`],
  ['Чи є у вас шиномонтаж?', 'Так — швидка заміна шин і балансування коліс. А ще автомийка та хімчистка: усі послуги в одному місці для вашої зручності.'],
  ['Як залишитися на колесах, поки авто в ремонті?', `Скористайтеся <a href="${'{R}'}poslugy/pidminne-avto/">підмінним авто</a> — 1000 грн/доба, або <a href="${'{R}'}poslugy/konsierzh-servis/">консьєрж-сервісом</a>: заберемо авто за вказаною адресою й повернемо після робіт.`],
];

const BRANDS_VAG = ['Volkswagen', 'Audi', 'Škoda', 'SEAT', 'Porsche', 'Bentley', 'Lamborghini', 'Bugatti'];
const BRANDS = ['Mercedes-Benz', 'BMW', 'Toyota', 'Lexus', 'Land Rover', 'Jaguar', 'Volvo', 'Ford', 'Honda', 'Hyundai', 'Kia', 'Mazda', 'Mitsubishi', 'Nissan', 'Subaru', 'Suzuki', 'Renault', 'Jeep', 'Dodge', 'Chrysler', 'SsangYong'];

function homePage() {
  const s = SITE.shops;
  const tabs = ['Заміна технічних рідин і фільтрів', 'Гальмівна система', 'Ходова частина', 'ГРМ (газорозподільний механізм)', 'Діагностика автомобіля', 'Шиномонтажні роботи'];
  const homeReviews = [
    ...reviews('pg_tehnichne-obslugovuvannia.html').slice(0, 2).map((r) => ({ ...r, tag: 'Технічне обслуговування' })),
    ...reviews('pg_kuzovnyj-remont-avtomobilya.html').slice(0, 1).map((r) => ({ ...r, tag: 'Кузовний ремонт' })),
    ...reviews('pg_kompleksna-diagnostika.html').slice(2, 3).map((r) => ({ ...r, tag: 'Діагностика перед купівлею' })),
    ...reviews('pg_remont-akpp.html').slice(0, 1).map((r) => ({ ...r, tag: 'Ремонт АКПП' })),
    ...reviews('pg_painting.html').slice(1, 2).map((r) => ({ ...r, tag: 'Фарбування' })),
  ];
  const faq = HOME_FAQ.map(([q, a]) => [q, a.replaceAll('{R}', R)]);
  const body = `
<section class="hero" aria-labelledby="hero-title">
  <div class="hero__media" aria-hidden="true">${pic('hero', { eager: true, sizes: '(max-width:760px) 760px, 1280px' })}</div>
  <div class="container hero__inner">
    <div class="hero__content on-dark">
      <div class="hero__kicker"><span class="brandpill" aria-label="Слюсарний і кузовний цех"><span>Слюсарний</span><span>Кузовний</span></span><span class="hero__status"><span class="topbar__dot js-open-dot"></span><span class="js-open-text">${SITE.hours}</span></span></div>
      <h1 class="h1 hero__title" id="hero-title">Ремонт і обслуговування авто <span class="pill">у Києві</span></h1>
      <p class="lead">Спеціалізуємося на VAG і преміальних марках, обслуговуємо multi-brand. Діагностика та кошторис — до початку робіт, гарантія — на всі роботи.</p>
      <div class="hero__cta">
        <button class="btn btn--primary btn--lg" type="button" ${bookAttrs()}>Записатися на сервіс${ic('arrow-right', 'btn__arrow')}</button>
        <a class="btn btn--glass btn--lg" href="tel:${s.slus.tel}">${ic('phone')}${s.slus.phone}</a>
      </div>
    </div>
    <aside class="hero__rating on-dark" aria-label="Рейтинг">
      <b class="num">4.9</b><div>${stars()}<small>середній рейтинг клієнтів</small></div>
    </aside>
    <div class="hero__book">${quickForm({ source: 'hero' })}</div>
  </div>
</section>

<section class="trust" aria-label="Наші переваги">
  <div class="container trust__inner">
    <div class="trust__item"><span class="trust__icon">${ic('award')}</span><div><b>VAG + multi-brand</b><span>а також гібриди HEV, mHEV, PHEV</span></div></div>
    <div class="trust__item"><span class="trust__icon">${ic('doc')}</span><div><b>Кошторис до ремонту</b><span>і документи на виконані роботи</span></div></div>
    <div class="trust__item"><span class="trust__icon">${ic('check-circle')}</span><div><b>Оригінал і аналоги</b><span>на вибір — за якістю та ціною</span></div></div>
    <div class="trust__item"><span class="trust__icon">${ic('clock')}</span><div><b>Щодня 08:00–20:00</b><span>без вихідних</span></div></div>
  </div>
</section>

<section class="section" aria-labelledby="shops-title">
  <div class="container">
    <div class="section-head">
      <div class="section-head__text"><span class="eyebrow">Два цехи · одна адреса</span><h2 class="h2" id="shops-title">Звертайтеся напряму <span class="soft">до потрібних майстрів</span></h2></div>
      <p class="lead" style="max-width:400px">У кожного цеху — свій телефон і своя команда. Так ви швидше отримаєте відповідь по суті.</p>
    </div>
    <div class="shops">
      <article class="shop shop--mech reveal">
        <div class="shop__media" aria-hidden="true">${pic('engine', { sizes: '(max-width:760px) 100vw, 620px' })}</div>
        <div class="shop__body">
          <span class="shop__tag">${ic('wrench')}Слюсарний цех</span>
          <h3>ТО, діагностика, двигун, ходова та електрика</h3>
          <p>Регламентне обслуговування, складна діагностика та ремонт вузлів — від заміни оливи до капремонту двигуна й DSG.</p>
          <ul class="shop__list">${['Технічне обслуговування', 'Діагностика авто', 'Двигун і ГРМ', 'Ходова та кермо', 'АКПП, МКПП, DSG', 'Автоелектрика і прошивка', 'Кондиціонер і опалення', 'Шиномонтаж і мийка'].map((t) => `<li>${t}</li>`).join('')}</ul>
          <div class="shop__foot"><a class="shop__phone" href="tel:${s.slus.tel}"><small>Телефон цеху</small>${s.slus.phone}</a><button class="btn btn--primary" type="button" ${bookAttrs('', 'slus')}>Записатися${ic('arrow-right', 'btn__arrow')}</button></div>
        </div>
      </article>
      <article class="shop shop--body reveal" data-delay="1">
        <div class="shop__media" aria-hidden="true">${pic('body', { sizes: '(max-width:760px) 100vw, 620px' })}</div>
        <div class="shop__body">
          <span class="shop__tag">${ic('carbody')}Кузовний цех</span>
          <h3>Кузов, фарбування та відновлення після ДТП</h3>
          <p>Рихтування, геометрія кузова, зварювання, ремонт пластику, фарбування у спеціальних боксах і полірування.</p>
          <ul class="shop__list">${['Кузовний ремонт', 'Відновлення після ДТП', 'Фарбування авто', 'Полірування', 'Ремонт бампера і пластику', 'Відновлення фар', 'Ремонт авто зі США', 'Детейлінг'].map((t) => `<li>${t}</li>`).join('')}</ul>
          <div class="shop__foot"><a class="shop__phone" href="tel:${s.kuz.tel}"><small>Телефон цеху</small>${s.kuz.phone}</a><button class="btn btn--light" type="button" ${bookAttrs('', 'kuz')}>Записатися${ic('arrow-right', 'btn__arrow')}</button></div>
        </div>
      </article>
    </div>
  </div>
</section>

<section class="section section--paper" id="services" aria-labelledby="svc-title">
  <div class="container">
    <div class="section-head">
      <div class="section-head__text"><span class="eyebrow">Послуги та ціни</span><h2 class="h2" id="svc-title">Популярні послуги</h2><p class="lead">Ціни «від» — для орієнтиру. Точну вартість майстер назве після огляду й до початку робіт.</p></div>
      <a class="btn btn--ghost" href="${link('poslugy/')}">Усі 150+ послуг${ic('arrow-right')}</a>
    </div>
    <div class="board">
      <div class="board__col reveal"><h3><span>${ic('wrench')}Слюсарний цех</span><a href="tel:${s.slus.tel}">${ic('phone')}${s.slus.phone}</a></h3>${BOARD.slus.map((r) => boardRow(r, 'slus')).join('')}</div>
      <div class="board__col reveal" data-delay="1"><h3><span>${ic('carbody')}Кузовний цех</span><a href="tel:${s.kuz.tel}">${ic('phone')}${s.kuz.phone}</a></h3>${BOARD.kuz.map((r) => boardRow(r, 'kuz')).join('')}</div>
    </div>
    <div class="promo reveal">
      <div class="promo__body">
        <div class="promo__price"><small>Перед купівлею авто</small>2000<span>грн</span></div>
        <h2>Комплексна діагностика авто</h2>
        <p>Бажаєте купити або продати авто? Обов’язково запишіться на попередню діагностику: двигун, коробка, ходова, гальма, електроніка, кузов і ЛФП.</p>
        <div class="promo__cta"><button class="btn btn--primary" type="button" ${bookAttrs('Комплексна діагностика перед купівлею', 'slus')}>Записатися${ic('arrow-right', 'btn__arrow')}</button><a class="btn btn--glass" href="${svcUrl('kompleksna-diahnostyka')}">Що перевіряємо</a></div>
      </div>
      <div class="promo__media" aria-hidden="true">${pic('diag', { sizes: '(max-width:1060px) 100vw, 560px' })}</div>
    </div>
  </div>
</section>

<section class="section section--dark section--grain" aria-labelledby="how-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Як ми працюємо</span><h2 class="h2" id="how-title">Прозоро <span class="soft">на кожному етапі</span></h2></div><p class="lead" style="max-width:420px">Жодних «зайвих» ремонтів: ви знаєте, що робимо і скільки це коштує, ще до початку робіт.</p></div>
    <ol class="steps">
      ${[
        ['Заявка', 'Залиште номер на сайті, зателефонуйте або напишіть у месенджер — менеджер погодить зручний час.'],
        ['Діагностика і кошторис', 'Перед ремонтом завжди діагностуємо авто й узгоджуємо кошторис і перелік робіт.'],
        ['Ремонт', 'Сучасне обладнання, кваліфіковані майстри, оригінальні запчастини або перевірені аналоги — на ваш вибір.'],
        ['Видача з гарантією', 'Отримуєте авто, документи на виконані роботи та гарантію на роботи й комплектуючі.'],
      ].map(([t, p], i) => `<li class="step reveal" data-delay="${i}"><span class="step__num">0${i + 1}</span><h3>${t}</h3><p>${p}</p></li>`).join('')}
    </ol>
    <div class="steps__cta"><button class="btn btn--primary btn--lg" type="button" ${bookAttrs()}>Почати із заявки${ic('arrow-right', 'btn__arrow')}</button><span>або телефонуйте: <a href="tel:${s.slus.tel}">${s.slus.phone}</a></span></div>
  </div>
</section>

<section class="section" aria-labelledby="why-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Чому Auto Master</span><h2 class="h2" id="why-title">Сервіс, якому <span class="soft">довіряють своє авто</span></h2></div></div>
    <div class="bento">
      <article class="tile tile--photo tile--tall reveal">${pic('vag', { sizes: '(max-width:760px) 100vw, 420px' })}<div class="tile__cap">${ic('users')}<h3>Сучасне обладнання та сертифіковані майстри</h3><p>Автомеханіки регулярно проходять курси навчання та підвищення кваліфікації — це швидша діагностика й надійніший ремонт.</p></div></article>
      <article class="tile tile--dark tile--wide reveal" data-delay="1">${ic('award')}<h3>Спеціалізація — VAG і преміальні марки</h3><p>Знаємо особливості автомобілів концерну VAG, обслуговуємо преміальні бренди та multi-brand.</p><div class="tile__brands">${BRANDS_VAG.slice(0, 6).map((b) => `<span>${b}</span>`).join('')}<span>+ multi-brand</span></div></article>
      <article class="tile tile--green reveal">${ic('clock')}<div class="tile__big">7/7</div><h3>Працюємо щодня з 08:00 до 20:00</h3><p>Без вихідних — зручно заїхати до або після роботи.</p></article>
      <article class="tile reveal" data-delay="1">${ic('doc')}<h3>Прозорі ціни</h3><p>Кошторис до початку ремонту, документи після. Без «зайвих» робіт.</p></article>
      <article class="tile reveal">${ic('shield')}<h3>Гарантія на роботи</h3><p>А на куплені у нас запчастини — гарантія на комплектуючі та витратні матеріали.</p></article>
      <article class="tile reveal" data-delay="1">${ic('check-circle')}<h3>Оригінал і аналоги</h3><p>Працюємо з великими постачальниками оригінальних запчастин та сумісних аналогів.</p></article>
      <article class="tile tile--photo tile--wide2 reveal">${pic('lift', { sizes: '(max-width:760px) 100vw, 640px' })}<div class="tile__cap">${ic('plug')}<h3>Гібриди та електромобілі</h3><p>Обслуговуємо авто зі звичайними та гібридними двигунами (HEV, mHEV, PHEV), а також електромобілі: Audi e-tron, VW ID.4, ID.6, Porsche Taycan.</p></div></article>
    </div>
  </div>
</section>

<section class="section section--paper" id="prices" aria-labelledby="price-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Прайс</span><h2 class="h2" id="price-title">Ціни на основні роботи</h2><p class="lead">Оберіть категорію — і запишіться в один клік з потрібного рядка.</p></div><a class="btn btn--ghost" href="${link('tsiny/')}">Повний прайс-лист${ic('arrow-right')}</a></div>
    <div class="tabs" role="tablist" aria-label="Категорії цін">
      ${tabs.map((t, i) => `<button class="tab" role="tab" type="button" id="pt-${i}" aria-controls="pp-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${t.replace(' (газорозподільний механізм)', '')}</button>`).join('')}
    </div>
    <div class="pricebox">
      <div>
        ${tabs.map((t, i) => { const c = prices.find((p) => p.title === t); const rows = c.rows.slice(0, t === 'Шиномонтажні роботи' ? 9 : 8); return `<div role="tabpanel" id="pp-${i}" aria-labelledby="pt-${i}"${i ? ' hidden' : ''}>${priceTable(rows)}<a class="link-arrow" style="margin-top:16px" href="${link('tsiny/')}#${priceSlug(t)}">Усі ціни категорії (${c.rows.filter((r) => r.name).length})${ic('arrow-right')}</a></div>`; }).join('')}
        ${priceNote()}
      </div>
      <aside class="pricecta on-dark reveal">
        <h3>Не знайшли свою послугу?</h3>
        <p>Опишіть, що турбує, — підкажемо, яка діагностика потрібна, і зорієнтуємо за вартістю.</p>
        <ul class="pricecta__list">${['Комплектуючі для ТО в наявності', 'Кошторис — до початку робіт', 'Гарантія на роботи та запчастини'].map((t) => `<li>${ic('check')}${t}</li>`).join('')}</ul>
        <button class="btn btn--primary btn--block" type="button" ${bookAttrs()}>Отримати консультацію</button>
        <a class="btn btn--glass btn--block" href="tel:${s.slus.tel}">${ic('phone')}${s.slus.phone}</a>
      </aside>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="extras-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Додаткові послуги</span><h2 class="h2" id="extras-title">Залишайтеся мобільними, <span class="soft">поки авто в ремонті</span></h2></div></div>
    <div class="extras">
      <article class="extra extra--rent reveal">
        <div class="extra__cars" aria-hidden="true"><figure>${pic('jetta', { sizes: '320px' })}<figcaption>VW Jetta MK6 USA</figcaption></figure><figure>${pic('passat', { sizes: '320px' })}<figcaption>VW Passat B7 USA</figcaption></figure></div>
        <span class="eyebrow">Підмінне авто</span>
        <h3>Оренда авто на час ремонту</h3>
        <div class="extra__price"><b>1000 грн</b><span>/ доба · мінімум 1 доба</span></div>
        <p>Сучасні авто на автоматі: VW Jetta MK6 USA та VW Passat B7 USA. Зареєстровані й застраховані (КАСКО, автоцивілка).</p>
        <div class="extra__chips">${['Від 22 років', 'Стаж від 2 років', 'Паспорт, права, ІПН'].map((t) => `<span class="chip">${ic('check')}${t}</span>`).join('')}</div>
        <div class="extra__foot"><button class="btn btn--primary" type="button" ${bookAttrs('Підмінне авто', 'slus')}>Забронювати${ic('arrow-right', 'btn__arrow')}</button><a class="btn btn--ghost" href="${svcUrl('pidminne-avto')}">Умови оренди</a></div>
      </article>
      <article class="extra extra--conc reveal" data-delay="1">
        <div class="extra__media" aria-hidden="true">${pic('b-used', { sizes: '(max-width:760px) 100vw, 560px' })}</div>
        <span class="eyebrow">Консьєрж-сервіс</span>
        <h3>Заберемо авто — і повернемо готовим</h3>
        <ol class="extra__steps">${['Приїжджаємо за авто за вказаною адресою', 'Доставляємо в наш сервісний центр', 'Проводимо огляд і ремонт — після погодження', 'Привозимо авто в зручне для вас місце'].map((t) => `<li>${t}</li>`).join('')}</ol>
        <div class="extra__foot"><button class="btn btn--primary" type="button" ${bookAttrs('Консьєрж-сервіс', 'slus')}>Замовити${ic('arrow-right', 'btn__arrow')}</button><a class="btn btn--glass" href="${svcUrl('konsierzh-servis')}">Детальніше</a></div>
      </article>
    </div>
  </div>
</section>

${reviewsSection(homeReviews, { title: 'Що кажуть клієнти', lead: 'Відгуки про ТО, кузовний ремонт, діагностику та ремонт коробки передач.' })}

<section class="section section--tight" aria-labelledby="brands-title">
  <div class="container"><div class="section-head" style="margin-bottom:28px"><div class="section-head__text"><span class="eyebrow">Марки</span><h2 class="h2" id="brands-title">Обслуговуємо авто будь-яких марок</h2></div><p class="lead" style="max-width:420px">Досвід, кваліфікація, обладнання та запчастини для ремонту авто будь-якої складності.</p></div></div>
  <div class="marquee" aria-hidden="true"><div class="marquee__track">${[...BRANDS_VAG, ...BRANDS.slice(0, 8), ...BRANDS_VAG, ...BRANDS.slice(0, 8)].map((b) => `<span class="marquee__item${BRANDS_VAG.includes(b) ? ' marquee__item--vag' : ''}">${b}</span>`).join('')}</div></div>
  <div class="marquee marquee--rev" aria-hidden="true"><div class="marquee__track">${[...BRANDS.slice(8), ...BRANDS.slice(8)].map((b) => `<span class="marquee__item">${b}</span>`).join('')}</div></div>
  <p class="sr-only">Марки: ${[...BRANDS_VAG, ...BRANDS].join(', ')}.</p>
</section>

<section class="section section--paper" aria-labelledby="faq-title">
  <div class="container faq">
    <div class="faq__aside">
      <span class="eyebrow">Питання та відповіді</span>
      <h2 class="h2" id="faq-title">Часті запитання</h2>
      <p class="lead">Не знайшли відповідь? Залиште номер — проконсультуємо безкоштовно.</p>
      <button class="btn btn--primary" type="button" ${bookAttrs('Консультація')}>Поставити запитання</button>
    </div>
    ${accordion(faq)}
  </div>
</section>

<section class="section section--dark" aria-labelledby="video-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Відео</span><h2 class="h2" id="video-title">Майстри розповідають</h2></div><a class="btn btn--ghost" href="https://www.youtube.com/@carmasterUA" target="_blank" rel="noopener">${ic('youtube', 'ico--fill')}YouTube-канал</a></div>
    <div class="videos">${SITE.videos.map(([id, t, tags], i) => `<article class="video reveal" data-delay="${i}">
      <div class="video__frame"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="" loading="lazy" width="480" height="360"><button class="video__play js-yt" type="button" data-id="${id}" aria-label="Відтворити відео: ${esc(t)}"><span>${ic('play')}</span></button></div>
      <h3>${t}</h3><p>${tags}</p></article>`).join('')}</div>
  </div>
</section>

<section class="section" aria-labelledby="blog-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Блог</span><h2 class="h2" id="blog-title">Корисні поради від майстрів</h2></div><a class="btn btn--ghost" href="${link('blog/')}">Усі статті${ic('arrow-right')}</a></div>
    <div class="posts posts--home">${postCards([posts[0], posts[11], posts[7]])}</div>
  </div>
</section>

${ctaBand({ source: 'home-cta' })}
${contactSection()}`;
  return layout({ path: '', title: 'Автосервіс у Києві — ремонт і ТО авто, кузовний ремонт | Auto Master', description: 'Auto Master — автосервіс у Києві на Квітучій, 20: ТО, діагностика, ремонт двигуна, АКПП, ходової, кузовний ремонт і фарбування. VAG, преміум і multi-brand. Щоденно 08:00–20:00.', body, active: '', schema: [faqLd(faq)] });
}

function postCards(list, feature = false) {
  return list.map((p, i) => { const f = feature && i === 0; return `<a class="post${f ? ' post--feature' : ''} reveal" data-delay="${i % 3}" href="${p.url}" data-cat="${esc(p.cat)}">
  <div class="post__media">${pic(p.img, { sizes: f ? '(max-width:760px) 100vw, 720px' : '(max-width:760px) 100vw, 400px' })}<span class="post__cat">${esc(p.cat.charAt(0) + p.cat.slice(1).toLowerCase())}</span></div>
  <div class="post__body">
    <h3>${esc(p.title)}</h3>
    <p>${esc(p.excerpt.replace(/\s*\.\.\.$/, '…').replace(/,\.\.\.$/, '…'))}</p>
    <span class="link-arrow">Читати статтю${ic('arrow-up-right')}</span>
  </div>
</a>`; }).join('');
}

/* ------------------------------------------------------------------ */
/* SERVICE DETAIL                                                      */
/* ------------------------------------------------------------------ */
const pheroMedia = (name) => name ? `<div class="phero__media" aria-hidden="true">${pic(name, { eager: true, sizes: '(max-width:760px) 760px, 1280px' })}</div>` : '';
const SVC_IMG = {
  'tekhnichne-obsluhovuvannia': ['hood', 'engine'], 'kompiuterna-diahnostyka': ['b-checkengine', 'diag'], 'kompleksna-diahnostyka': ['diag', 'b-used'],
  'kuzovnyi-remont': ['b-crash', 'body'], 'farbuvannia-avto': ['b-polish', 'paint'], 'remont-akpp': ['engine', 'lift'], shynomontazh: ['b-pothole', 'b-suspension'],
  avtomyika: ['b-wash', 'b-paintcheck'], deteilinh: ['b-paintcheck', 'b-polish'], 'pidminne-avto': ['yard', null], 'konsierzh-servis': ['b-used', 'yard'],
  'yurydychnym-osobam': ['lift', 'vag'], 'pryhin-avto-zi-ssha': ['dent', 'body'],
};
function servicePage(sv) {
  const shop = SITE.shops[sv.shop];
  const revs = reviews(sv.reviews);
  const rows = sv.priceRows
    ? allPriceRows.filter((r) => sv.priceRows.includes(r.name))
    : (sv.priceCats || []).flatMap((t) => { const c = prices.find((p) => p.title === t || p.title.startsWith(t.slice(0, 18))); return c ? (sv.priceCats.length > 1 ? [{ group: c.title }, ...c.rows] : c.rows) : []; });
  const sub = sv.subCat ? catalog.find((c) => c.title === sv.subCat) : null;
  const items = [['Послуги', 'poslugy/'], [sv.name, `poslugy/${sv.slug}/`]];
  const metas = [
    sv.price && [ic('coins'), sv.priceLabel || 'Вартість', sv.price],
    sv.time && [ic('clock'), sv.timeLabel || 'Час виконання', sv.time],
    [ic('shield'), 'Гарантія', 'на всі роботи'],
  ].filter(Boolean);

  const body = `
<section class="phero phero--photo" aria-labelledby="svc-h1">
  ${pheroMedia((SVC_IMG[sv.slug] || [])[0])}
  <div class="container phero__inner">
    ${crumbs(items)}
    <div class="phero__grid">
      <div class="phero__content on-dark">
        <span class="eyebrow">${sv.cat}</span>
        <h1 class="h1" id="svc-h1">${sv.h1}</h1>
        <p class="lead">${sv.lead}</p>
        <div class="metas">${metas.map(([i, l, v]) => `<div class="meta">${i}<div><small>${l}</small><b>${v}</b></div></div>`).join('')}</div>
        ${sv.priceNote ? `<p class="small" style="color:#9aa19a">${sv.price ? 'Ціна' : ''} ${sv.priceNote}</p>` : ''}
        <div class="hero__cta">
          <a class="btn btn--ghost" href="tel:${shop.tel}">${ic('phone')}${shop.phone}</a>
          ${msgr(sv.shop)}
        </div>
      </div>
      ${leadCard({ title: 'Записатися', sub: sv.name, source: `svc:${sv.slug}`, shop: sv.shop, service: sv.name, select: false, withShop: false, withComment: true, commentPh: 'Марка, модель, рік — і що потрібно зробити' })}
    </div>
  </div>
</section>

${sv.works ? `<section class="section section--tight" aria-labelledby="works-title">
  <div class="container split">
    <div class="split__aside"><span class="eyebrow">${sv.cat}</span><h2 class="h2" id="works-title">${sv.worksTitle}</h2></div>
    <div class="checks">${sv.works.map((w) => `<div class="check reveal">${ic('check')}<div><b>${w}</b></div></div>`).join('')}</div>
  </div>
</section>` : ''}

${sv.symptoms ? `<section class="section section--tight" aria-labelledby="sym-title">
  <div class="container split">
    <div class="split__aside"><span class="eyebrow">Не відкладайте</span><h2 class="h2" id="sym-title">${sv.symptomsTitle}</h2><p class="lead">Звертайтеся при перших ознаках — так ремонт обійдеться дешевше.</p></div>
    <div class="checks">${sv.symptoms.map((w) => `<div class="check reveal">${ic('alert')}<div><b>${w}</b></div></div>`).join('')}</div>
  </div>
</section>` : ''}

<section class="section${sv.works || sv.symptoms ? ' section--paper' : ''}" aria-labelledby="inc-title">
  <div class="container split">
    <div class="split__aside">
      <span class="eyebrow">Детально</span>
      <h2 class="h2" id="inc-title">${sv.includesTitle}</h2>
      ${sv.note ? `<p class="lead">${sv.note}</p>` : ''}
      <button class="btn btn--primary" type="button" ${bookAttrs(sv.name, sv.shop)}>Записатися${ic('arrow-right', 'btn__arrow')}</button>
      ${(SVC_IMG[sv.slug] || [])[1] ? `<figure class="split__photo reveal">${pic(SVC_IMG[sv.slug][1], { sizes: '(max-width:1060px) 100vw, 480px' })}</figure>` : ''}
    </div>
    <ol class="numlist">${sv.includes.map(([b, p]) => `<li class="reveal"><div><b>${b}</b><p>${p}</p></div></li>`).join('')}</ol>
  </div>
</section>

${sv.levels ? `<section class="section section--paper" aria-labelledby="lvl-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Регламент</span><h2 class="h2" id="lvl-title">${sv.levels.title}</h2><p class="lead">${sv.levels.text}</p></div></div>
    <div class="cards3">${sv.levels.items.map(([t, when, p], i) => `<article class="lvl${i === 1 ? ' lvl--accent' : ''} reveal" data-delay="${i}"><span class="lvl__tag">${when}</span><h3>${t} обслуговування</h3><p>${p}</p><button class="btn ${i === 1 ? 'btn--primary' : 'btn--ghost'} btn--sm" style="justify-self:start;margin-top:8px" type="button" ${bookAttrs(`${t} ТО`, 'slus')}>Записатися</button></article>`).join('')}</div>
  </div>
</section>` : ''}

${sv.twoCols ? `<section class="section section--paper" aria-labelledby="two-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Діагностика вирішує</span><h2 class="h2" id="two-title">${sv.twoCols.title}</h2></div></div>
    <div class="cars">${[sv.twoCols.a, sv.twoCols.b].map(([t, list], i) => `<article class="car reveal" data-delay="${i}"><h3>${t}</h3><ul class="pricecta__list" style="color:var(--text)">${list.map((x) => `<li>${ic(i ? 'alert' : 'check')}${x}</li>`).join('')}</ul></article>`).join('')}</div>
  </div>
</section>` : ''}

${sv.cars ? `<section class="section section--paper" aria-labelledby="cars-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Автопарк</span><h2 class="h2" id="cars-title">Доступні авто</h2></div></div>
    <div class="cars">${sv.cars.map((c, i) => `<article class="car car--photo reveal" data-delay="${i}"><div class="car__media">${pic(['jetta', 'passat'][i], { sizes: '(max-width:760px) 100vw, 600px', alt: c.name })}</div><h3>${c.name}</h3><dl>${c.specs.map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join('')}</dl><div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap"><span class="car__price">${c.price}</span><button class="btn btn--primary btn--sm" type="button" ${bookAttrs(`Підмінне авто: ${c.name}`, 'slus')}>Забронювати</button></div></article>`).join('')}</div>
  </div>
</section>
<section class="section" aria-labelledby="cond-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Прозорі правила</span><h2 class="h2" id="cond-title">${sv.conditions.title}</h2><p class="lead">${sv.conditions.extra}</p></div></div>
    <div class="cards3">${sv.conditions.groups.map(([t, list], i) => `<article class="lvl reveal" data-delay="${i}"><h3>${t}</h3><ul class="pricecta__list" style="color:var(--text)">${list.map((x) => `<li>${ic('check')}${x}</li>`).join('')}</ul></article>`).join('')}</div>
    <div class="callout reveal" style="margin-top:20px">${ic('info')}<p><b>Важливо.</b> ${sv.conditions.note}</p></div>
  </div>
</section>` : ''}

${sv.checklist ? `<section class="section section--tight" aria-labelledby="chk-title">
  <div class="container split">
    <div class="split__aside"><span class="eyebrow">Корисно знати</span><h2 class="h2" id="chk-title">${sv.checklist.title}</h2><p class="lead">${sv.checklist.text}</p></div>
    <div class="checks">${sv.checklist.items.map((w) => `<div class="check reveal">${ic('check')}<div><b>${w}</b></div></div>`).join('')}</div>
  </div>
</section>` : ''}

${sv.why ? `<section class="section section--dark" aria-labelledby="why-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Чому ми</span><h2 class="h2" id="why-title">Переваги Auto Master</h2></div><button class="btn btn--primary" type="button" ${bookAttrs(sv.name, sv.shop)}>Записатися</button></div>
    <div class="bento bento--plain">${sv.why.map(([b, p], i) => `<article class="tile tile--dark tile--glass reveal" data-delay="${i % 2}">${ic(['award', 'users', 'shield', 'check-circle'][i % 4])}<h3>${b}</h3><p>${p}</p></article>`).join('')}</div>
  </div>
</section>` : ''}

${sub ? `<section class="section section--tight" aria-labelledby="sub-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Окремі роботи</span><h2 class="h2" id="sub-title">Види фарбування</h2></div></div>
    <div class="extra__chips">${sub.items.filter((i) => i.name !== sv.name).map((i) => `<button class="chip" type="button" ${bookAttrs(i.name, sv.shop)} style="cursor:pointer">${ic('spray')}${i.name}</button>`).join('')}</div>
  </div>
</section>` : ''}

${rows.length ? `<section class="section${sv.why ? '' : ' section--paper'}" aria-labelledby="pr-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Ціни</span><h2 class="h2" id="pr-title">Вартість робіт</h2></div><a class="btn btn--ghost" href="${link('tsiny/')}">Повний прайс-лист${ic('arrow-right')}</a></div>
    <div class="pricebox"><div>${priceTable(rows)}${priceNote()}</div>
      <aside class="pricecta on-dark"><h3>Дізнайтеся точну ціну</h3><p>Вартість залежить від моделі та стану авто. Залиште заявку — майстер зорієнтує.</p><button class="btn btn--primary btn--block" type="button" ${bookAttrs(sv.name, sv.shop)}>Записатися</button><a class="btn btn--ghost btn--block" href="tel:${shop.tel}">${ic('phone')}${shop.phone}</a></aside>
    </div>
  </div>
</section>` : ''}

${sv.faq ? `<section class="section section--paper" aria-labelledby="faq-title">
  <div class="container faq"><div class="faq__aside"><span class="eyebrow">FAQ</span><h2 class="h2" id="faq-title">Часті запитання</h2></div>${accordion(sv.faq)}</div>
</section>` : ''}

${revs.length ? reviewsSection(revs, { title: `Відгуки: ${sv.name.toLowerCase()}`, lead: 'Що кажуть клієнти, які вже скористалися послугою.' }) : ''}

<section class="section section--tight" aria-labelledby="rel-title">
  <div class="container">
    <div class="section-head" style="margin-bottom:24px"><div class="section-head__text"><h2 class="h3" id="rel-title">Також може знадобитися</h2></div><a class="link-arrow" href="${link('poslugy/')}">Усі послуги${ic('arrow-right')}</a></div>
    <div class="related">${sv.related.map((sl) => `<a href="${svcUrl(sl)}"><span class="svc__icon">${ic(svcBySlug[sl].icon)}</span>${svcBySlug[sl].name}</a>`).join('')}</div>
  </div>
</section>

${ctaBand({ title: `${sv.name}: запишіться зараз`, text: `Залиште номер — менеджер ${sv.shop === 'kuz' ? 'кузовного' : 'слюсарного'} цеху передзвонить, відповість на запитання та погодить час.`, shop: sv.shop, service: sv.name, source: `svc-cta:${sv.slug}` })}`;

  const schema = [crumbsLd(items), { '@context': 'https://schema.org', '@type': 'Service', name: sv.h1, serviceType: sv.name, areaServed: 'Київ', provider: { '@type': 'AutoRepair', name: 'Auto Master', telephone: shop.tel, address: { '@type': 'PostalAddress', streetAddress: SITE.address, addressLocality: SITE.city, addressCountry: 'UA' } }, description: sv.metaDesc }];
  if (sv.faq) schema.push(faqLd(sv.faq));
  return layout({ path: `poslugy/${sv.slug}/`, title: sv.metaTitle, description: sv.metaDesc, body, active: 'poslugy/', schema });
}

/* ------------------------------------------------------------------ */
/* CATALOG                                                             */
/* ------------------------------------------------------------------ */
function catalogPage() {
  const total = catalog.reduce((a, c) => a + c.items.length, 0);
  const body = `
<section class="phero phero--photo" aria-labelledby="cat-h1">
  ${pheroMedia('lift')}
  <div class="container phero__inner">
    ${crumbs([['Послуги', 'poslugy/']])}
    <div class="phero__grid">
      <div class="phero__content on-dark">
        <span class="eyebrow">Каталог</span>
        <h1 class="h1" id="cat-h1">Послуги автосервісу</h1>
        <p class="lead">${total} послуг у ${catalog.length} напрямах — від заміни оливи до відновлення після ДТП. Знайдіть потрібну роботу й запишіться в один клік.</p>
        <div class="price-search"><svg class="ico" aria-hidden="true"><use href="${R}assets/img/icons.svg#search"/></svg><input class="input js-cat-search" type="search" placeholder="Пошук: ГРМ, колодки, фарбування…" aria-label="Пошук послуги"></div>
      </div>
      <div class="phero__content on-dark" style="align-self:end">
        <div class="metas">
          <a class="meta" href="tel:${SITE.shops.slus.tel}">${ic('wrench')}<div><small>Слюсарний цех</small><b>${SITE.shops.slus.phone}</b></div></a>
          <a class="meta" href="tel:${SITE.shops.kuz.tel}">${ic('carbody')}<div><small>Кузовний цех</small><b>${SITE.shops.kuz.phone}</b></div></a>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section section--paper" style="padding-top:48px">
  <div class="container">
    <div class="catalog-tools">
      <div class="filterchips" role="group" aria-label="Фільтр за цехом">
        <button class="tab js-shop-filter" type="button" aria-pressed="true" aria-selected="true" data-shop="">Усі напрями</button>
        <button class="tab js-shop-filter" type="button" aria-pressed="false" data-shop="slus">Слюсарний цех</button>
        <button class="tab js-shop-filter" type="button" aria-pressed="false" data-shop="kuz">Кузовний цех</button>
      </div>
      <p class="small muted"><b class="js-cat-count">${total}</b> послуг · натисніть на послугу, щоб записатися</p>
    </div>
    <div class="catalog">
      ${catalog.map((c) => `<section class="cat js-cat" id="${c.slug}" data-shop="${c.shop}" aria-labelledby="h-${c.slug}">
        <div class="cat__head"><span class="svc__icon">${ic(c.icon)}</span><h2 id="h-${c.slug}">${c.title}<small>${c.shop === 'kuz' ? 'Кузовний цех' : 'Слюсарний цех'} · ${c.items.length} ${c.items.length === 1 ? 'послуга' : c.items.length < 5 ? 'послуги' : 'послуг'}</small></h2></div>
        <ul class="cat__list">${c.items.map((i) => `<li class="js-cat-item">${i.page ? `<a class="cat__item cat__item--page" href="${svcUrl(i.page)}">${i.name}</a>` : `<button class="cat__item" type="button" ${bookAttrs(i.name, c.shop)}>${i.name}${ic('plus')}</button>`}</li>`).join('')}</ul>
      </section>`).join('')}
    </div>
    <div class="empty js-cat-empty" hidden>Нічого не знайдено. Спробуйте інше слово або <button class="link-arrow" type="button" ${bookAttrs('Не знайшов послугу в каталозі')}>залиште заявку</button> — підкажемо.</div>
  </div>
</section>
${ctaBand({ title: 'Не впевнені, яка послуга потрібна?', text: 'Опишіть симптоми — майстер порадить, з якої діагностики почати, і зорієнтує за вартістю.', source: 'catalog-cta' })}`;
  return layout({ path: 'poslugy/', title: 'Послуги автосервісу у Києві — повний каталог | Auto Master', description: `Усі послуги автосервісу Auto Master у Києві: ТО, діагностика, двигун, ходова, АКПП/DSG, автоелектрика, кондиціонер, кузовний ремонт, фарбування, детейлінг, шиномонтаж.`, body, active: 'poslugy/', schema: [crumbsLd([['Послуги', 'poslugy/']])] });
}

/* ------------------------------------------------------------------ */
/* PRICE LIST                                                          */
/* ------------------------------------------------------------------ */
function pricePage() {
  const body = `
<section class="phero phero--photo" aria-labelledby="pr-h1">
  ${pheroMedia('hood')}
  <div class="container phero__inner">
    ${crumbs([['Ціни', 'tsiny/']])}
    <div class="phero__grid">
      <div class="phero__content on-dark">
        <span class="eyebrow">Прозорі ціни</span>
        <h1 class="h1" id="pr-h1">Прайс-лист автосервісу</h1>
        <p class="lead">Орієнтовна вартість робіт на всі види обслуговування. Усі роботи виконують кваліфіковані майстри на сучасному обладнанні.</p>
        <div class="price-search"><svg class="ico" aria-hidden="true"><use href="${R}assets/img/icons.svg#search"/></svg><input class="input js-price-search" type="search" placeholder="Знайти роботу: колодки, R17, ГРМ…" aria-label="Пошук у прайсі"></div>
      </div>
      <div class="phero__content on-dark" style="align-self:end">
        <div class="metas" style="display:grid;gap:12px">
          ${[['wrench', 'Технічне обслуговування', 'від 1500 грн'], ['engine', 'Заміна ГРМ', 'від 3500 грн'], ['bolt', 'Ремонт автоелектрики', 'від 900 грн']].map(([i, t, p]) => `<button class="meta" type="button" style="text-align:left;justify-content:flex-start;color:#fff" ${bookAttrs(t, 'slus')}>${ic(i)}<div><small>${t} · комплектуючі в наявності</small><b>${p}</b></div></button>`).join('')}
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section" style="padding-top:56px">
  <div class="container pricelayout">
    <nav class="toc" aria-label="Категорії прайсу">${prices.map((c) => `<a href="#${priceSlug(c.title)}">${c.title.replace(' (газорозподільний механізм)', '')}</a>`).join('')}</nav>
    <div>
      ${prices.map((c) => `<section class="pricegroup js-pricegroup" id="${priceSlug(c.title)}" aria-labelledby="${priceSlug(c.title)}-h"><h2 id="${priceSlug(c.title)}-h">${ic(PRICE_ICON[c.title] || 'wrench')}${c.title}</h2>${priceTable(c.rows)}</section>`).join('')}
      <div class="empty js-price-empty" hidden>Нічого не знайдено. <button class="link-arrow" type="button" ${bookAttrs('Запит ціни')}>Запитайте ціну в менеджера</button></div>
      ${priceNote()}
    </div>
  </div>
</section>
${ctaBand({ title: 'Дізнайтеся точну вартість для вашого авто', text: 'Ціна залежить від моделі, стану та складності робіт. Залиште заявку — майстер зорієнтує й погодить час візиту.', source: 'price-cta' })}`;
  return layout({ path: 'tsiny/', title: 'Ціни на ремонт авто у Києві — прайс-лист СТО | Auto Master', description: 'Прайс-лист автосервісу Auto Master: діагностика від 700 грн, заміна оливи від 500 грн, колодки від 1200 грн, ГРМ, ходова, шиномонтаж від 680 грн. Орієнтовні ціни на всі роботи.', body, active: 'tsiny/', schema: [crumbsLd([['Ціни', 'tsiny/']])] });
}

/* ------------------------------------------------------------------ */
/* ABOUT                                                               */
/* ------------------------------------------------------------------ */
function aboutPage() {
  const body = `
<section class="phero" aria-labelledby="ab-h1">
  <div class="container phero__inner">
    ${crumbs([['Про нас', 'pro-nas/']])}
    <div class="abhero">
      <div class="abhero__top on-dark">
        <div class="phero__content">
          <span class="eyebrow">Про автосервіс</span>
          <h1 class="h1" id="ab-h1">Auto Master — мережа автосервісів, що будує <span class="soft">довгі стосунки з клієнтами</span></h1>
        </div>
        <div class="abhero__side">
          <p class="lead">Ми прагнемо забезпечити кожного клієнта якісним обслуговуванням і професійним ремонтом. Гарантуємо прозорість, оперативність і високий рівень сервісу.</p>
          <div class="hero__cta"><button class="btn btn--primary btn--lg" type="button" ${bookAttrs()}>Записатися на сервіс</button><a class="btn btn--glass btn--lg" href="${link('kontakty/')}">Контакти</a></div>
        </div>
      </div>
      <figure class="figure abhero__fig">
        <picture><source type="image/webp" srcset="${R}assets/img/team-720.webp 720w, ${R}assets/img/team-1280.webp 1280w" sizes="(max-width:1060px) 100vw, 1240px"><img src="${R}assets/img/team-1280.jpg" width="1280" height="755" alt="Команда Auto Master біля автоцентру на Троєщині" fetchpriority="high"></picture>
        <figcaption>${ic('users')}Наша команда — понад 200 професіоналів</figcaption>
      </figure>
    </div>
  </div>
</section>

<section class="section section--dark" style="padding-top:0" aria-labelledby="num-title">
  <div class="container">
    <h2 class="sr-only" id="num-title">Про нас у цифрах</h2>
    <div class="stats">
      ${[['5', 'років', 'на ринку'], ['1,5', 'млн', 'задоволених клієнтів'], ['2', 'млн', 'обслужених авто'], ['5', 'тис.', 'компаній довіряють нам'], ['7', '', 'автосервісів у Києві та Одесі'], ['100', '', 'постів з підіймачами']].map(([n, u, t]) => `<div class="stat reveal"><b>${n}${u ? `<sup>${u}</sup>` : ''}</b><span>${t}</span></div>`).join('')}
    </div>
  </div>
</section>

<section class="section" aria-labelledby="val-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Цінності компанії</span><h2 class="h2" id="val-title">На чому тримається сервіс</h2></div></div>
    <div class="values">
      ${[['users', 'Команда', 'Наш успіх — результат злагодженої роботи майстрів, консультантів і менеджерів.'], ['doc', 'Чесність', 'Надаємо детальну інформацію про всі послуги та вартість робіт.'], ['coffee', 'Комфорт', 'Онлайн-запис, швидке обслуговування та затишна зона очікування з ароматною кавою.'], ['trend', 'Розвиток', 'Регулярно підвищуємо кваліфікацію, впроваджуємо новітні технології та стандарти.'], ['award', 'Якість', 'Сучасне обладнання, якісні матеріали та гарантія на всі виконані роботи.']].map(([i, t, p], k) => `<article class="value reveal" data-delay="${k % 3}">${ic(i)}<h3>${t}</h3><p>${p}</p></article>`).join('')}
    </div>
  </div>
</section>

<section class="section section--tight" aria-labelledby="gal-title">
  <div class="container">
    <div class="section-head"><div class="section-head__text"><span class="eyebrow">Фото</span><h2 class="h2" id="gal-title">Сервіс <span class="soft">зсередини</span></h2></div></div>
    <div class="gallery">
      ${[['engine', 'Ремонт двигуна'], ['diag', 'Діагностика'], ['body', 'Кузовний ремонт'], ['lift', 'Роботи на підйомнику'], ['hood', 'Обслуговування'], ['vag', 'Майстри мережі']].map(([n, c], i) => `<figure class="gallery__item gallery__item--${i + 1} reveal" data-delay="${i % 3}">${pic(n, { sizes: '(max-width:760px) 100vw, 420px', alt: c })}<figcaption>${c}</figcaption></figure>`).join('')}
    </div>
  </div>
</section>

<section class="section section--paper" aria-labelledby="team-title">
  <div class="container split">
    <div class="split__aside">
      <span class="eyebrow">Команда</span>
      <h2 class="h2" id="team-title">Понад 200 досвідчених фахівців</h2>
      <p class="lead">Кваліфіковані механіки, діагности, менеджери та консультанти, які постійно вдосконалюють свої навички.</p>
      <p class="muted">Auto Master — це не просто автосервіс. Це люди, які щодня працюють над тим, щоб ваш автомобіль був у найкращому стані.</p>
      <a class="link-arrow" href="${link('vakansii/')}">Вакансії${ic('arrow-right')}</a>
    </div>
    <div>
      <div class="network">
        ${[['Auto Master', 'Ремонт і обслуговування автомобілів усіх марок'], ['VAG Master', 'Спеціалізований сервіс для авто концерну VAG'], ['MB Master', 'Спеціалізований сервіс для Mercedes-Benz']].map(([n, t], i) => `<article class="network__item reveal" data-delay="${i}"><span class="brandpill"><span>${n.split(' ')[0]}</span><span>Master</span></span><p class="muted">${t}</p></article>`).join('')}
      </div>
      <figure class="figure reveal" style="margin-top:16px;background:#fff;border:1px solid var(--line)"><img src="${R}assets/img/network.webp" width="488" height="332" alt="Мережа автосервісів Auto Master, VAG Master та MB Master" loading="lazy" style="max-width:420px;margin:12px auto;object-fit:contain"></figure>
    </div>
  </div>
</section>

<section class="section" aria-labelledby="b2b-title">
  <div class="container">
    <div class="promo reveal">
      <div class="promo__body">
        <div class="promo__price"><small>Для бізнесу</small>B2B</div>
        <h2 id="b2b-title">Працюємо з фізичними та юридичними особами</h2>
        <p>Великий, середній та малий бізнес довіряє нам обслуговування свого автопарку: планові ТО, ремонт, оригінальні запчастини, індивідуальний розрахунок.</p>
        <div class="promo__cta"><a class="btn btn--primary" href="${svcUrl('yurydychnym-osobam')}">Умови для бізнесу${ic('arrow-right', 'btn__arrow')}</a></div>
      </div>
      <div class="promo__media" aria-hidden="true">${pic('vag', { sizes: '(max-width:1060px) 100vw, 560px' })}</div>
    </div>
  </div>
</section>
${ctaBand({ source: 'about-cta' })}`;
  return layout({ path: 'pro-nas/', title: 'Про автосервіс Auto Master — мережа СТО у Києві', description: 'Auto Master — мережа автосервісів: понад 200 фахівців, 100 постів з підіймачами, автосервіси в Києві та Одесі. Чесність, якість і гарантія на всі роботи.', body, active: 'pro-nas/', schema: [crumbsLd([['Про нас', 'pro-nas/']])] });
}

/* ------------------------------------------------------------------ */
/* CONTACTS                                                            */
/* ------------------------------------------------------------------ */
function contactsPage() {
  const s = SITE.shops;
  const shopCard = (k, i) => { const x = s[k]; return `<article class="car reveal" data-delay="${i}">
    <span class="brandpill"><span>Auto</span><span>Master</span></span>
    <h2 class="h3">${x.name}</h2>
    <dl><dt>Адреса</dt><dd>${SITE.city}, ${SITE.address}</dd><dt>Телефон</dt><dd><a href="tel:${x.tel}">${x.phone}</a></dd><dt>Графік</dt><dd>${SITE.hours}</dd><dt>Напрями</dt><dd>${k === 'kuz' ? 'кузовний ремонт, фарбування, полірування' : 'ТО, діагностика, ремонт, автомийка, шиномонтаж'}</dd></dl>
    <div style="display:flex;flex-wrap:wrap;gap:10px;align-items:center"><a class="btn btn--primary btn--sm" href="tel:${x.tel}">${ic('phone')}Подзвонити</a><button class="btn btn--ghost btn--sm" type="button" ${bookAttrs('', k)}>Записатися</button>${msgr(k)}</div>
  </article>`; };
  const body = `
<section class="phero phero--photo" aria-labelledby="ct-h1">
  ${pheroMedia('yard')}
  <div class="container phero__inner">
    ${crumbs([['Контакти', 'kontakty/']])}
    <div class="phero__grid">
      <div class="phero__content on-dark">
        <span class="eyebrow">Контакти</span>
        <h1 class="h1" id="ct-h1">Приїжджайте на Квітучу, 20</h1>
        <p class="lead">Слюсарний і кузовний цехи Auto Master працюють за однією адресою — щоденно з 08:00 до 20:00. Auto Master — частина мережі сервісів разом із VAG Master та MB Master.</p>
        <div class="hero__cta"><a class="btn btn--primary btn--lg" href="${SITE.map}" target="_blank" rel="noopener">${ic('route')}Прокласти маршрут</a><a class="btn btn--ghost btn--lg" href="mailto:${SITE.email}">${ic('mail')}${SITE.email}</a></div>
      </div>
    </div>
  </div>
</section>
<section class="section section--tight section--paper">
  <div class="container"><div class="cars">${shopCard('slus', 0)}${shopCard('kuz', 1)}</div></div>
</section>
${contactSection({ heading: true })}
<section class="section section--tight" style="padding-top:0">
  <div class="container"><div class="section-head" style="margin-bottom:0"><div class="section-head__text"><span class="eyebrow">Ми в соцмережах</span><h2 class="h3">Новини, відео та корисні поради</h2></div>${socials(true)}</div></div>
</section>
${ctaBand({ source: 'contacts-cta' })}`;
  return layout({ path: 'kontakty/', title: 'Контакти автосервісу Auto Master — Київ, вул. Квітуча, 20', description: `Auto Master: Київ, вул. Квітуча, 20. Слюсарний цех ${s.slus.phone}, кузовний цех ${s.kuz.phone}. Щоденно 08:00–20:00. ${SITE.email}`, body, active: 'kontakty/', schema: [crumbsLd([['Контакти', 'kontakty/']])] });
}

/* ------------------------------------------------------------------ */
/* BLOG, VACANCIES, PRIVACY, 404                                       */
/* ------------------------------------------------------------------ */
function blogPage() {
  const cats = [...new Set(posts.map((p) => p.cat))];
  const body = `
<section class="phero phero--photo" aria-labelledby="bl-h1">
  ${pheroMedia('b-timing')}
  <div class="container phero__inner">
    ${crumbs([['Блог', 'blog/']])}
    <div class="phero__content on-dark"><span class="eyebrow">Блог</span><h1 class="h1" id="bl-h1">Блог для автолюбителів і професіоналів</h1><p class="lead" style="max-width:720px">Статті, поради щодо ремонту та корисна інформація для автомобілістів від майстрів Auto Master.</p></div>
  </div>
</section>
<section class="section section--paper" style="padding-top:48px">
  <div class="container">
    <div class="tabs tabs--wrap" role="group" aria-label="Категорії статей">
      <button class="tab js-blog-filter" type="button" aria-pressed="true" aria-selected="true" data-cat="">Усі</button>
      ${cats.map((c) => `<button class="tab js-blog-filter" type="button" aria-pressed="false" data-cat="${esc(c)}">${esc(c.charAt(0) + c.slice(1).toLowerCase())}</button>`).join('')}
    </div>
    <div class="posts">${postCards(posts, true)}</div>
  </div>
</section>
${ctaBand({ source: 'blog-cta', title: 'Знайшли симптом у своєму авто?', text: 'Не відкладайте — запишіться на діагностику. Майстер пояснить причину й вартість ремонту до початку робіт.' })}`;
  return layout({ path: 'blog/', title: 'Блог автосервісу Auto Master — поради з ремонту та догляду за авто', description: 'Корисні статті від майстрів Auto Master: двигун, ходова, гальма, автоелектрика, кузовний ремонт, фарбування, шиномонтаж і сезонний догляд за авто.', body, active: 'blog/', schema: [crumbsLd([['Блог', 'blog/']])] });
}

function vacanciesPage() {
  const body = `
<section class="phero phero--photo" aria-labelledby="vc-h1">
  ${pheroMedia('vag')}
  <div class="container phero__inner">
    ${crumbs([['Вакансії', 'vakansii/']])}
    <div class="phero__grid">
      <div class="phero__content on-dark">
        <span class="eyebrow">Кар’єра в Auto Master</span>
        <h1 class="h1" id="vc-h1">Вакансії</h1>
        <p class="lead">У мережі Auto Master працює понад 200 фахівців: механіки, діагности, менеджери та консультанти. Ми регулярно підвищуємо кваліфікацію команди й впроваджуємо новітні технології.</p>
        <p class="muted" style="color:#a9b0a9">Актуальний перелік вакансій уточнюйте за телефоном або залиште контакти — ми зв’яжемося, щойно з’явиться відповідна позиція.</p>
        <div class="hero__cta"><a class="btn btn--ghost" href="tel:${SITE.shops.slus.tel}">${ic('phone')}${SITE.shops.slus.phone}</a><a class="btn btn--ghost" href="mailto:${SITE.email}">${ic('mail')}${SITE.email}</a></div>
      </div>
      ${leadCard({ title: 'Залишити контакти', sub: 'Розкажіть коротко про досвід', source: 'vacancy', withShop: false, withService: false, withComment: true, commentLabel: 'Посада та досвід', commentPh: 'Напр.: автоелектрик, 5 років досвіду', button: 'Надіслати' })}
    </div>
  </div>
</section>
<section class="section">
  <div class="container"><div class="values values--4">
    ${[['users', 'Команда професіоналів', 'Злагоджена робота майстрів, консультантів і менеджерів.'], ['trend', 'Розвиток', 'Навчання та підвищення кваліфікації.'], ['award', 'Сучасне обладнання', 'Працюємо з передовими технологіями.'], ['building', 'Мережа сервісів', 'Auto Master, VAG Master та MB Master.']].map(([i, t, p]) => `<article class="value reveal">${ic(i)}<h3>${t}</h3><p>${p}</p></article>`).join('')}
  </div></div>
</section>`;
  return layout({ path: 'vakansii/', title: 'Вакансії автосервісу Auto Master у Києві', description: 'Робота в Auto Master: механіки, діагности, менеджери, консультанти. Залиште контакти — зв’яжемося, щойно з’явиться відповідна вакансія.', body, schema: [crumbsLd([['Вакансії', 'vakansii/']])] });
}

function privacyPage() {
  const body = `
<section class="phero"><div class="container phero__inner">${crumbs([['Політика конфіденційності', 'polityka-konfidentsiinosti/']])}<div class="phero__content on-dark"><h1 class="h1" style="font-size:clamp(32px,4.4vw,52px)">Політика конфіденційності</h1></div></div></section>
<section class="section"><div class="container prose">
  <p>Ця сторінка пояснює, як автосервіс Auto Master (Київ, ${SITE.address}) використовує дані, які ви залишаєте на сайті.</p>
  <h2>Які дані ми отримуємо</h2>
  <ul><li>Ім’я (за бажанням) та номер телефону, які ви вказуєте у формі запису.</li><li>Обрану послугу, цех та коментар до заявки.</li><li>Технічну інформацію про сторінку, з якої надіслано заявку.</li></ul>
  <h2>Для чого ми їх використовуємо</h2>
  <ul><li>Щоб зателефонувати вам, погодити час візиту та деталі обслуговування.</li><li>Щоб відповісти на ваше запитання щодо послуг і вартості робіт.</li></ul>
  <h2>Передача третім особам</h2>
  <p>Ми не продаємо й не передаємо ваші дані третім особам, крім випадків, передбачених законодавством України.</p>
  <h2>Як видалити дані</h2>
  <p>Напишіть нам на <a href="mailto:${SITE.email}">${SITE.email}</a> або зателефонуйте за номером <a href="tel:${SITE.shops.slus.tel}">${SITE.shops.slus.phone}</a> — ми видалимо ваші контактні дані.</p>
</div></section>`;
  return layout({ path: 'polityka-konfidentsiinosti/', title: 'Політика конфіденційності | Auto Master', description: 'Як автосервіс Auto Master обробляє дані, залишені у формах запису на сайті.', body, schema: [] });
}

function notFoundPage() {
  const body = `<section class="section section--dark notfound-wrap"><div class="container notfound"><div><div class="notfound__code">404</div><h1 class="h2" style="margin-top:12px">Сторінку не знайдено</h1><p class="lead" style="margin:16px auto 28px;max-width:520px">Можливо, її перенесли. Знайдіть потрібну послугу через пошук або поверніться на головну.</p><div class="hero__cta" style="justify-content:center"><a class="btn btn--primary" href="${link('')}">На головну</a><button class="btn btn--ghost js-search-open" type="button">${ic('search')}Пошук послуги</button></div></div></div></section>`;
  return layout({ path: '404.html', title: 'Сторінку не знайдено | Auto Master', description: 'Сторінку не знайдено.', body, noindex: true });
}

/* ------------------------------------------------------------------ */
/* Write                                                               */
/* ------------------------------------------------------------------ */
function write(rel, html) {
  const file = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
}
function render(rel, depth, fn) { R = '../'.repeat(depth); formSeq = 0; write(rel, fn()); }

// icons sprite
fs.writeFileSync(path.join(OUT, 'assets/img/icons.svg'), `<svg xmlns="http://www.w3.org/2000/svg">${Object.entries(icons).map(([k, v]) => `<symbol id="${k}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${v}</symbol>`).join('')}</svg>`);

render('index.html', 0, homePage);
render('poslugy/index.html', 1, catalogPage);
for (const sv of services) render(`poslugy/${sv.slug}/index.html`, 2, () => servicePage(sv));
render('tsiny/index.html', 1, pricePage);
render('pro-nas/index.html', 1, aboutPage);
render('kontakty/index.html', 1, contactsPage);
render('blog/index.html', 1, blogPage);
render('vakansii/index.html', 1, vacanciesPage);
render('polityka-konfidentsiinosti/index.html', 1, privacyPage);
render('404.html', 0, notFoundPage);

// search index (paths relative to site root)
const index = [
  ...services.map((s) => ({ t: s.h1, c: 'Сторінка послуги', p: s.price || '', u: `poslugy/${s.slug}/`, i: s.icon })),
  ...catalog.flatMap((c) => c.items.filter((i) => !i.page).map((i) => ({ t: i.name, c: c.title, p: '', s: i.name, w: c.shop, i: c.icon }))),
  ...prices.flatMap((c) => c.rows.filter((r) => r.name).map((r) => ({ t: r.name, c: `Прайс · ${c.title}`, p: r.price, s: r.name, w: c.title === 'Арматурні роботи' ? 'kuz' : 'slus', i: PRICE_ICON[c.title] || 'wrench' }))),
  ...[['Ціни', 'tsiny/', 'coins'], ['Контакти', 'kontakty/', 'pin'], ['Про нас', 'pro-nas/', 'users'], ['Блог', 'blog/', 'doc'], ['Вакансії', 'vakansii/', 'users']].map(([t, u, i]) => ({ t, c: 'Сторінка', p: '', u, i })),
];
fs.writeFileSync(path.join(OUT, 'assets/js/search-index.js'), `window.AM_INDEX=${JSON.stringify(index)};`);

// sitemap + robots
const urls = ['', 'poslugy/', ...services.map((s) => `poslugy/${s.slug}/`), 'tsiny/', 'pro-nas/', 'kontakty/', 'blog/', 'vakansii/', 'polityka-konfidentsiinosti/'];
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE.url}${u}</loc></url>`).join('\n')}\n</urlset>\n`);
fs.writeFileSync(path.join(OUT, 'robots.txt'), `User-agent: *\nAllow: /\nDisallow: /api/\n\nSitemap: ${SITE.url}sitemap.xml\n`);
console.log(`Built ${urls.length + 1} pages, ${index.length} search entries.`);
