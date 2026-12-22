import { createApp } from "vue";
import App from "./App.vue";
import { router } from "./router";
import "bootstrap/dist/css/bootstrap.min.css";
import "./assets/main.css";
import { check } from "@tauri-apps/plugin-updater";
import { relaunch } from "@tauri-apps/plugin-process";

createApp(App).use(router).mount("#app");

async function checkAndInstallUpdate() {
  const update = await check();

  if (update) {
    await update.downloadAndInstall();
    await relaunch();
  }
}

void checkAndInstallUpdate().catch((error: unknown) => {
  console.error("Échec de la vérification ou de l’installation de la mise à jour", error);
});