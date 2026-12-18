import { login, storage } from "./partner-auth.js";

function showAlert(messages) {
  const box = document.getElementById("form-alert");
  if (!box) return;
  if (!messages.length) {
    box.hidden = true;
    box.replaceChildren();
    return;
  }
  box.hidden = false;
  box.replaceChildren();
  messages.forEach((text) => {
    const p = document.createElement("p");
    p.textContent = text;
    box.append(p);
  });
}

function setInvalid(names) {
  document.querySelectorAll("[data-field]").forEach((node) => {
    if (!(node instanceof HTMLElement) || !node.dataset.field) return;
    if (names.has(node.dataset.field)) node.setAttribute("data-invalid", "true");
    else node.removeAttribute("data-invalid");
  });
}

if (new URLSearchParams(window.location.search).get("registered") === "1") {
  showAlert(["Заявка сохранена в демо. Войдите той же почтой и паролем (не короче 8 символов)."]);
}

const form = document.getElementById("partner-login-form");
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const storageApi = storage();
    if (!storageApi) {
      showAlert(["localStorage недоступен в этом браузере."]);
      return;
    }
    const data = new FormData(form);
    const email = String(data.get("email") || "");
    const password = String(data.get("password") || "");
    const result = await login(storageApi, email, password);
    if (!result.ok) {
      setInvalid(new Set(result.errors.map(([name]) => name)));
      showAlert(result.errors.map(([, msg]) => msg));
      return;
    }
    window.location.href = "../kabinet/index.html";
  });
}