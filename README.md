# Blackice100 Photography

A photographer's website built with React and Vite. It is fully static: no server or database.

## Setup

Needs a current Node.js LTS (https://nodejs.org).

```sh
npm install
npm run dev      # work on it at http://localhost:5173
npm run build    # write the finished site to dist/
```

Every push to `main` publishes the site to https://blackice100.com through GitHub Pages (`.github/workflows/deploy.yml`).

To look at the built site without Node.js: `python3 -m http.server 8000 -d dist`, then open http://localhost:8000.

## Change the content

Sessions, process, About text, email, social links and the photo list are in `src/site.json`. Social links look like `{"name": "Instagram", "url": "https://..."}`. The photographer introduction on the About page (English and Chinese) is in `src/photographer.json`. Home page wording is in `src/pages/Home.jsx`. Colours and fonts are at the top of `src/styles.css`.

Add a photo (it is resized and its metadata removed):

```sh
npm run add-photo -- ~/shoot/IMG_1.jpg --id first-dance --series weddings \
  --title "First dance" --alt "A couple dancing under string lights"
```

Reusing an `--id` replaces that photo everywhere it appears. For the About portrait, replace the two `behind-the-camera` files in `public/photos` and update `portrait` in `src/site.json`.

## Contact form

The form writes an email in the visitor's own email app, addressed to `email` in `src/site.json`. Nothing is stored.

## Before launch

- Replace the placeholder photos (see `CREDITS.md`).
- Set the real email address and check that the sample wording is true for you.
# blackice100
