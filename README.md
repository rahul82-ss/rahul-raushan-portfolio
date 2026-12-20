# Rahul Raushan · Portfolio

[Visit the portfolio](https://rahul82-ss.github.io/rahul-raushan-portfolio/)

A BCA graduate’s portfolio featuring a live portfolio build, two projects under development and three creative galleries. Visitors can browse the galleries by touch or keyboard, download a one-page resume, and send a message through the contact form.

## Run locally

From the repository root, run `python -m http.server 8000` and open http://localhost:8000/. The website uses HTML, CSS and JavaScript directly. GitHub Pages publishes the root of the main branch.

## Maintain the site

- Edit profile details, projects and gallery entries in `data.js`. The resume uses the same data. Keep the short descriptions concise and verify that the PDF still fits one page.
- Edit the page structure and sharing metadata in `index.html`, styles in `style.css`, and interactions in `app.js`. Use relative paths for assets so they work under the GitHub Pages project URL.
- Keep private keys and personal documents out of this public repository. The EmailJS template should have a fixed recipient and use `from_name`, `reply_to` and `message` for visitor input.

## Before publishing

Check the mobile menu, light and dark modes, keyboard navigation, all three galleries, video playback, certificates and PDF download. A real form submission sends an email and uses an EmailJS request.
After any resume edit, download a fresh PDF locally, replace assets/Rahul-Raushan.pdf and test both the dynamic and saved copies before publishing.

## Stable release and dependencies

GitHub Pages serves this static site. The fonts, posters, videos, certificates, PDF fallback and browser libraries are stored locally. No build step, external font CDN or scheduled update is required. Video playback requires browser support for H.264 and AAC. Media starts loading on request.

The contact form relies on EmailJS, its service quota and a valid Gmail connection. A successful response confirms service acceptance, not inbox delivery. Gmail Compose, LinkedIn and Instagram may require sign-in or restrict access. The portfolio does not manage those sessions. Local videos work independently of Instagram.

To recover the release, restore the files from the desired stable tag (for example v1.0.2-stable) in a new commit on main. Keep the root folder and .nojekyll intact. Check the Pages deployment and test the public URL after restoring. No workflow or hosting change is needed.

## Contact form and browser safeguards

A pending EmailJS request holds the submit lock until it settles. After 20 seconds the form displays a waiting message. There is no automatic retry. A network error may leave the outcome unknown. Reloads, separate tabs and manual retries cannot guarantee exactly-once delivery. Drafts remain in the current form on error and are never copied to browser storage by this script.

Keep the recipient fixed in the EmailJS dashboard. Treat browser throttling and the honeypot as basic filtering. Review quota and provider spam settings there. Domain allowlisting is not part of the free pricing tier. Never commit private keys.

The page uses a restrictive meta CSP and no-referrer policy. GitHub Pages manages HTTPS and response headers. Frame embedding restrictions such as frame-ancestors require an HTTP response header and cannot be set in a meta tag. Keep the same host unless a change is explicitly approved.

When replacing a local library, review its release notes and license. Recalculate its integrity value with `openssl dgst -sha384 -binary FILE | openssl base64 -A`, prefix the result with `sha384-` and update the corresponding app.js entry. Verify animation, PDF export, fallback and mocked contact submissions before release.
