# ✦ Voyara — Travel Budget & Trip Planner

> **Plan smarter. Travel better.**

Voyara is a premium, fully client-side travel budget and trip planning web application. Built with pure HTML, CSS, and JavaScript — no backend, no frameworks, no accounts required. Everything is stored locally on your device.

---

## 🌍 Features

### 🗺 Trip Dashboard
- Set your destination, total budget, and travel dates
- Real-time calculation of total spent, remaining budget, and percentage used
- Animated progress bar that warns when you approach your limit

### 💸 Expense Tracking
- Add expenses across 5 categories: **Hotel, Food, Transportation, Shopping, Miscellaneous**
- Per-category breakdown with animated bar charts
- Full expense log with delete support
- Live donut chart powered by Chart.js

### 💱 Currency Converter
- Convert between USD, EUR, GBP, JPY, AUD, CAD, CHF, and MXN
- One-click swap of currencies
- Reference rate grid for quick lookups

### 📝 Trip Notes
- Personal travel journal — jot down ideas, itineraries, packing lists
- Notes saved with timestamps
- Clean card-based layout with overflow handling

### 💾 Offline & Private
- All data persisted in `localStorage` — nothing leaves your device
- Works completely offline after first load
- No accounts, no tracking, no ads

### ✨ Design
- Luxury dark UI with Electric Blue (#3B82F6) accent
- Glassmorphism cards with soft shadows
- Animated floating background orbs
- Smooth scroll-triggered reveal animations
- Fully responsive — mobile, tablet, and desktop
- Sticky navbar with blur effect
- Micro-interaction buttons and hover states

---

## 🗂 Folder Structure

```
voyara/
├── index.html    ← Main application (single-page)
├── style.css     ← All styles, variables, and animations
├── script.js     ← All JavaScript logic
└── README.md     ← This file
```

---

## 🚀 Running Locally

No build step required. Just open the file:

**Option A — Double-click**
```
Open index.html directly in any modern browser.
```

**Option B — Local server (recommended)**
```bash
# Using Python 3
cd voyara
python3 -m http.server 8080

# Using Node.js (npx)
npx serve .
```

Then visit: `http://localhost:8080`

---

## 🌐 Deploying to GitHub Pages

### Step 1 — Create a GitHub repository

1. Go to [github.com](https://github.com) and log in
2. Click **"New repository"**
3. Name it `voyara` (or anything you like)
4. Set it to **Public**
5. Click **"Create repository"**

### Step 2 — Push your files

```bash
cd voyara
git init
git add .
git commit -m "Launch Voyara — Travel Budget Planner"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/voyara.git
git push -u origin main
```

### Step 3 — Enable GitHub Pages

1. In your repository, go to **Settings → Pages**
2. Under **Source**, select `main` branch and `/ (root)` folder
3. Click **Save**
4. Wait ~60 seconds, then visit:

```
https://YOUR_USERNAME.github.io/voyara
```

That's it! Voyara is now live. 🎉

---

## 🛠 Tech Stack

| Layer      | Technology                        |
|------------|-----------------------------------|
| Structure  | Semantic HTML5                    |
| Styles     | Pure CSS3 (Variables, Animations) |
| Logic      | Vanilla JavaScript (ES2020+)      |
| Charts     | Chart.js 4 (CDN)                  |
| Fonts      | Google Fonts (Bebas Neue, DM Sans)|
| Storage    | Web localStorage API              |
| Hosting    | GitHub Pages (static)             |

---

## 📱 Browser Support

| Browser      | Support |
|--------------|---------|
| Chrome 90+   | ✅ Full |
| Firefox 88+  | ✅ Full |
| Safari 14+   | ✅ Full |
| Edge 90+     | ✅ Full |
| Mobile (iOS/Android) | ✅ Full |

---

## 📄 License

MIT — use, modify, and share freely.

---

*Built with 💙 for travelers everywhere.*
