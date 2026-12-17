# Rahul Raushan · Portfolio

[Visit the portfolio](https://rahul82-ss.github.io/rahul-raushan-portfolio/)

A BCA graduate’s portfolio featuring a live portfolio build, two planned projects and two creative campaigns. Visitors can browse the galleries by touch or keyboard, download a one-page resume, and send a message through the contact form.

## Run locally

From the repository root, run `python -m http.server 8000` and open http://localhost:8000/. The website uses HTML, CSS and JavaScript directly. GitHub Pages publishes the root of the main branch.

## Maintain the site

- Edit profile details, projects and gallery entries in `data.js`. The resume uses the same data. Keep the short descriptions concise and verify that the PDF still fits one page.
- Edit the page structure and sharing metadata in `index.html`, styles in `style.css`, and interactions in `app.js`. Use relative paths for assets so they work under the GitHub Pages project URL.
- Keep private keys and personal documents out of this public repository. The EmailJS template should have a fixed recipient and use `from_name`, `reply_to` and `message` for visitor input.

## Before publishing

Check the mobile menu, light and dark modes, keyboard navigation, both galleries, video playback, certificates and PDF download. A real form submission sends an email and uses an EmailJS request.
After any resume edit, download a fresh PDF locally, replace assets/Rahul-Raushan.pdf and test both the dynamic and saved copies before publishing.
