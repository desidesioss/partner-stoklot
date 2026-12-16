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
        <li><span>04</span><div><h3>Кабинет поставщика</h3><p>Номенклатура, поставки и отчёты появятся в личном кабинете. Сейчас раздел в разработке.</p></div></li>
      </ol>
    </div>
  </section>`;
}