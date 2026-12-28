# Yane — Bilingual House Cleaning Advertising Website (EN / 中文)

A self-contained, responsive single-page advertising site for a house cleaning service in the Greater Toronto Area.

## Preview

Open `index.html` directly in any modern browser — no build step, dependencies, or server required.

## Business details

- Owner: Yanzhang
- Phone: 437-989-5181
- Email: 276938933zy@gmail.com
- Rate: CA$35 per cleaner per hour, 2 cleaners on every visit (CA$70/hr for the team)
- Service areas: Richmond Hill, Markham, North York, Scarborough

## Packages

| Package | Minimum | Price | Notes |
| --- | --- | --- | --- |
| Apartment Cleaning | 2 hours | CA$140 (`2 cleaners × 2 hrs × CA$35`) | Extra time CA$70/hr (2 cleaners); no 1-hour bookings |
| House Cleaning | 3 hours | CA$210 (`2 cleaners × 3 hrs × CA$35`) | Extra time CA$70/hr (2 cleaners); parking not included |

**Loyalty discount:** after a customer books 3 times, every booking from the 4th onward is 5% off (they pay 95%). Apartment becomes CA$133; House becomes CA$199.50. The estimator includes a checkbox to preview this discount.

## Files

- `index.html` — page content; translatable text uses `data-i18n` / `data-i18n-placeholder` / `data-i18n-aria` attributes
- `i18n.js` — English and Simplified Chinese strings (`window.YANE_I18N`)
- `script.js` — language switching (persisted in `localStorage`, auto-detects Chinese browsers), mobile menu, FAQ accordion, instant estimator, package pre-selection, form validation, scroll reveals
- `assets/yane-logo.png` — Yane mascot logo in the site's teal palette (header, footer, and browser tab icon)
- `assets/yane-logo-original.png` — original navy version of the logo, kept as a backup
- `styles.css` — styling and responsive layout

## Note on the quote form

The quote form collects name, phone, email, package, preferred date, optional notes, and the required service address; it validates input and shows a confirmation (including the address) entirely in the browser. It does not send data anywhere — connect a backend or form service (such as Formspree or Netlify Forms) to receive real bookings. The brand name "Yane", reviews, and the 2,400+ / 4.9 rating figures are sample marketing content you can replace with your own.
