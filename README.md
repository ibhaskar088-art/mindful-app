# Mindful | Digital Wellbeing App

A premium, modern application designed to help users reclaim their focus and prevent online addiction.
This project is built with Next.js, React, and a custom CSS design system for a unique, high-end "Zen" aesthetic.

## 🚀 Key Features

### 🧘 Urge Surfing & Breathing
- **Panic Button**: Immediate access to guided breathing exercises (4-7-8 technique) to combat scrolling urges.
- **Visual Feedback**: Calming animations synced with breath cycles.

### 🎯 Deep Focus Mode
- **Distraction Blocker**: A dedicated timer that helps you stay on task.
- **Generative Soundscapes**: Real-time audio synthesis using the Web Audio API.
    - **Binaural Beats**: Dual sine waves (200Hz/204Hz) generating Theta waves for deep focus.
    - **Rain**: Pink noise approximation with dynamic filtering.
    - **White Noise**: Smooth, non-looping static.

### 📊 Progress Tracking
- **Daily Goals**: Set and track your daily focus minutes.
- **Visual Analytics**: Beautiful SVG ring charts showing real-time progress.
- **Gamification**: Earn "Zen Points" for completing sessions and resisting urges.
- **Streaks & Persistence**: All data is saved locally, ensuring you never lose your progress.

### 💎 Monetization (Simulated)
- **Pro Tier**: A "Freemium" model where advanced stats and unlimited app blocking require an upgrade.
- **Paywall UI**: High-converting modal designs for premium features.

### 📱 PWA Support
- **Installable**: Full Progressive Web App support with manifest and icons.
- **Offline Ready**: Core features work without an internet connection.
- **Mobile First**: Optimized touch targets and "safe area" layout for modern devices.

## 🛠️ Tech Stack

- **Framework**: Next.js 15 (App Router)
- **Styling**: Vanilla CSS with CSS Variables (Glassmorphism, Animations)
- **Audio**: Web Audio API (No heavy assets, pure synthesis)
- **State**: React Hooks + LocalStorage Persistence

## 📦 Installation & Setup

1.  **Install dependencies**:
    ```bash
    npm install
    ```

2.  **Run the development server**:
    ```bash
    npm run dev
    ```

3.  **Open the app**:
    Navigate to [http://localhost:3000](http://localhost:3000) in your browser.

## 📜 License

MIT
