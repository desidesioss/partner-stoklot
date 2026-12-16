function isPartnerHomePath() {
  const segments = window.location.pathname
    .replace(/\\/g, "/")
    .split("/")
    .filter((part) => part && part !== "index.html");
  return segments.length === 0;
}

const homeLogo = document.querySelector(".site-header--partner .logo-img");
if (homeLogo) {
  homeLogo.addEventListener("click", (event) => {
    if (!isPartnerHomePath()) return;
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}