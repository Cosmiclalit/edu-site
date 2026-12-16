# Chemistry by Nand Kishore Shivhare

An interactive Chemistry learning portal for students of **Class 9, Class 10, Class 11, and Class 12**, built with **React.js** (frontend) and **Node.js + Express** (backend).

## Features
1. **Landing Page**: Welcomes students to *Chemistry by Nand Kishore Shivhare* with an interactive animated Bohr atom widget, Chemistry facts, and a **View Content** button.
2. **Four Class Sections**: Periodic-table styled cards for **Class 9**, **Class 10**, **Class 11**, and **Class 12** with chapter counts and completion progress.
3. **Chapter Explorer**: Full NCERT Chemistry chapters for every class with search and branch filters (`Physical`, `Inorganic`, `Organic`, `General`).
4. **Three Study Modules per Chapter**:
   - **01 · Video Lecture**: Redirects directly to the chapter's YouTube video lecture.
   - **02 · Chapter Notes (PDF)**: Opens real PDF notes served by the Node.js backend (`/api/notes/<filename>.pdf`), with in-app preview and download support.
   - **03 · Formulas & Interactive Quiz**: Key equations/reactions and a 3-question self-check quiz with instant explanations.
5. **Interactive Chemistry Tools**:
   - **Periodic Lab** modal for quick element lookup (atomic number, electronic configuration, valency, syllabus uses).
   - **Teacher Edit** modal to update any chapter's YouTube link or PDF filename directly against the Node.js backend (`PUT /api/chapters/:chapterId`).

## Project Structure
- `backend/` — Node.js + Express REST API (`server.js`), curriculum dataset (`data/curriculum.json`), and chapter PDFs (`notes/`).
- `frontend/` — React.js + Vite application (`src/`).

## Live Deployment
- **Frontend (Vercel):** https://edu-site-kappa-navy.vercel.app
- **Backend API (Render):** https://edu-site-i4ed.onrender.com

## Prerequisites
- **Node.js (v18+)** and **npm** (if not yet installed on macOS, download the macOS installer from [nodejs.org](https://nodejs.org/) or install via Homebrew: `brew install node`).

## How to Run Locally

### 1. Start the Node.js Backend (Port 5001)
```bash
cd backend
npm install
npm start
```
The API will be available at `http://localhost:5001` (health check: `http://localhost:5001/api/health`).

### 2. Start the React.js Frontend (Port 5173)
Open a second terminal:
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173` in your browser. Vite automatically proxies `/api/*` requests to `http://localhost:5001`.

## Replacing Sample PDFs & YouTube Links
- **YouTube Links**: Either click **Teacher Edit** in the top navbar of the website, or edit `youtubeUrl` values in `backend/data/curriculum.json`.
- **PDF Notes**: Drop your own `.pdf` files into `backend/notes/` and update the matching `pdfFile` / `pdfUrl` (`/api/notes/your-file.pdf`) in `backend/data/curriculum.json` or via **Teacher Edit**.
