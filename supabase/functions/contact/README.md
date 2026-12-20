# Contact validation candidate

The only proposed endpoint is POST /functions/v1/contact. OPTIONS handles preflight.
Run npm ci and node test.mjs in this folder with Node 22 or newer.
The function accepts a strict JSON object up to 16 KiB. The website honeypot must be empty.
Validation errors return 400 before provider access. The browser origin check is not authentication.

## Cutover checklist

1. Use a dedicated approved project. Set EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_ID, EMAILJS_PUBLIC_KEY and EMAILJS_PRIVATE_KEY in server secrets only. Check provider support for server calls. Fix the template recipient in the dashboard. Never put keys in Git or chat.
2. Configure server-side abuse controls before exposing this public form. Preserve browser throttling as an additional UX measure. The public portfolio has no account identifiers or authentication routes.
3. Stage the public contact function with a mock sender. For public anonymous requests only this function needs verify_jwt=false. Do not disable JWT checks globally. Test validation, errors, CORS, and delivery with permission.
4. Run node cutover.mjs PROJECT_REF from this directory on an isolated branch. Review the generated changes to app.js, data.js and index.html. Confirm CSP, slow response handling, and the lack of a direct send fallback. Disable or retire the old public EmailJS template during cutover so direct legacy submissions cannot bypass validation. Enforce server-only sending with the provider before declaring the migration complete.
5. Do not replace the working site until the above checks succeed. Roll back with the prior Git tag and corresponding provider configuration if needed.

## Authentication inventory

No users, password records, private pages or login, registration, recovery or OTP handlers exist. No credentials to migrate. If accounts are introduced later, use managed authentication and server-side authorization from the outset. Do not create or import a local password table. For an external legacy user base, verify identities, invite users via the provider, require a new password and invalidate old sessions before retiring the old system. Never log passwords.
