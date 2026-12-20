// Собирает три страницы сайта из tools/page.html: / (ru), /sr/ (sr), /en/ (en).
// Запуск: npm i jsdom@24 && node tools/build.mjs
// Содержимое рендерится скриптом страницы заранее, чтобы Google видел текст в HTML.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const SITE = 'https://andreyorlov.com';
const ROOT = new URL('..', import.meta.url).pathname;
const tpl = readFileSync(ROOT + 'tools/page.html', 'utf8');
const today = new Date().toLocaleDateString('sv-SE'); // YYYY-MM-DD, local date

const L = {
  ru: { path: '/', og: 'ru_RU', locality: 'Белград', country: 'Сербия',
    title: 'Сайты и Telegram-боты в Белграде | Андрей Орлов',
    desc: 'Разработка сайтов, Telegram-ботов и автоматизации для малого бизнеса в Белграде и по всей Сербии. Сайт от €250, бот от €150. Русский, сербский и английский.',
    svc: ['Сайт для бизнеса', 'Telegram-бот', 'Автоматизация рутины', 'Веб-приложение и CRM'] },
  sr: { path: '/sr/', og: 'sr_RS', locality: 'Beograd', country: 'Srbija',
    title: 'Izrada sajtova i Telegram botova u Beogradu | Andrey Orlov',
    desc: 'Izrada sajtova, Telegram i Viber botova i automatizacija za male firme u Beogradu i Srbiji. Sajt od €250, bot od €150. Srpski, ruski i engleski.',
    svc: ['Sajt za biznis', 'Telegram bot', 'Automatizacija rutine', 'Veb aplikacija i CRM'] },
  en: { path: '/en/', og: 'en_US', locality: 'Belgrade', country: 'Serbia',
    title: 'Websites and Telegram bots in Belgrade | Andrey Orlov',
    desc: 'Websites, Telegram bots and automation for small businesses in Belgrade and across Serbia. Websites from €250, bots from €150. English, Russian and Serbian.',
    svc: ['Business website', 'Telegram bot', 'Routine automation', 'Web app and CRM'] },
};

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const head = l => {
  const p = L[l], url = SITE + p.path;
  const alt = Object.entries(L).map(([k, v]) => `<link rel="alternate" hreflang="${k}" href="${SITE + v.path}">`).join('\n')
    + `\n<link rel="alternate" hreflang="x-default" href="${SITE}/">`;
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    name: 'Andrey Orlov PR',
    alternateName: l === 'ru' ? 'Андрей Орлов' : 'Andrey Orlov',
    description: p.desc,
    url,
    telephone: '+381653425336',
    address: { '@type': 'PostalAddress', addressLocality: p.locality, addressCountry: 'RS' },
    areaServed: { '@type': 'Country', name: p.country },
    knowsLanguage: ['ru', 'sr', 'en'],
    sameAs: ['https://t.me/tarasula', 'https://github.com/tarasula', 'https://www.linkedin.com/in/andrey-orlov-dev/'],
    hasOfferCatalog: { '@type': 'OfferCatalog', name: p.title.split(' | ')[0],
      itemListElement: p.svc.map(n => ({ '@type': 'Offer', itemOffered: { '@type': 'Service', name: n } })) },
  };
  return `<title>${esc(p.title)}</title>
<meta name="description" content="${esc(p.desc)}">
<link rel="canonical" href="${url}">
${alt}
<meta property="og:type" content="website">
<meta property="og:url" content="${url}">
<meta property="og:title" content="${esc(p.title)}">
<meta property="og:description" content="${esc(p.desc)}">
<meta property="og:locale" content="${p.og}">
${Object.entries(L).filter(([k]) => k !== l).map(([, v]) => `<meta property="og:locale:alternate" content="${v.og}">`).join('\n')}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
`;
};

for (const l of Object.keys(L)) {
  const src = tpl.replace('{{LANG}}', l).replace('<!--HEAD-->\n', head(l));
  const dom = new JSDOM(src, { runScripts: 'dangerously', url: SITE + L[l].path, pretendToBeVisual: true });
  const out = '<!DOCTYPE html>\n' + dom.window.document.documentElement.outerHTML + '\n';
  dom.window.close();
  const dir = ROOT + (L[l].path === '/' ? '' : L[l].path.slice(1));
  mkdirSync(dir, { recursive: true });
  writeFileSync(dir + 'index.html', out);
  console.log('wrote', L[l].path);
}

const links = Object.entries(L).map(([k, v]) => `    <xhtml:link rel="alternate" hreflang="${k}" href="${SITE + v.path}"/>`).join('\n')
  + `\n    <xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/>`;
writeFileSync(ROOT + 'sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${Object.values(L).map(v => `  <url>
    <loc>${SITE + v.path}</loc>
    <lastmod>${today}</lastmod>
${links}
  </url>`).join('\n')}
</urlset>
`);
console.log('wrote sitemap.xml');
