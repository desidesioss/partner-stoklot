import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { SITE_NAME } from "../data/site.js";
import { heroPartner, renderPage, stepsBlock } from "./layout.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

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

function writePage(relDir, filename, html) {
  const dir = path.join(root, relDir);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, filename), html, "utf8");
}

function homeBody(dir) {
  const registerHref = pageHref(dir, "register");
  const loginHref = pageHref(dir, "login");
  return `${heroPartner({
    title: "Поставляйте сток и уценку в оптовую витрину СТОКЛОТ",
    lede: "Ищем производителей, дистрибьюторов и владельцев стоковых остатков: бытовая химия, товары для дома, электроника, паллетные лоты. Рассматриваем заявки с прозрачным ассортиментом и документами.",
    primaryHref: registerHref,
    primaryLabel: "Стать поставщиком",
    secondaryHref: loginHref,
    secondaryLabel: "Войти в кабинет",
  })}
  <section class="section section--after">
    <div class="shell">
      <div class="section-head">
        <h2>Какие категории сейчас в приоритете</h2>
        <p class="section-note">Список открыт: предложения из соседних категорий тоже принимаем, если есть спрос у наших оптовых клиентов.</p>
      </div>
      <ul class="partner-categories">
        <li>Бытовая химия, канистры</li>
        <li>Средства для стирки и посуды</li>
        <li>Уборка и дезинфекция</li>
        <li>Дом и быт</li>
        <li>Электроника, уценка</li>
        <li>Паллетные миксы и сток</li>
      </ul>
      <div class="partner-panel-grid partner-panel-grid--duo">
        <article class="partner-panel">
          <h3>Что даём поставщику</h3>
          <ul>
            <li>Вывод позиций в B2B-витрину с остатками и причиной уценки</li>
            <li>Работа с оптовыми покупателями: отели, прачечные, розница</li>
            <li>Сопровождение закупок: ассортимент и поставки</li>
            <li>Согласование графика отгрузок под склад</li>
          </ul>
        </article>
        <article class="partner-panel">
          <h3>Что нужно от вас</h3>
          <ul>
            <li>Реквизиты и ИНН, статус по брендам (производитель или дистрибьютор)</li>
            <li>Описание ассортимента и ориентир по объёму поставок</li>
            <li>Фото и характеристики для карточек, сертификаты при необходимости</li>
            <li>Готовность работать по договору и ЭДО</li>
          </ul>
        </article>
      </div>
    </div>
  </section>
  ${stepsBlock(dir)}
  <section class="section">
    <div class="shell shell--narrow">
      <div class="partner-stub-banner" role="status">
        Кабинет поставщика в разработке. Заявку можно подать уже сейчас: мы сохраним её локально в браузере (демо) до подключения CRM.
      </div>
      <div class="actions" style="margin-top:1rem">
        <a class="btn btn-primary" href="${registerHref}">Подать заявку</a>
        <a class="btn btn-ghost" href="${pageHref(dir, "voprosy")}">Вопросы поставщиков</a>
      </div>
    </div>
  </section>`;
}

