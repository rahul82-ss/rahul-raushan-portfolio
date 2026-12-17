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

To recover the release, restore the files from the v1.0.0-stable tag in a new commit on main. Keep the root folder and .nojekyll intact. Check the Pages deployment and test the public URL after restoring. No workflow or hosting change is needed.
