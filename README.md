# 🎬 NVideos Stream - OTT Course & Media Streaming Platform

A state-of-the-art, modern OTT video streaming application built with **React**, **Vite**, **Vanilla CSS Design Systems**, and **YouTube RSS Auto-Fetcher Engine**.

![NVideos Stream](https://img.shields.io/badge/NVideos-Stream-e50914?style=for-the-badge&logo=youtube&logoColor=white)
![React](https://img.shields.io/badge/React-18.3-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-5.4-646CFF?style=for-the-badge&logo=vite&logoColor=white)

---

## 🌟 Key Features

- **🔴 Live YouTube Recruitment & Job Alerts**: Automatically fetches newly published hiring videos from top tech channels (*Google Careers, Meta Engineering, Microsoft, Apna College, Harkirat*) via public RSS feeds every 5 minutes.
- **📅 Published Date Selector**: Filter recruitment alerts published **This Week**, **This Month**, or **All Time**.
- **🔍 Notion Spotlight Search Command Palette**: `Ctrl+K` Spotlight modal with live result filtering and body scroll locking.
- **📍 Unclipped Viewport Fixed Popovers**: `position: fixed` dropdown menus (`Instructors ▾`, `Published ▾`) with real-time scroll tracking and auto-dismissal.
- **🎥 Embedded Video & Playlist OTT Player**: Custom control toolbar, playback speed controls (0.75x - 2.0x), theater mode, and full-screen streaming.
- **🔒 Secure Admin Control Panel**: Authenticated modal dashboard (`admin` / `StreamFlix2026!`) for adding streams, managing featured content, or deleting videos.
- **🌓 Dynamic Light & Dark Mode**: Persistent theme switching using HSL CSS design variables.

---

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Run Local Development Server
```bash
npm run dev
```
Open [http://127.0.0.1:5173/](http://127.0.0.1:5173/) in your browser.

### 3. Build for Production
```bash
npm run build
```

---

## 📁 Project Structure

```
streamflix/
├── index.html
├── package.json
├── vite.config.js
└── src/
    ├── App.jsx
    ├── index.css
    ├── main.jsx
    ├── components/
    │   ├── Navbar.jsx
    │   ├── HeroBanner.jsx
    │   ├── MediaRow.jsx
    │   ├── NotionSearchModal.jsx
    │   ├── VideoModalPlayer.jsx
    │   ├── AddContentModal.jsx
    │   ├── AdminLoginModal.jsx
    │   └── AdminPanelModal.jsx
    ├── data/
    │   └── initialData.js
    └── utils/
        ├── security.js
        └── youtubeHelper.js
```

---

## 📄 License

MIT License © 2026 NVideos Stream
