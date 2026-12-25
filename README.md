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

Services and prices, gallery categories (`series`), email, social links and the photo list are in `src/site.json`. Each service has its Chinese wording under `zh`; prices are shared by both languages. Social links look like `{"name": "Instagram", "url": "https://..."}`. The photographer introduction on the home page (English and Chinese) is in `src/photographer.json`; the rest of that page is in `src/pages/Home.jsx`. Colours and fonts are at the top of `src/styles.css`.

Add a photo (it is resized and its metadata removed):

```sh
npm run add-photo -- ~/shoot/IMG_1.jpg --id first-dance --series portraits \
  --title "First dance" --alt "A couple dancing under string lights"
```

Reusing an `--id` replaces that photo everywhere it appears.

## Booking

Visitors book on the Services page, review the cart at `/cart` and send a request at `/checkout`. Nothing is paid or reserved online: you confirm each request yourself. The rules are under `booking` in `src/site.json`:

- `openDays` (0 is Sunday), `opens` and `closes` (whole hours, Eastern Time)
- `noticeDays`, `daysAhead` and `gapHours` (travel time between two sessions in one cart)
- `closedDates`: days you are away or already booked, like `["2027-02-14"]`
- `formKey`: a Web3Forms access key (https://web3forms.com). With it, orders are emailed to you automatically. While it is empty, checkout opens the visitor's own email app with the order filled in.

Each price has `hours`, the length used for the schedule. Keep it the same as the length written in `covers`, in both languages. `id` identifies the price in saved carts, so don't change it.

## Contact form

The form writes an email in the visitor's own email app, addressed to `email` in `src/site.json`. Nothing is stored.

## Before launch

- Replace the placeholder photos (see `CREDITS.md`).
- Set the real email address and check that the sample wording is true for you.
# blackice100
