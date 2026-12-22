# RepoDock

## Sommaire

- [Stack du projet](#stack-du-projet)
- [Prérequis](#prérequis)
- [Installation et lancement du projet](#installation-et-lancement-du-projet)

## Stack du projet

| Élément | Technologies / versions |
| --- | --- |
| Application de bureau | Tauri v2 (`tauri` 2.13.0) |
| Backend | Rust 2024, `serde`, `serde_json` |
| Plugins Tauri | opener, updater (`tauri-plugin-updater` 2.14.1), process (`tauri-plugin-process` 2.4.0) |
| Frontend | Vue 3.5.46, TypeScript 6.0.3, Vite 8.4.0, Vue Router 5.6.0 |
| CSS | Bootstrap 5.3.9 via npm; Bootstrap 6 alpha.2 est également chargé depuis un CDN |
| Gestionnaire de paquets | npm (`package-lock.json`) |
| Intégration Docker | CLI `docker`; gestion du service avec `systemctl` et `pkexec` sous Linux |

## Prérequis

| Prérequis | Version / paquets | Détail |
| --- | --- | --- |
| Système | Linux Debian ou Ubuntu | Les commandes de ce guide ciblent les distributions basées sur Debian. |
| Node.js et npm | Node.js 22.12 ou plus récent | npm est utilisé pour installer les dépendances frontend. |
| Rust et Cargo | Stable, Rust 1.94 ou plus récent | Version minimale requise par les plugins updater et process. |
| Dépendances système | `libwebkit2gtk-4.1-dev`, `build-essential`, `curl`, `wget`, `file`, `libxdo-dev`, `libssl-dev`, `libayatana-appindicator3-dev`, `librsvg2-dev` | Nécessaires au développement et à la compilation Tauri sous Linux. |
| Docker | Docker CLI et daemon accessible | Nécessaire aux fonctions Docker de l’application. La gestion du service utilise `systemctl` et `pkexec`.

Installer les dépendances système :

```bash
sudo apt update
sudo apt install -y \
  libwebkit2gtk-4.1-dev \
  build-essential \
  curl \
  wget \
  file \
  libxdo-dev \
  libssl-dev \
  libayatana-appindicator3-dev \
  librsvg2-dev
```

## Installation et lancement du projet

### Installation locale depuis le dépôt

Cloner le dépôt, installer les dépendances, puis lancer l’application en mode développement :

```bash
git clone https://github.com/njacquet87/RepoDock.git
cd RepoDock
npm ci
npm run tauri dev
```

Pour compiler les bundles Linux, dont l’AppImage :

```bash
npm run tauri build
```

Avec la configuration actuelle (`0.1.0`, Linux x86_64), le fichier AppImage est généré ici :

```text
src-tauri/target/release/bundle/appimage/repodock_0.1.0_amd64.AppImage
```

Le nom du fichier varie selon la version et l’architecture. Pour lister les AppImages produites :

```bash
find src-tauri/target/release/bundle/appimage -maxdepth 1 -name '*.AppImage'
```

Pour lancer cette AppImage locale :

```bash
chmod +x ./src-tauri/target/release/bundle/appimage/repodock_0.1.0_amd64.AppImage
./src-tauri/target/release/bundle/appimage/repodock_0.1.0_amd64.AppImage
```

### Installation de l’AppImage depuis GitHub Releases

Ouvrir la [dernière GitHub Release](https://github.com/njacquet87/RepoDock/releases/latest), télécharger le fichier se terminant par `.AppImage`, puis, depuis le dossier de téléchargement, exécuter :

```bash
chmod +x ./nom-du-fichier.AppImage
./nom-du-fichier.AppImage
```
