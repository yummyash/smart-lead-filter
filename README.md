# Smart Lead Filter — Caprae Capital Pre-Screening Submission

**One-line:** Simple lead scraping + heuristic AI-style scoring to prioritize high-potential leads.

## Why this project
This tool automates the earliest stage of lead triaging: scraping company pages and assigning a **Lead Quality Score** using heuristics that detect product signals, contact info, and industry keywords. It reduces SDR time spent on low-quality targets and surfaces high-probability prospects.

## Features
- Scrape a website home page and extract: title, description, visible text, contact emails, social links.
- Heuristic Lead Scoring (0–100) with tags: `High Potential`, `Medium Potential`, `Low Potential`.
- Save leads to MongoDB with deduplication (by URL).
- Simple single-page frontend to submit a URL and view ranked leads.

## Tech stack
- Backend: Node.js, Express, Cheerio, Axios, Mongoose (MongoDB)
- Frontend: Plain HTML + small JS (fetch API)
- Local dev: run backend on port 4000, frontend is a static file.

## Run locally (dev)
1. Clone repo
2. Install backend deps:
```bash
cd backend
npm install
cp .env.example .env
# edit .env if needed
npm run dev
