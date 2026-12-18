export const MIN_PASSWORD_LENGTH = 8;

const USERS_KEY = "partner_stoklot_users.v1";
const SESSION_KEY = "partner_stoklot_session.v1";
const APPLICATIONS_KEY = "partner_stoklot_applications.v1";

export function storage() {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

async function sha256(text) {
  const data = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function readJson(storageApi, key, fallback) {
  const raw = storageApi.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function getSession(storageApi) {
  return readJson(storageApi, SESSION_KEY, null);
}

export function clearSession(storageApi) {
  storageApi.removeItem(SESSION_KEY);
}

export async function registerApplication(storageApi, fields) {
  const errors = [];
  if (!fields.company.trim()) errors.push(["company", "Укажите компанию."]);
  if (!/^\d{10}$|^\d{12}$/.test(fields.inn.trim())) errors.push(["inn", "ИНН: 10 или 12 цифр."]);
  if (!fields.person.trim()) errors.push(["person", "Укажите контактное лицо."]);
  if (!fields.phone.trim()) errors.push(["phone", "Укажите телефон."]);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) errors.push(["email", "Некорректная почта."]);
  if (!fields.brands.trim()) errors.push(["brands", "Укажите бренды."]);
  if (!fields.categories.trim()) errors.push(["categories", "Опишите категории."]);
  if (fields.password.length < MIN_PASSWORD_LENGTH) {
    errors.push(["password", `Пароль короче ${MIN_PASSWORD_LENGTH} символов.`]);
  }
  if (fields.password !== fields.passwordConfirm) errors.push(["passwordConfirm", "Пароли не совпадают."]);
  if (!fields.consent) errors.push(["consent", "Нужно согласие с условиями."]);
  if (errors.length) return { ok: false, errors };

  const users = readJson(storageApi, USERS_KEY, []);
  const email = fields.email.trim().toLowerCase();
  if (users.some((u) => u.email === email)) {
    return { ok: false, errors: [["email", "Заявка с этой почтой уже есть в демо. Войдите или используйте другую почту."]] };
  }

  const passwordHash = await sha256(fields.password);
  const user = {
    email,
    company: fields.company.trim(),
    inn: fields.inn.trim(),
    person: fields.person.trim(),
    phone: fields.phone.trim(),
    brands: fields.brands.trim(),
    categories: fields.categories.trim(),
    comment: fields.comment.trim(),
    passwordHash,
    status: "pending",
    createdAt: new Date().toISOString(),
  };
  users.push(user);
  storageApi.setItem(USERS_KEY, JSON.stringify(users));

  const applications = readJson(storageApi, APPLICATIONS_KEY, []);
  applications.push({
    ...fields,
    email,
    password: undefined,
    passwordConfirm: undefined,
    consent: undefined,
    submittedAt: new Date().toISOString(),
  });
  storageApi.setItem(APPLICATIONS_KEY, JSON.stringify(applications));

  return { ok: true, email };
}

export async function login(storageApi, emailRaw, password) {
  const email = emailRaw.trim().toLowerCase();
  const users = readJson(storageApi, USERS_KEY, []);
  const user = users.find((u) => u.email === email);
  if (!user) {
    return { ok: false, errors: [["email", "Аккаунт не найден. Сначала подайте заявку."]] };
  }
  const passwordHash = await sha256(password);
  if (user.passwordHash !== passwordHash) {
    return { ok: false, errors: [["password", "Неверный пароль."]] };
  }
  if (user.status !== "approved" && user.status !== "pending") {
    return { ok: false, errors: [["email", "Доступ закрыт. Напишите менеджеру закупок."]] };
  }

  storageApi.setItem(
    SESSION_KEY,
    JSON.stringify({ email, company: user.company, status: user.status, at: new Date().toISOString() }),
  );
  return { ok: true, status: user.status };
}

export function requireSession(storageApi) {
  const session = getSession(storageApi);
  if (!session?.email) return null;
  return session;
}

export function findUser(storageApi, emailRaw) {
  const email = emailRaw.trim().toLowerCase();
  const users = readJson(storageApi, USERS_KEY, []);
  return users.find((u) => u.email === email) || null;
}