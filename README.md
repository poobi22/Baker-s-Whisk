# 🍒 Baker's Whisk

A sweet recipe finder for baked goods — built with vanilla JavaScript and the TheMealDB REST API.

**Theme:** Cherry chocolate cake meets baby pink ✨

## Features

- 🔍 Search recipes by keyword
- 🗂️ Filter by category — Desserts, Cakes, Cookies, Muffins
- 🎲 **Surprise Me** — fetches a random recipe instantly
- 📋 Recipe modal with full ingredients and instructions
- ⏳ Skeleton loading states
- ⌨️ Keyboard accessible (Tab, Enter, Escape)
- 📱 Fully responsive

## Tech

- Vanilla JavaScript (ES6+) — no frameworks
- Async/Await for all API calls
- CSS custom properties + animations
- [TheMealDB API](https://www.themealdb.com/api.php)

## Run Locally

```bash
git clone https://github.com/YOUR_USERNAME/bakers-whisk.git
cd bakers-whisk
open index.html
```

## What I Learned

- Consuming a real REST API and handling inconsistent response shapes
- Managing async state (loading, error, success) without a framework
- Parsing denormalized data (TheMealDB stores 20 ingredient fields per meal)
- Building accessible modals with keyboard navigation and ARIA attributes

---

made with love by **Puspanjali** 🍒
