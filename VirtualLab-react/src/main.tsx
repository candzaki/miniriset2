import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";

/* Tema dan bahasa dibaca sebelum render supaya <html> sudah benar sejak
   frame pertama — tidak ada kedip light→dark. */
const storedTheme = localStorage.getItem("vl-secang-theme");
document.documentElement.setAttribute(
  "data-theme",
  storedTheme === "dark" ? "dark" : "light",
);

const storedLang = localStorage.getItem("vl-secang-lang");
document.documentElement.setAttribute("lang", storedLang === "en" ? "en" : "id");

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
