# 🎮 Krish Singh — 3D Gaming Portfolio

A playful, game-like 3D portfolio built with WebGPU/WebGL, inspired by an interactive world you can drive through. Explore rooms that showcase projects, labs, career notes, and more — all inside a real-time 3D experience.

![Preview](./static/social/share-image.png)

> Live inspiration: the original [folio-2025](https://github.com/brunosimon/folio-2025) by Bruno Simon. This repo is a personalized version for **Krish Singh**.

## ✨ Highlights

- 🚗 Drive around a 3D world with physics-based controls
- 🧩 Interactive zones: Projects, Lab, Career, Social, and hidden areas
- 🎧 Audio, weather/day-night cycles, and visual effects
- ⚡ Built with modern web tech (Vite + Three.js + WebGPU support)
- 📱 Responsive experience with multiple input modes (keyboard, gamepad, touch)

## 👤 About

**Krish Singh** — Creative front-end developer from India.  
Portfolio: [krishdev.ai.studio](https://krishdev.ai.studio)  
GitHub: [CROGNIZANT](https://github.com/CROGNIZANT)

## 🛠️ Tech Stack

- **Rendering:** Three.js (WebGPU/WebGL)
- **Build tooling:** Vite
- **Physics:** Rapier
- **Language:** JavaScript (ES modules)
- **Styles:** Stylus

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm

### Installation

```bash
npm install --force
```

### Development

```bash
npm run dev
```

Then open the local URL shown in your terminal.

### Production Build

```bash
npm run build
```

### Preview Build

```bash
npm run preview
```

## 📁 Key Scripts

- `npm run dev` — start local dev server
- `npm run build` — build for production
- `npm run preview` — preview production build
- `npm run compress` — compress static assets

## 🗺️ Project Structure (high-level)

```text
sources/        # App source (game, world, UI, data)
static/         # 3D models, textures, audio, icons
scripts/        # Asset processing and helper scripts
```

## 🎯 Controls & Navigation

Once loaded, use on-screen hints / mapped controls to move around the world and enter interactive areas.  
If performance is lower on your device, try closing other heavy tabs/apps.

## 🤝 Credits

- Original concept and implementation by **Bruno Simon**: [brunosimon/folio-2025](https://github.com/brunosimon/folio-2025)
- Personalized and maintained by **Krish Singh**

## 📄 License

This project follows the license terms of the upstream repository unless stated otherwise.

---

Made with curiosity, creativity, and a lot of ☕ by Krish Singh.
