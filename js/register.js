import { registerApplication, storage } from "./partner-auth.js";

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

const form = document.getElementById("partner-register-form");
if (form) {
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const storageApi = storage();
    if (!storageApi) {
      showAlert(["localStorage недоступен в этом браузере."]);
      return;
    }
    const data = new FormData(form);
    const fields = {
      company: String(data.get("company") || ""),
      inn: String(data.get("inn") || ""),
      person: String(data.get("person") || ""),
      phone: String(data.get("phone") || ""),
      email: String(data.get("email") || ""),
      brands: String(data.get("brands") || ""),
      categories: String(data.get("categories") || ""),
      comment: String(data.get("comment") || ""),
      password: String(data.get("password") || ""),
      passwordConfirm: String(data.get("passwordConfirm") || ""),
      consent: data.get("consent") === "on",
    };
    const result = await registerApplication(storageApi, fields);
    if (!result.ok) {
      setInvalid(new Set(result.errors.map(([name]) => name)));
      showAlert(result.errors.map(([, msg]) => msg));
      return;
    }
    setInvalid(new Set());
    showAlert(["Заявка сохранена (демо). Войдите теми же почтой и паролем. Кабинет пока заглушка, доступ после договора в проде."]);
    form.querySelector('button[type="submit"]')?.setAttribute("disabled", "true");
  });
}