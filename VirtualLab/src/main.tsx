import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

/* Tema dan bahasa dibaca sebelum render supaya <html> sudah benar sejak
   frame pertama — tidak ada kedip light→dark. */
const storedTheme = localStorage.getItem("vl-secang-theme");
const initTheme = storedTheme === "dark" ? "dark" : "light";
document.documentElement.setAttribute("data-theme", initTheme);
document.documentElement.classList.toggle("dark", initTheme === "dark");

const storedLang = localStorage.getItem("vl-secang-lang");
document.documentElement.setAttribute("lang", storedLang === "en" ? "en" : "id");

/* Mode Embed (?embed=1 atau ?embed=true) untuk iframe Google Sites / LMS / Notion */
const params = new URLSearchParams(window.location.search);
if (params.get("embed") === "1" || params.get("embed") === "true") {
  document.documentElement.setAttribute("data-embed", "true");
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