function registerBody(dir) {
  return `<header class="page-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${pageHref(dir, "")}">Главная</a> <span aria-hidden="true">/</span> <span aria-current="page">Заявка поставщика</span></nav>
    <h1 class="display">Заявка поставщика</h1>
    <p class="lede">Расскажите о компании и ассортименте. После подключения CRM заявка уйдёт менеджеру закупок.</p>
  </div></header>
  <section class="section"><div class="shell shell--narrow">
    <div class="partner-stub-banner" id="stub-banner" role="status">Демо: заявка сохраняется только в этом браузере.</div>
    <div class="form-card" style="margin-top:1rem">
      <form class="register" id="partner-register-form" method="post" novalidate>
        <div class="form-alert" id="form-alert" role="alert" hidden></div>
        <div class="form-grid">
          <label class="field" data-field="company">Компания<input class="field-input" name="company" autocomplete="organization" maxlength="200" required></label>
          <label class="field" data-field="inn">ИНН<input class="field-input" name="inn" inputmode="numeric" maxlength="12" required></label>
          <label class="field" data-field="person">Контактное лицо<input class="field-input" name="person" autocomplete="name" maxlength="120" required></label>
          <label class="field" data-field="phone">Телефон<input class="field-input" name="phone" inputmode="tel" autocomplete="tel" maxlength="24" required></label>
          <label class="field" data-field="email">Почта<input class="field-input" name="email" type="email" autocomplete="email" maxlength="120" required></label>
          <label class="field" data-field="brands">Бренды и ваш статус<input class="field-input" name="brands" maxlength="240" placeholder="Например: дистрибьютор SYNERGETIC" required></label>
          <label class="field field-wide" data-field="categories">Категории и ассортимент<textarea class="field-input" name="categories" rows="3" maxlength="1200" required placeholder="Что готовы поставлять, SKU, объём в месяц"></textarea></label>
          <label class="field field-wide" data-field="comment">Комментарий<textarea class="field-input" name="comment" rows="2" maxlength="800"></textarea></label>
          <label class="field" data-field="password">Пароль для будущего кабинета<input class="field-input" name="password" type="password" autocomplete="new-password" maxlength="64" required></label>
          <label class="field" data-field="passwordConfirm">Повтор пароля<input class="field-input" name="passwordConfirm" type="password" autocomplete="new-password" maxlength="64" required></label>
        </div>
        <label class="checkline"><input type="checkbox" name="consent" required><span>Согласен с <a href="${pageHref(dir, "usloviya")}">условиями для поставщиков</a> и на обработку данных из анкеты.</span></label>
        <button class="btn btn-primary" type="submit">Отправить заявку</button>
        <p class="hint">Уже подавали заявку? <a href="${pageHref(dir, "login")}">Войти</a></p>
      </form>
    </div>
  </div></section>`;
}

function loginBody(dir) {
  return `<header class="page-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${pageHref(dir, "")}">Главная</a> <span aria-hidden="true">/</span> <span aria-current="page">Вход</span></nav>
    <h1 class="display">Вход в кабинет поставщика</h1>
    <p class="lede">Доступ открываем после подписания договора. Пока можно войти только с демо-аккаунтом из заявки в этом браузере.</p>
  </div></header>
  <section class="section"><div class="shell shell--narrow">
    <div class="partner-stub-banner" id="stub-banner" role="status">Демо: вход без сервера, данные в localStorage.</div>
    <div class="form-card" style="margin-top:1rem">
      <form class="login" id="partner-login-form" method="post" novalidate>
        <div class="form-alert" id="form-alert" role="alert" hidden></div>
        <label class="field" data-field="email">Почта<input class="field-input" name="email" type="email" autocomplete="username" required></label>
        <label class="field" data-field="password">Пароль<input class="field-input" name="password" type="password" autocomplete="current-password" required></label>
        <button class="btn btn-primary" type="submit">Войти</button>
        <p class="hint">Нет доступа? <a href="${pageHref(dir, "register")}">Подать заявку</a></p>
      </form>
    </div>
  </div></section>`;
}

function kabinetBody(dir) {
  return `<header class="page-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${pageHref(dir, "")}">Главная</a> <span aria-hidden="true">/</span> <span aria-current="page">Кабинет</span></nav>
    <h1 class="display">Кабинет поставщика</h1>
  </div></header>
  <section class="section"><div class="shell shell--narrow kabinet-stub">
    <p class="partner-stub-banner" role="status">Заглушка: номенклатура, поставки и отчёты появятся на следующем этапе.</p>
    <p id="kabinet-greeting" class="hint"></p>
    <div class="actions" style="justify-content:center;margin-top:1.25rem">
      <a class="btn btn-ghost" href="${pageHref(dir, "")}">На главную портала</a>
      <button class="btn btn-primary" type="button" id="partner-logout">Выйти</button>
    </div>
  </div></section>`;
}

function termsBody(dir) {
  return `<header class="page-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${pageHref(dir, "")}">Главная</a> <span aria-hidden="true">/</span> <span aria-current="page">Условия</span></nav>
    <h1 class="display">Условия для поставщиков</h1>
    <p class="lede">Краткая рамка до индивидуального договора. Полный пакет пришлём после одобрения заявки.</p>
  </div></header>
  <section class="section"><div class="shell shell--narrow quiet-card">
    <h2>Основное</h2>
    <ul class="editorial-list">
      <li><span>Поставки</span> по согласованному графику, документы через ЭДО.</li>
      <li><span>Качество</span> соответствие маркировке, сертификатам и фото на карточке.</li>
      <li><span>Сток</span> причина уценки и остаток указываются честно для оптового покупателя.</li>
      <li><span>Конфиденциальность</span> коммерческие условия не публикуются на витрине без согласования.</li>
    </ul>
    <p class="hint">Вопросы по тексту договора: через контакты на основном сайте магазина в разделе «Контакты».</p>
  </div></section>`;
}

