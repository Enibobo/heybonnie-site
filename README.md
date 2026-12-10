# heybonnie.app

Bonnie's waitlist page and privacy policy, served free by GitHub Pages at https://heybonnie.app.

Built from Eniola's "Bonnie waitlist" design canvas (Waitlist and Privacy boards). Plain HTML, CSS and JavaScript, no build step.

- `index.html`, `waitlist.js`: the waitlist page with the opening animation, sound and cursor trail.
- `privacy.html`: privacy policy. Keep it in step with `backend/src/connect/privacy.ts` in the Bonnie repo.
- `site.css`: logo and shared styles. `assets/`: images, cursor and the logo video.
- `CNAME`: the custom domain. Do not delete.

Invite requests go to Formspree (form "Bonnie waitlist", endpoint set as `WAITLIST_ENDPOINT` at the top of `waitlist.js`). Emails arrive in the Formspree dashboard and inbox.
