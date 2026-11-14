import { createRoot } from "react-dom/client";
import { createElement } from "react";
import { App } from "./App.jsx";

createRoot(document.getElementById("root")).render(createElement(App));

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => navigator.serviceWorker.register("./sw.js").catch(() => {}));
}
