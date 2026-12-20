# Сайт-визитка andreyorlov.com

Статический сайт на трёх языках: / (русский), /sr/ (сербский), /en/ (английский). Работает на Cloudflare Workers, публикуется из ветки main.

Тексты и вёрстка правятся в tools/page.html, потом страницы и sitemap.xml пересобираются:

    npm i jsdom@24 && node tools/build.mjs

Готовые index.html, sr/index.html, en/index.html и sitemap.xml коммитятся в репозиторий.
