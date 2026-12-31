# Yany — Bilingual House Cleaning Advertising Website (EN / 中文)

A self-contained, responsive single-page advertising site for a house cleaning service in the Greater Toronto Area.

## Preview

Open `index.html` directly in any modern browser — no build step, dependencies, or server required.

## Business details

- Phone: 437-989-5181
- Email: 276938933zy@gmail.com
- Payment methods: Interac e-Transfer, cash
- Rate: CA$35 per cleaner per hour, 2 cleaners on every visit (CA$70/hr for the team)
- Service areas: Richmond Hill, Markham, North York, Scarborough, Vaughan

## Packages

| Package | Minimum | Price | Notes |
| --- | --- | --- | --- |
| Apartment Cleaning | 2 hours | CA$135 (`2 cleaners × 2 hrs × CA$35 − CA$5 package discount`) | Extra time CA$70/hr (2 cleaners) |
| House Cleaning | 3 hours | CA$205 (`2 cleaners × 3 hrs × CA$35 − CA$5 package discount`) | Extra time CA$70/hr (2 cleaners) |

**Package discount:** every package booking gets CA$5 off the standard hourly calculation (`PACKAGE_DISCOUNT = 5` in `script.js`); extra time is still CA$70/hr for the 2-person team.

**Loyalty discount:** after a customer books 3 times, every booking from the 4th onward is 5% off (they pay 95%). Apartment becomes CA$128.25; House becomes CA$194.75. The estimator includes a checkbox to preview this discount.

**Notices:** parking is not included for House visits and there are no 1-hour bookings; both notices appear only in the FAQ and are intentionally not repeated elsewhere on the page.

## Files

- `index.html` — page content; translatable text uses `data-i18n` / `data-i18n-placeholder` / `data-i18n-aria` / `data-i18n-alt` attributes
- `i18n.js` — English and Simplified Chinese strings (`window.YANY_I18N`)
- `script.js` — language switching (persisted in `localStorage`, auto-detects Chinese browsers), mobile menu, FAQ accordion, instant estimator, package pre-selection, form validation and booking delivery via Web3Forms, scroll reveals
- `assets/hero-cleaner.jpg` — hero photo of two housekeepers in neat uniforms making a bed in a bright, upscale bedroom (1200×900; cropped from a free Pexels photo by Liliana Drew, photo 9462326)
- `assets/yany-logo.png` — Yany mascot logo in the site's teal palette (header, footer, and browser tab icon)
- `assets/yany-logo-original.png` — original navy version of the logo, kept as a backup
- `styles.css` — styling and responsive layout

## Note on the quote form

The quote form collects name, phone, email, package, preferred date, optional notes, and the required service address, then sends the booking to **276938933zy@gmail.com** through [Web3Forms](https://web3forms.com) — a free form-to-email service (250 submissions/month) that needs no backend. The form only shows the success message after Web3Forms confirms the submission was accepted for delivery.

Setup and details:

- No activation step is needed: the Access Key `2fa518d3-9dc3-48dd-af37-6043c4b252f8` was created for 276938933zy@gmail.com and is already configured. The key is an alias for the inbox (not a secret), so it is safe to keep in this public repository.
- The Access Key is set in two places: `WEB3FORMS_ACCESS_KEY` at the top of `script.js` (AJAX submissions) and the hidden `access_key` input in `#quoteForm` in `index.html` (no-JavaScript fallback). Update both if you ever regenerate the key at web3forms.com.
- Each email has a subject like `New Yany booking request — House Cleaning (2027-01-08)` and includes name, phone, email, package, preferred date, address, notes, the site language and the Toronto submission time. The Reply-To address is the customer's email, so you can reply straight from Gmail.
- Spam protection: the form includes Web3Forms' hidden `botcheck` honeypot field. For stronger protection, enable hCaptcha or a trusted-domain restriction in the Web3Forms dashboard (some options need a paid plan).
- Submissions are also kept in the Web3Forms dashboard (free plan stores them for up to 3 years by default) as a backup if an email goes missing.
- If sending fails (network error, a 15-second timeout, or a refusal from Web3Forms), the visitor sees a bilingual error asking them to retry or call/text or email instead. Check the browser console for the provider's message when debugging.
- The form must be served over http/https (the live GitHub Pages site or a local web server); it does not send when `index.html` is opened directly as a `file://` path.
- Customer details pass through Web3Forms' servers on the way to the inbox. If you later prefer a different provider, the `fetch()` call in `script.js` can be pointed at Formspree or your own backend.

The brand name "Yany" and other marketing copy are sample content you can replace with your own.
