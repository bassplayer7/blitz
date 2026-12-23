---
name: qa
description: Test jessemaxwell.com, on this computer or live. Runs the unit tests and checks every page in Chromium, Safari's engine, an iPhone size and Firefox, along with accessibility, Reduce Motion, the score tracker and the timer. Use when asked to test, check, QA or debug the site, before any deploy, and after one goes live.
---

# Test the site

First time on a computer: `npm ci` in `functions`, then `npm ci && npm run setup` in `scripts/qa`.

Run these together:

```
npm --prefix functions test
npm --prefix scripts/qa run qa
```

The second starts its own local site with 40 posts, takes about a minute, lists what failed and saves screenshots in `.qa/`. To check the live site instead, without changing anything on it:

```
npm --prefix scripts/qa run qa -- https://jessemaxwell.com
```

Then look at the screenshots. Passing checks do not show whether something looks right. Look for words over busy scenery, things overlapping, anything cut off, and animals or trucks in odd places.

Also do these when they apply:
- **`functions/lib/store.js` changed:** `npm run test:firestore` in `functions`. It needs Java 25. GitHub runs it on every pull request too.
- **Scenery changed:** screenshots close up at several times, wide and phone, with the text visible.
- **A new way to save games or breaks:** add the old format to `functions/test/saved.test.js` first.

Fix what fails and run it again. Never loosen a check to make it pass. Report what passed, what failed and what was not tested. A real iPhone and an installed copy of the app are never covered here, so say so if the change could affect them.
