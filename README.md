# First Grade Sight Words Practice App

Kid-friendly, parent-guided sight word practice with simple spaced repetition.

## Features

- Pure static HTML/CSS/JS (no build step)
- ~120 first-grade words (Dolch/common early-reader words)
- Big one-word display for focused reading
- Parent buttons:
  - **Knew it ✅**
  - **Needs practice 🔁**
- Spaced repetition behavior:
  - Known words get longer delays
  - Missed words reappear quickly
- Tracks per-word stats in `localStorage`:
  - streak
  - ease score
  - last seen
  - next due
  - misses
- Session targets (20/30/45/60 words)
- Progress bar and live counters
- Review mode for most-missed words

## Run locally

Open `index.html` directly in your browser, or serve with:

```bash
python3 -m http.server 8080
# then open http://localhost:8080
```

## GitHub Pages deployment

### Option A (User/Org site root)
1. Create repo and push this folder contents to the default branch.
2. In GitHub repo: **Settings → Pages**.
3. Under **Build and deployment**, set:
   - Source: **Deploy from a branch**
   - Branch: **main** (root)
4. Save, then wait ~1-2 minutes.

### Option B (Project site)
Use same steps above; your URL is typically:
`https://<username>.github.io/<repo-name>/`

## Suggested test plan

1. Start a 20-word session and verify progress updates each click.
2. Mark several words as **Needs practice** and confirm they reappear soon.
3. Mark words as **Knew it** repeatedly and confirm fewer repeats.
4. Refresh browser and verify stats persist (`localStorage`).
5. Open **Review Tricky Words** and verify most-missed words appear.
6. Test on mobile width (<680px) to confirm responsive layout.

## Files

- `index.html` – app structure
- `styles.css` – responsive kid-friendly styling
- `app.js` – spaced repetition logic + persistence
