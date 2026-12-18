import path from "node:path";
import {
  REVIEW_SLA_DAYS,
  SITE_BRAND_LOGO,
  SITE_BRAND_LOGO_ALT,
  SITE_BRAND_LOGO_HEIGHT,
  SITE_BRAND_LOGO_WIDTH,
  SITE_NAME,
  SITE_ORIGIN,
  STORE_ORIGIN,
} from "../data/site.js";

const TOP_NAV = [
  { id: "home", path: "", label: "Главная" },
  { id: "steps", path: "", hash: "kak-podklyuchitsya", label: "Как подключиться" },
  { id: "terms", path: "usloviya", label: "Условия" },
  { id: "faq", path: "voprosy", label: "Вопросы" },
];

export function e(value) {
  return String(value).replace(/[&<>"']/g, (ch) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[ch]));
}

function pageHref(fromDir, toPath, hash = "") {
  const from = fromDir || ".";
  let rel;
  if (!toPath) {
    if (!fromDir) rel = "./";
    else {
      rel = path.relative(from, ".").split(path.sep).join("/");
      rel = rel && rel !== "." ? `${rel}/` : "./";
    }
  } else {
    rel = path.relative(from, `${toPath}/index.html`).split(path.sep).join("/");
  }
  return hash ? `${rel}#${hash}` : rel;
}

function assetHref(fromDir, file) {
  const from = fromDir || ".";
  return path.relative(from, file).split(path.sep).join("/");
}

function canonUrl(pathname) {
  const base = SITE_ORIGIN.replace(/\/$/, "");
  const pathPart = String(pathname || "/").replace(/^\//, "");
  return pathPart ? `${base}/${pathPart}` : `${base}/`;
}

function storeHref(slug = "") {
  const base = STORE_ORIGIN.replace(/\/$/, "");
  const part = String(slug).replace(/^\//, "").replace(/\/$/, "");
  return part ? `${base}/${part}/` : `${base}/`;
}

function header(dir, current) {
  const logoSrc = assetHref(dir, SITE_BRAND_LOGO);
  const loginHref = pageHref(dir, "login");
  const registerHref = pageHref(dir, "register");
  const navLinks = TOP_NAV.map((item) => {
    const href = pageHref(dir, item.path, item.hash || "");
  const isCurrent = item.id === current;
    if (isCurrent && !item.hash) {
      return `<span class="nav-link nav-link--current" aria-current="page">${e(item.label)}</span>`;
    }
    return `<a class="nav-link" href="${e(href)}">${e(item.label)}</a>`;
  }).join("");

  return `<header class="site-header site-header--partner site-header--home">
    <div class="shell header-main header-main--partner">
      <a class="logo logo-img logo-img--compact" href="${e(pageHref(dir, ""))}">
        <img src="${e(logoSrc)}" alt="${e(SITE_BRAND_LOGO_ALT)}" width="${SITE_BRAND_LOGO_WIDTH}" height="${SITE_BRAND_LOGO_HEIGHT}" decoding="async" fetchpriority="high">
      </a>
      <nav class="partner-inline-nav" aria-label="Разделы портала">${navLinks}</nav>
      <div class="header-actions">
        <a class="header-store-link" href="${e(storeHref())}">Магазин для опта</a>
        <a class="header-contacts" href="${e(pageHref(dir, "login"))}">Войти</a>
        <a class="btn btn-primary" href="${e(registerHref)}">Стать поставщиком</a>
      </div>
    </div>
  </header>`;
}

function footer(dir) {
  const logoSrc = assetHref(dir, SITE_BRAND_LOGO);
  return `<footer class="site-footer">
    <div class="shell footer-grid">
      <div>
        <a class="logo logo-img logo-img--footer" href="${e(pageHref(dir, ""))}">
          <img src="${e(logoSrc)}" alt="${e(SITE_BRAND_LOGO_ALT)}" width="240" height="${Math.round((240 * SITE_BRAND_LOGO_HEIGHT) / SITE_BRAND_LOGO_WIDTH)}" loading="lazy" decoding="async">
        </a>
        <p class="hint footer-lede"><a href="${e(storeHref())}">Витрина СТОКЛОТ</a> · <a href="${e(pageHref(dir, "usloviya"))}">Условия для поставщиков</a></p>
      </div>
      <nav aria-label="Поставщикам">
        <p class="kicker">Поставщикам</p>
        <ul>
          <li><a href="${e(pageHref(dir, "register"))}">Подать заявку</a></li>
          <li><a href="${e(pageHref(dir, "login"))}">Вход в кабинет</a></li>
          <li><a href="${e(pageHref(dir, "", "kak-podklyuchitsya"))}">Как подключиться</a></li>
          <li><a href="${e(pageHref(dir, "voprosy"))}">Вопросы</a></li>
        </ul>
      </nav>
      <nav aria-label="Документы">
        <p class="kicker">Документы</p>
        <ul>
          <li><a href="${e(pageHref(dir, "usloviya"))}">Условия сотрудничества</a></li>
          <li><a href="${e(storeHref("dokumenty"))}">Документы магазина</a></li>
          <li><a href="${e(storeHref("kontakty"))}">Контакты закупок (магазин)</a></li>
        </ul>
      </nav>
    </div>
  </footer>`;
}

export function renderPage({
  dir = "",
  title,
  description,
  current = "home",
  canonicalPath,
  body,
  moduleScript = "js/site.js",
  robots = "index, follow",
  jsonLd = [],
}) {
  const canon = canonUrl(canonicalPath);
  const graph = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        name: title,
        description,
        inLanguage: "ru-RU",
        url: canon,
      },
      ...jsonLd,
    ],
  };
  const ld = JSON.stringify(graph).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${e(title)}</title>
  <meta name="description" content="${e(description)}">
  <meta name="robots" content="${e(robots)}">
  <meta name="theme-color" content="#0a0a0a">
  <link rel="canonical" href="${e(canon)}">
  <meta property="og:title" content="${e(title)}">
  <meta property="og:description" content="${e(description)}">
  <meta property="og:type" content="website">
  <meta property="og:locale" content="ru_RU">
  <meta property="og:url" content="${e(canon)}">
  <meta name="twitter:card" content="summary">
  <link rel="icon" href="${e(assetHref(dir, "favicon.svg"))}" type="image/svg+xml">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${e(assetHref(dir, "css/site.css"))}">
  <link rel="stylesheet" href="${e(assetHref(dir, "css/partner.css"))}">
  <script type="application/ld+json">${ld}</script>
</head>
<body>
  <a class="skip" href="#content">К содержанию</a>
  ${header(dir, current)}
  <main id="content">
    <noscript><p class="shell hint">Форма заявки и вход работают с JavaScript.</p></noscript>
    ${body}
  </main>
  ${footer(dir)}
  <script type="module" src="${e(assetHref(dir, "js/site.js"))}"></script>
  ${moduleScript !== "js/site.js" ? `<script type="module" src="${e(assetHref(dir, moduleScript))}"></script>` : ""}
</body>
</html>
`;
}

export function heroPartner({ title, lede, primaryHref, primaryLabel, secondaryHref, secondaryLabel }) {
  return `<section class="partner-hero">
    <div class="shell partner-hero-inner">
      <p class="partner-hero-kicker">${e(SITE_NAME)}</p>
      <h1 class="partner-hero-title">${e(title)}</h1>
      <p class="partner-hero-lede">${e(lede)}</p>
      <div class="partner-hero-actions">
        <a class="btn btn-primary" href="${e(primaryHref)}">${e(primaryLabel)}</a>
        ${secondaryHref ? `<a class="btn btn-ghost btn-hero-secondary" href="${e(secondaryHref)}">${e(secondaryLabel)}</a>` : ""}
      </div>
    </div>
  </section>`;
}

export function stepsBlock(dir, slaDays = REVIEW_SLA_DAYS) {
  const registerHref = pageHref(dir, "register");
  return `<section class="section" id="kak-podklyuchitsya">
    <div class="shell shell--narrow">
      <div class="section-head">
        <h2>Как стать поставщиком</h2>
        <p class="section-note">После подписания договора откроем рабочий кабинет. Срок ответа по заявке: до ${slaDays} рабочих дней.</p>
      </div>
      <ol class="steps">
        <li><span>01</span><div><h3>Анкета</h3><p>Заполните компанию, ИНН, категории и контакты на <a href="${e(registerHref)}">странице заявки</a>.</p></div></li>
        <li><span>02</span><div><h3>Рассмотрение</h3><p>Закупки смотрят ассортимент и документы на бренд. Ответим на почту из анкеты.</p></div></li>
        <li><span>03</span><div><h3>Договор</h3><p>Согласуем поставки, ЭДО и график. Без договора кабинет не открываем.</p></div></li>
        <li><span>04</span><div><h3>Кабинет поставщика</h3><p>После договора работаете в кабинете: номенклатура, поставки, документы. Сейчас доступен <a href="${e(pageHref(dir, "kabinet"))}">демо-режим</a> в браузере.</p></div></li>
      </ol>
    </div>
  </section>`;
}

const PARTNER_CABINET_TABS = [
  { id: "overview", label: "Обзор" },
  { id: "profile", label: "Профиль" },
  { id: "catalog", label: "Номенклатура" },
  { id: "shipments", label: "Поставки" },
  { id: "documents", label: "Документы" },
  { id: "procurement", label: "Закупки" },
];

function partnerCabinetNavMarkup(dir) {
  const tabs = PARTNER_CABINET_TABS.map((tab, index) => (
    `<button class="cabinet-nav-link" type="button" role="tab" id="cabinet-tab-${e(tab.id)}" data-cabinet-tab="${e(tab.id)}" aria-controls="cabinet-panel-${e(tab.id)}" aria-selected="${index === 0 ? "true" : "false"}" tabindex="${index === 0 ? "0" : "-1"}">${e(tab.label)}</button>`
  )).join("");
  return `<nav class="cabinet-nav" aria-label="Разделы кабинета поставщика">
    <div class="cabinet-nav-head">
      <span class="cabinet-nav-mark" aria-hidden="true"></span>
      <p class="cabinet-nav-label">Кабинет поставщика</p>
    </div>
    <div class="cabinet-nav-tabs" role="tablist" aria-orientation="vertical">${tabs}</div>
    <button class="btn btn-ghost cabinet-nav-logout" type="button" id="cabinet-logout">Выйти</button>
  </nav>`;
}

export function partnerCabinetMarkup(dir, slaDays = REVIEW_SLA_DAYS) {
  const termsHref = pageHref(dir, "usloviya");
  const kontaktyHref = storeHref("kontakty");
  return `<section class="section cabinet-section">
  <h1 class="visually-hidden">Личный кабинет поставщика</h1>
  <div class="shell cabinet-shell dashboard-section" id="partner-dashboard">
    ${partnerCabinetNavMarkup(dir)}
    <div class="cabinet-main">
      <div class="cabinet-demo-banner auth-demo partner-demo-banner" role="note">
        <p class="auth-demo-label">Демо-режим</p>
        <p class="auth-demo-values">Кабинет работает только в этом браузере. Позиции и поставки ниже для примера. После CRM данные будут с сервера. Не используйте важные пароли.</p>
      </div>
      <header class="cabinet-welcome" id="cabinet-welcome">
        <div class="cabinet-welcome-text">
          <p class="cabinet-welcome-kicker">Поставщик</p>
          <p class="cabinet-welcome-company" id="cabinet-welcome-company"></p>
          <p class="partner-status-badge" id="cabinet-status-line" hidden></p>
        </div>
        <dl class="cabinet-welcome-stats partner-welcome-stats">
          <div><dt>Позиций (демо)</dt><dd id="welcome-sku">0</dd></div>
          <div><dt>Поставок (демо)</dt><dd id="welcome-shipments">0</dd></div>
        </dl>
      </header>
      <div class="form-alert cabinet-main-alert" id="dashboard-alert" role="alert" hidden></div>
      <div class="cabinet-panel cabinet-card" id="cabinet-panel-overview" data-cabinet-panel="overview" role="tabpanel" aria-labelledby="cabinet-tab-overview" tabindex="0">
        <h2 class="cabinet-panel-title">Обзор</h2>
        <p class="hint cabinet-panel-lede" id="overview-lede"></p>
        <ul class="partner-checklist" id="overview-checklist">
          <li>Анкета отправлена в демо-хранилище браузера</li>
          <li>Закупки ответят на почту из анкеты в срок до ${slaDays} раб. дней</li>
          <li>После договора и ЭДО позиции выводятся на <a href="${e(storeHref())}">витрину опта</a></li>
        </ul>
      </div>
      <div class="cabinet-panel cabinet-card" id="cabinet-panel-profile" data-cabinet-panel="profile" role="tabpanel" aria-labelledby="cabinet-tab-profile" tabindex="0" hidden>
        <h2 class="cabinet-panel-title">Профиль</h2>
        <p class="hint">Данные из заявки. Изменения через менеджера закупок до подключения CRM.</p>
        <dl class="partner-profile-dl" id="partner-profile"></dl>
      </div>
      <div class="cabinet-panel cabinet-card" id="cabinet-panel-catalog" data-cabinet-panel="catalog" role="tabpanel" aria-labelledby="cabinet-tab-catalog" tabindex="0" hidden>
        <h2 class="cabinet-panel-title">Номенклатура</h2>
        <p class="hint">Пример карточек в демо. В проде список синхронизируется с витриной.</p>
        <div class="table-scroll">
          <table class="orders-table" id="catalog-table">
            <thead><tr><th>SKU</th><th>Название</th><th>Категория</th><th>Остаток</th><th>Уценка</th><th>Статус</th></tr></thead>
            <tbody id="catalog-tbody"></tbody>
          </table>
        </div>
      </div>
      <div class="cabinet-panel cabinet-card" id="cabinet-panel-shipments" data-cabinet-panel="shipments" role="tabpanel" aria-labelledby="cabinet-tab-shipments" tabindex="0" hidden>
        <h2 class="cabinet-panel-title">Поставки</h2>
        <p class="hint">График отгрузок согласует менеджер. Ниже пример строки в демо.</p>
        <div class="table-scroll">
          <table class="orders-table" id="shipments-table">
            <thead><tr><th>№</th><th>Дата</th><th>Склад</th><th>Позиций</th><th>Статус</th></tr></thead>
            <tbody id="shipments-tbody"></tbody>
          </table>
        </div>
      </div>
      <div class="cabinet-panel cabinet-card" id="cabinet-panel-documents" data-cabinet-panel="documents" role="tabpanel" aria-labelledby="cabinet-tab-documents" tabindex="0" hidden>
        <h2 class="cabinet-panel-title">Документы</h2>
        <p class="hint">Загрузка файлов появится с CRM. Пока подготовьте пакет по списку.</p>
        <ul class="partner-checklist">
          <li>Уставные документы и реквизиты</li>
          <li>Подтверждение прав на бренд (дистрибьютор / производитель)</li>
          <li>Сертификаты на продукцию, если требуются для категории</li>
          <li>Согласие работать по договору и <a href="${e(termsHref)}">условиям портала</a></li>
        </ul>
      </div>
      <div class="cabinet-panel cabinet-card" id="cabinet-panel-procurement" data-cabinet-panel="procurement" role="tabpanel" aria-labelledby="cabinet-tab-procurement" tabindex="0" hidden>
        <h2 class="cabinet-panel-title">Закупки</h2>
        <p class="hint">Вопросы по договору и ассортименту. В демо письмо не уходит.</p>
        <p><a class="text-link" href="${e(kontaktyHref)}">Контакты закупок на витрине</a></p>
        <form class="partner-procurement-form" id="procurement-form" novalidate>
          <label class="field">Тема<input class="field-input" name="subject" maxlength="120" autocomplete="off"></label>
          <label class="field field-wide">Сообщение<textarea class="field-input" name="body" rows="4" maxlength="2000"></textarea></label>
          <button class="btn btn-primary" type="submit">Сохранить черновик (демо)</button>
        </form>
        <p class="hint" id="procurement-draft-hint" hidden></p>
      </div>
    </div>
  </div>
</section>`;
}