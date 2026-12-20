# Portfolio contact function (staged)

The production portfolio still uses the existing browser form. Do not merge this directory into the public Pages root as a deployment mechanism. The server function is deployed separately.

Run npm ci and node test.mjs in this directory. POST /functions/v1/contact accepts only the four validated fields. OPTIONS supports preflight. The gateway verifies the project key. A publishable key and an Origin header do not authenticate individual visitors.

The database migration allows only service_role to run the limiter. Successful reservations count against fixed windows of three per normalized email in 15 minutes and fifteen total per hour. The database stores keyed email digests and counters, not message bodies. Expired rows are removed on the next reservation. These are abuse controls, not verified account identities. There is no sign-in, password storage or account migration.

## Pending cutover

1. Confirm that the project is active. Free projects may pause when idle. Confirm EmailJS server requests are supported. Configure EMAILJS_PRIVATE_KEY only in the Supabase secrets dashboard. Keep the template recipient fixed. The three values in routing.json are existing public browser identifiers.
2. Keep verify_jwt enabled. The function accepts a project publishable key in the apikey header. Check preflight and invalid-input responses. Do not send a real test without consent.
3. Stage the frontend on a clean checkout of the existing portfolio by running node cutover.mjs jgwnfbbvjepunjrxdkcf from this directory. Review app.js, data.js and index.html. Test the staging version with a mock transport and verify delivery with permission before switching traffic. Commit only the frontend files to Pages.
4. Coordinate server-only provider settings and retirement of the old direct route at cutover. Legacy public identifiers remain in Git history. If needed, provision a fresh server-only template and update routing.json and the function first. Do not disable production delivery in advance.
5. Keep the previous site and provider settings available for rollback. A rollback to browser delivery requires restoring the provider configuration too.
