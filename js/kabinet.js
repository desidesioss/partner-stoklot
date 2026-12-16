import { clearSession, requireSession, storage } from "./partner-auth.js";

const storageApi = storage();
if (!storageApi) {
  window.location.href = "../login/index.html";
} else {
  const session = requireSession(storageApi);
  if (!session) {
    window.location.href = "../login/index.html";
  } else {
    const greeting = document.getElementById("kabinet-greeting");
    if (greeting) {
      const statusText = session.status === "pending" ? "Заявка на рассмотрении (демо)." : "Статус: " + session.status;
      greeting.textContent = `${session.company || session.email}. ${statusText}`;
    }
    document.getElementById("partner-logout")?.addEventListener("click", () => {
      clearSession(storageApi);
      window.location.href = "../login/index.html";
    });
  }
}