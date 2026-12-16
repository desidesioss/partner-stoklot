# partner.stoklot.ru — портал поставщиков СТОКЛОТ

Отдельный статический сайт от витрины [stoklot.ru](https://stoklot.ru) (репозиторий chistobaza / shopBH). Свой деплой на поддомен **partner.stoklot.ru**.

## Команды

```bash
npm run build   # собрать HTML
npm start       # http://127.0.0.1:4174/
```

## Отдельный репозиторий Git

Папку можно вынести в отдельный remote:

```bash
cd partner-stoklot
git init
git add .
git commit -m "feat: portal for suppliers"
git remote add origin <URL-вашего-репо-partner-stoklot>
git push -u origin main
```

Деплой: **GitHub Pages** из ветки `main` (корень репозитория). Домен в `CNAME` → `partner.stoklot.ru`.

Репозиторий: https://github.com/desidesioss/partner-stoklot

DNS у регистратора домена `stoklot.ru`:

| Тип | Имя | Значение |
|-----|-----|----------|
| CNAME | `partner` | `desidesioss.github.io` |

После первого деплоя в репозитории **Settings → Pages** проверьте, что указан custom domain `partner.stoklot.ru` и включён HTTPS.

## Связь с магазином

На основном сайте в шапке и футере ссылка «Поставщикам» ведёт на `SITE_PARTNER_ORIGIN` в `data/site.js` магазина (сейчас `https://partner.stoklot.ru`).

Стили: копия `css/site.css` из магазина + `css/partner.css`. После правок токенов в магазине имеет смысл обновить копию `site.css` здесь.

## Демо регистрации

Заявка и вход сохраняются в `localStorage` (`partner_stoklot_*`). Отправки на сервер пока нет. Кабинет `/kabinet/` — заглушка после входа.