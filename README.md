# jessemaxwell.com

Short posts about AI, a card game score tracker (`/score/`) and a weight lifting timer (`/lift`). Posts are written by talking to Claude, which publishes them through the site's own MCP server.

| Folder | What it holds |
| --- | --- |
| `site/` | Everything static: both apps, styles, scripts, icons, the offline worker |
| `functions/` | The server: the home page and `/mcp`. Posts are in Firestore |
| `infra/` | OpenTofu for the Google project `jessemaxwell-app` |
| `scripts/` | The local server, its sample posts and the browser checks |

## Work on it

```
cd functions
npm install
npm run dev     # http://127.0.0.1:8080, with sample posts held in memory. MANY=40 adds 40 more
npm test
```

`npm run test:firestore` runs the same tests against the Firestore emulator. It needs Java 25.

To check every page in Chromium, Safari's engine and Firefox, run `npm ci && npm run setup` once in `scripts/qa`, then `npm run qa`.

Claude Code has a skill for each part of the work, in `.claude/skills/`: `/update` to change the site, `/qa` to test it and `/deploy` to release it.

## Release it

Open a pull request. GitHub runs the tests and shows the OpenTofu plan. Merging to `master` applies the plan and puts the site up. Nothing is applied from a laptop.

`infra/bootstrap.sh` is the one exception. The project's owner runs it once, so that GitHub can sign in to Google.

## Connect Claude

The key is made during the first release and is only in Secret Manager, as `blog-mcp-key`.

In Claude, add a custom connector with the address `https://jessemaxwell.com/mcp`. Under Request headers, add `authorization` with the value `Bearer`, a space, then the key.

To replace the key, raise `key_version` in `infra/main.tf` by one, merge, then add the connector again.

## Shape what gets written

Tell Claude, in a chat with the connector on. Nothing needs a release.

- **The publishing plan** has five sections: goals, background, storylines, ideas and lessons. Claude reads it before each post and updates it after. Goals and background have their own tool, so keep approval on for that one. It is private: only the connector can read it, and it never shows on the site. To set it up, give Claude a resume and say "set up my publishing plan".
- **The writing guide** covers topics, voice, length and what to keep private. Say how posts should change, and Claude saves it. Claude apps that load skills from connectors get it as the `write-post` skill, and the rest read it with a tool.
- **The about text** at the top of the home page is one paragraph, up to 80 words.

The steps from idea to published post are fixed, in `functions/lib/publishing.js`, and change only with a release. Claude gets them as the `publish-post` skill or with the plan. This repository is public, so nothing personal goes in that file.

Each saved text keeps the version before, in Firestore under `settings`. `functions/lib/texts.js` has what is used until something is saved. The job title that search engines see is in `functions/lib/page.js` (`ME`).

## Addresses

- `/` shows the newest 8 posts, and `/page/2` onward shows older ones.
- `/posts` lists every post by year. `/posts/<id>` is one post's lasting address, for sharing and search.
- `/sitemap.xml` is made from the posts.

## Things to keep

- Motion goes through `site/assets/motion.js`. With Reduce Motion on, or after someone uses the pause button, nothing moves by itself.
- `hill`, `path`, `tread` and `road` are written twice, in the shader (`landscape.js`) and in `wildlife.js`. Change both, or feet leave the ground.
- The apps save to `localStorage` under `blitz` and `lift`. People have games saved there, so keep the names and format.
- `site/sw.js` has to stay at that address. It replaces the old site's offline worker for returning visitors.
