# WireFlow AI - Interactive Storyboard & UX Wireframe Generator

WireFlow AI is a premium, modern SaaS-like web application designed for product managers and developers. It converts product ideas or app concepts into structured, 5-step user journey storyboards. For each step, it dynamically renders visual wireframe mockups (headers, forms, dashboards, grids, details) using native HTML/CSS layouts, allowing live inline copy edits, visual drag-and-drop reordering, and professional landscape PDF presentation exports.

---

## 🌟 Key Features

- **Gemini API Integration:** Sends product prompts directly to the Gemini API (using your key stored locally in `localStorage`) and fetches structured layout representations using native JSON output config.
- **Dynamic Wireframe Rendering Engine:** Translates JSON structures into interactive wireframe segments (dashed outlines, placeholder grids, native forms, stats cards, and dashboard tables).
- **Interactive Editing & Sorting:** 
  - Double-click or click on elements in the mockup to edit their text inline.
  - Hover over segments and drag to reorder them visually, or use modular panel chevrons.
  - Append new wireframe blocks (features, checkout forms, hero states) dynamically.
- **Sleek Futuristic Steel-Blue Theme:** Premium obsidian and electric-blue aesthetic with neon accents and a technical layout grid.
- **Horizontal Journey Timeline Stepper:** A top filmstrip navigation showing step previews and step-by-step progress connectors.
- **High-Fidelity PDF Presentation Export:** Compiles mockups and journey descriptions into a printable landscape A4 PDF vector deck via [html2pdf.js].
- **Zero Framework Bloat:** Served with a lightweight, MIME-type safe standard library Python HTTP server.

---

## 📂 Project Architecture

```
AI-Storyboard-UX-Wireframe-Generator/
│
├── server.py        # Lightweight, caching-free Python HTTP server (overrides Windows MIME types)
├── index.html       # Primary semantic, SEO-friendly HTML5 dashboard layout
├── styles.css       # Custom Futuristic Steel-Blue stylesheet & print queries
├── app.js           # Core state coordinator, Gemini API client, & SVG/PDF renderer
├── README.md        # Technical project overview
└── USER_MANUAL.md   # Step-by-step operating guidelines for PMs & Developers
```

---

## 🚀 Getting Started

### Prerequisites
- Python 3.x installed on your machine.
- A modern web browser (Chrome, Edge, Firefox, Safari).
- A Google Gemini API Key (get one free at [Google AI Studio](https://aistudio.google.com/app/apikey)).

### Installation & Launch

1. **Clone the repository:**
   ```bash
   git clone git@github.com:Mehak-Zehra42/AI-Storyboard-UX-Wireframe-Generator.git
   cd AI-Storyboard-UX-Wireframe-Generator
   ```

2. **Start the local server:**
   ```bash
   python server.py
   ```

3. **Access the application:**
   Open your browser and navigate to:
   ```
   http://localhost:8000
   ```

---

## 🔒 Security & Privacy
Your Gemini API Key is stored strictly on the client-side inside your browser's local `localStorage`. It is sent directly to Google's API endpoints (`https://generativelanguage.googleapis.com`) and never passes through any middleman backend server.

---

## 📄 License
This project is licensed under the MIT License - see the LICENSE file for details.
