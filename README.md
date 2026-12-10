# Prepper Central — Household Readiness App

A free, single-page web app that helps a household get ready for an emergency:

- **Household setup** — people, target days (start at 7, grow to 14), pets
- **Water calculator** — 1 gallon per person per day; enter gallons stored, see days of coverage
- **Food calculator** — 3 meals per person per day; enter meals stored, see days of coverage
- **Readiness Score /100** — nine sections (Water 20, Food 20, Power/light/radio 15,
  Shelter/warmth/clothes 10, First aid/medication buffer 15, Hygiene/sanitation 5,
  Tools/contacts/meeting point 5, Documents/cash 5, Go-bags 5), each a tick-box checklist
- **Supply checklist** — starter supplies with have-vs-target quantities, all editable
- **Rotation tracker** — items with expiry dates, sorted soonest first, items expiring
  within 30 days highlighted. Rule: eat what expires soonest first, replace it on the
  next normal shop.
- **Pro section** — Prepper Central Pro ($7/month) and the Prepper Bundle ($29/month
  recurring), both via Stripe checkout links.

## How it works

- Plain HTML, CSS and vanilla JavaScript. **No build step, no dependencies, no server.**
- Everything a user enters is saved in their own browser using `localStorage`
  (key `prepperCentral.v1`). Nothing is sent anywhere.
- Works offline once loaded. Large text (19px body) and big tap targets for low-vision users.
- Faceless design: CSS and one inline SVG only, no photos.

## Files

| File | What it is |
|---|---|
| `index.html` | The page — all sections and content |
| `style.css` | Field-manual styling (dark green / khaki / paper) |
| `app.js` | Calculators, score, checklist, rotation tracker, localStorage saving |
| `README.md` | This file |

## Run it locally

Just open `index.html` in a browser, or serve the folder:

```bash
cd prepper-central-app
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Deploy on GitHub Pages

1. Create a GitHub repository (for example `prepper-central`) and push this folder's
   contents to it so `index.html` is at the repository root:

   ```bash
   cd prepper-central-app
   git init
   git add .
   git commit -m "Prepper Central app"
   git branch -M main
   git remote add origin https://github.com/<your-username>/prepper-central.git
   git push -u origin main
   ```

2. In the repository on GitHub, go to **Settings → Pages**.
3. Under "Build and deployment", set **Source: Deploy from a branch**,
   **Branch: `main`**, folder **`/ (root)`**, and click **Save**.
4. Wait a minute or two. GitHub shows your live address at the top of the Pages
   settings, in the form:

   ```
   https://<your-username>.github.io/prepper-central/
   ```

5. Share that address. Every later `git push` to `main` updates the live site
   automatically within a couple of minutes.

No build settings are needed — GitHub Pages serves `index.html`, `style.css` and
`app.js` as-is.

## Pricing shown in the app (do not change without updating checkout)

- Free Starter: everything on the page, no account.
- Pro: **$7/month** — https://buy.stripe.com/dRm3cu6Zm2G5e2a8539EI01
- Prepper Bundle: **$29/month recurring** — https://buy.stripe.com/cNicN4cjG80paPY0CB9EI02
