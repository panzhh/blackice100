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

Services and prices, email, social links and the photo list are in `src/site.json`. Each service has its Chinese wording under `zh`; prices are shared by both languages. Social links look like `{"name": "Instagram", "url": "https://..."}`. The home page text (English and Chinese) is in `src/photographer.json`. Colours and fonts are at the top of `src/styles.css`.

Add a photo to the gallery (it is resized and its metadata removed):

```sh
npm run add-photo -- ~/shoot/IMG_1.jpg --id first-dance \
  --title "First dance" --alt "A couple dancing under string lights"
```

Reusing an `--id` replaces that photo everywhere it appears.

## Booking

Visitors book on the Services page, review the cart at `/cart` and send a request at `/checkout`. Checkout offers each way to pay that is set up: Zelle, Venmo and PayPal payments are sent to you directly and you confirm each one yourself; cards go through Stripe (see Payments). With none set up, nothing is paid online. The rules are under `booking` in `src/site.json`:

- `openDays` (0 is Sunday), `opens` and `closes` (whole hours, Eastern Time); sessions can start every half hour
- `noticeDays`, `daysAhead` and `gapHours` (travel time between two sessions in one cart)
- `closedDates`: days you are away or already booked, like `["2027-02-14"]`
- `booked`: single times already booked, like `[{ "date": "2027-02-14", "start": 14.5, "hours": 2 }]` for 2:30 pm. Add each confirmed Zelle, Venmo or PayPal booking here; only card payments block their time automatically.
- `emailOrders`: `true` emails Zelle, Venmo and PayPal orders to you when they are placed (check yourself that the money arrives); `false` opens the visitor's own email app with the order filled in
- `zelle` (email or phone), `venmo` (business name without @), `paypal` (email or PayPal.me name): where customers send money. Empty ones are not offered.
- `coupons`: `true` asks for a coupon code at checkout. Each code works once and is made with `node scripts/coupons.js add 5 '$50'` (see that file for listing and restoring codes). A Zelle, Venmo or PayPal order uses up its code when it is placed; restore the code if the money never arrives. A `test` code is for your own testing: any order costs a real $0.50, the code can be used again and again, and its orders are emailed as INTERNAL TESTING ONLY with nothing booked.
- `payUrl`: the address of the payment server, for cards
- `testPercent`: while testing, ask for only this percentage of the price and say so at checkout; `0` charges the full price

Each price has `hours`, the length used for the schedule. Keep it the same as the length written in `covers`, in both languages. `id` identifies the price in saved carts, so don't change it.

## Contact form

The form writes an email in the visitor's own email app, addressed to `email` in `src/site.json`. Nothing is stored.

## Before launch

- Replace the placeholder photos (see `CREDITS.md`).
- Set the real email address and check that the sample wording is true for you.
# blackice100

## Payments

Card payments go through Stripe Checkout. `payments/` is a small Cloudflare Worker that holds the Stripe key, works out prices from the live `site.json`, and refuses times that are already paid for. Each payment in Stripe shows the order, times and customer details. Refunding a payment in full frees its time again.

The same Worker emails you orders through Resend (https://resend.com), including every card payment. Set `RESEND_KEY` the same way as `STRIPE_KEY`. Until a domain is verified in Resend, `MAIL_TO` must be the address the Resend account was opened with. In Stripe, add a webhook for `checkout.session.completed` to the Worker's address followed by `stripe`, so you are told even if the customer closes the page.

Deploy it from the `payments` folder:

```sh
npx wrangler login
npx wrangler deploy
npx wrangler secret put STRIPE_KEY
```

Use a restricted Stripe key that can write Checkout Sessions and read PaymentIntents and Charges. Never put the key in this repository. Then set `payUrl` to the Worker's address.

The local preview uses a second Worker with a Stripe test key, at `testPayUrl`, so it never takes real money. Add `--env test` to the commands above to change it.

Price changes need no new deploy; changes to `payments/` or `src/rules.js` do.