function faqBody(dir) {
  return `<header class="page-hero"><div class="shell">
    <nav class="crumbs" aria-label="Хлебные крошки"><a href="${pageHref(dir, "")}">Главная</a> <span aria-hidden="true">/</span> <span aria-current="page">Вопросы</span></nav>
    <h1 class="display">Вопросы поставщиков</h1>
  </div></header>
  <section class="section section--faq"><div class="shell shell--narrow">
    <div class="faq-accordion">
      <details class="faq-accordion-item"><summary class="faq-accordion-summary"><span>Можно ли зарегистрироваться в кабинете без договора?</span></summary>
        <div class="faq-accordion-body"><p>Нет. Сначала заявка, затем договор. Форма на сайте пока сохраняет данные локально (демо), без отправки на сервер.</p></div>
      </details>
      <details class="faq-accordion-item"><summary class="faq-accordion-summary"><span>Чем портал отличается от магазина stoklot?</span></summary>
        <div class="faq-accordion-body"><p>Магазин для оптовых покупателей. Этот сайт только для поставщиков: заявка, условия и будущий рабочий кабинет.</p></div>
      </details>
      <details class="faq-accordion-item"><summary class="faq-accordion-summary"><span>Какие документы подготовить?</span></summary>
        <div class="faq-accordion-body"><p>Уставные документы, подтверждение прав на бренд, сертификаты на продукцию при необходимости, реквизиты для договора и ЭДО.</p></div>
      </details>
      <details class="faq-accordion-item"><summary class="faq-accordion-summary"><span>Принимаете ли паллетные остатки?</span></summary>
        <div class="faq-accordion-body"><p>Да, если состав лота понятен: перечень SKU, фото, состояние упаковки и объём. Опишите в заявке.</p></div>
      </details>
    </div>
    <div class="actions" style="margin-top:1.25rem">
      <a class="btn btn-primary" href="${pageHref(dir, "register")}">Подать заявку</a>
    </div>
  </div></section>`;
}

const pages = [
  { dir: "", file: "index.html", current: "home", path: "/", title: `Поставщикам | ${SITE_NAME}`, description: "Портал для поставщиков СТОКЛОТ: заявка на сотрудничество, условия и вход в кабинет поставщика.", body: homeBody("") },
  { dir: "register", current: "register", path: "/register/", title: `Заявка поставщика | ${SITE_NAME}`, description: "Анкета поставщика для сток-маркетплейса СТОКЛОТ.", body: registerBody("register"), module: "js/register.js", robots: "noindex, follow" },
  { dir: "login", current: "login", path: "/login/", title: `Вход | ${SITE_NAME}`, description: "Вход в кабинет поставщика СТОКЛОТ.", body: loginBody("login"), module: "js/login.js", robots: "noindex, follow" },
  { dir: "kabinet", current: "kabinet", path: "/kabinet/", title: `Кабинет поставщика | ${SITE_NAME}`, description: "Заглушка кабинета поставщика СТОКЛОТ.", body: kabinetBody("kabinet"), module: "js/kabinet.js", robots: "noindex, nofollow" },
  { dir: "usloviya", current: "terms", path: "/usloviya/", title: `Условия | ${SITE_NAME}`, description: "Условия сотрудничества для поставщиков СТОКЛОТ.", body: termsBody("usloviya") },
  { dir: "voprosy", current: "faq", path: "/voprosy/", title: `Вопросы | ${SITE_NAME}`, description: "Ответы для поставщиков СТОКЛОТ.", body: faqBody("voprosy") },
];

for (const page of pages) {
  const html = renderPage({
    dir: page.dir,
    title: page.title,
    description: page.description,
    current: page.current,
    canonicalPath: page.path,
    body: typeof page.body === "function" ? page.body(page.dir) : page.body,
    moduleScript: page.module || "js/site.js",
    robots: page.robots || "index, follow",
  });
  writePage(page.dir, "index.html", html);
}

console.log(`Generated ${pages.length} pages in ${root}`);