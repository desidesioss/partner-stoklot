import { ensureDemoCatalog, ensureDemoShipments } from "./partner-cabinet-demo.js";
import { initCabinetTabs } from "./partner-cabinet-page.js";
import { STORE_ORIGIN } from "../data/site.js";
import { clearSession, findUser, requireSession, storage } from "./partner-auth.js";

const REVIEW_SLA_DAYS = 5;
const DRAFT_KEY = (email) => `partner_stoklot_procurement_draft.v1.${email}`;

function statusMeta(status) {
  if (status === "approved") {
    return { label: "Активен (демо)", tone: "approved" };
  }
  if (status === "rejected") {
    return { label: "Отклонён", tone: "rejected" };
  }
  return { label: "Заявка на рассмотрении", tone: "pending" };
}

function displayName(user, session) {
  const company = user?.company?.trim();
  if (company) return company;
  const person = user?.person?.trim();
  if (person) return person;
  return session.email;
}

function profileRow(dt, dd) {
  const wrap = document.createElement("div");
  const term = document.createElement("dt");
  term.textContent = dt;
  const desc = document.createElement("dd");
  desc.textContent = dd || "—";
  wrap.append(term, desc);
  return wrap;
}

function renderProfile(user) {
  const dl = document.getElementById("partner-profile");
  if (!dl || !user) return;
  dl.replaceChildren();
  const rows = [
    ["Компания", user.company],
    ["ИНН", user.inn],
    ["Контакт", user.person],
    ["Телефон", user.phone],
    ["Почта", user.email],
    ["Бренды", user.brands],
    ["Ассортимент", user.categories],
    ["Комментарий", user.comment || "—"],
  ];
  rows.forEach(([dt, dd]) => dl.append(profileRow(dt, dd)));
}

function fillTableBody(tbody, rows, renderRow) {
  if (!tbody) return;
  tbody.replaceChildren();
  rows.forEach((row) => {
    const tr = document.createElement("tr");
    renderRow(tr, row);
    tbody.append(tr);
  });
}

function renderCatalog(rows) {
  fillTableBody(document.getElementById("catalog-tbody"), rows, (tr, row) => {
    [row.sku, row.name, row.category, String(row.stock), row.discount, row.status].forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    });
  });
  const skuEl = document.getElementById("welcome-sku");
  if (skuEl) skuEl.textContent = String(rows.length);
}

function renderShipments(rows) {
  fillTableBody(document.getElementById("shipments-tbody"), rows, (tr, row) => {
    [row.id, row.date, row.warehouse, String(row.items), row.status].forEach((text) => {
      const td = document.createElement("td");
      td.textContent = text;
      tr.append(td);
    });
  });
  const shipEl = document.getElementById("welcome-shipments");
  if (shipEl) shipEl.textContent = String(rows.length);
}

function renderWelcome(session, user) {
  const company = document.getElementById("cabinet-welcome-company");
  const statusLine = document.getElementById("cabinet-status-line");
  const lede = document.getElementById("overview-lede");
  if (company) company.textContent = displayName(user, session);
  const status = user?.status || session.status || "pending";
  const meta = statusMeta(status);
  if (statusLine) {
    statusLine.hidden = false;
    statusLine.textContent = meta.label;
    statusLine.dataset.tone = meta.tone;
  }
  if (lede) {
    lede.textContent =
      status === "pending"
        ? `Менеджер закупок ответит на ${user?.email || session.email} в течение ${REVIEW_SLA_DAYS} рабочих дней.`
        : "Разделы ниже показывают демо-данные для презентации кабинета.";
  }
}

function loadProcurementDraft(storageApi, email) {
  const raw = storageApi.getItem(DRAFT_KEY(email));
  if (!raw) return;
  try {
    const draft = JSON.parse(raw);
    const form = document.getElementById("procurement-form");
    if (!form) return;
    form.elements.subject.value = draft.subject || "";
    form.elements.body.value = draft.body || "";
    const hint = document.getElementById("procurement-draft-hint");
    if (hint) {
      hint.hidden = false;
      hint.textContent = "Черновик сохранён в этом браузере.";
    }
  } catch {
    /* ignore */
  }
}

function bindProcurementForm(storageApi, email) {
  const form = document.getElementById("procurement-form");
  if (!form) return;
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const draft = {
      subject: String(data.get("subject") || "").trim(),
      body: String(data.get("body") || "").trim(),
    };
    storageApi.setItem(DRAFT_KEY(email), JSON.stringify(draft));
    const hint = document.getElementById("procurement-draft-hint");
    if (hint) {
      hint.hidden = false;
      hint.textContent = "Черновик сохранён. На сервер письмо не отправляется.";
    }
  });
}

const storageApi = storage();
if (!storageApi) {
  window.location.href = "../login/index.html";
} else {
  const session = requireSession(storageApi);
  if (!session) {
    window.location.href = "../login/index.html";
  } else {
    const user = findUser(storageApi, session.email);
    const catalog = ensureDemoCatalog(storageApi, session.email);
    const shipments = ensureDemoShipments(storageApi, session.email);
    renderWelcome(session, user);
    renderProfile(user);
    renderCatalog(catalog);
    renderShipments(shipments);
    loadProcurementDraft(storageApi, session.email);
    bindProcurementForm(storageApi, session.email);

    initCabinetTabs({
      onLogout: () => {
        clearSession(storageApi);
        window.location.href = "../login/index.html";
      },
    });

    const actions = document.querySelector(".site-header--partner .header-actions");
    if (actions) {
      const storeUrl = STORE_ORIGIN.replace(/\/$/, "") + "/";
      actions.innerHTML = `<a class="header-store-link" href="${storeUrl}">Магазин для опта</a>
        <a class="btn btn-primary" href="./">Кабинет</a>`;
    }
  }
}