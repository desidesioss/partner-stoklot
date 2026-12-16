# partner-stoklot — портал поставщиков СТОКЛОТ

Статический сайт для поставщиков. Отдельный репозиторий от витрины [chistobaza](https://github.com/desidesioss/chistobaza).

## Сайт (GitHub Pages, как у chistobaza)

| | |
|---|---|
| **Публичный URL** | [https://desidesioss.github.io/partner-stoklot/](https://desidesioss.github.io/partner-stoklot/) |
| **Репозиторий** | [github.com/desidesioss/partner-stoklot](https://github.com/desidesioss/partner-stoklot) |
| **Ветка / папка** | `main`, корень `/` |
| **Custom domain** | не используем (файла `CNAME` нет) |

В GitHub: **Settings → Pages → Build from branch → main / (root)**. HTTPS включён.

С магазина ссылка «Поставщикам» ведёт на `SITE_PARTNER_ORIGIN` в `data/site.js` репозитория **chistobaza**.

## Локально

```bash
npm run build
npm start
```

Сервер по умолчанию: `http://127.0.0.1:4174/`

## URL в коде

`data/site.js`:

- `SITE_ORIGIN` — этот портал (canonical, Open Graph)
- `STORE_ORIGIN` — витрина покупателей на GitHub Pages

После правок в `data/site.js` или `scripts/` выполните `npm run build` и закоммитьте сгенерированные `index.html`.