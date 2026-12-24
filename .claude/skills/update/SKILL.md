---
name: update
description: Change jessemaxwell.com - its design, scenery, animals, pages, apps, post format or dependencies - and see the change on this computer. Use when Jesse asks to add, fix, move, restyle or tone down anything on the site, or sends a screenshot of something that looks off. Not for writing a blog post or changing the publishing plan, the writing guide or the about text, which all go through the site's MCP tools.
---

# Change the site

1. Start from an up-to-date `master` on a new branch. If a branch for this work is already open, stay on it.
2. Run the local site: `PORT=8099 node scripts/dev.js`, in the background. Add `MANY=35` for a long history of posts. Files in `site/` are live on refresh. Changes in `functions/` need a restart.
3. Make the change, then look at it yourself, on a wide screen and a phone, before saying it is done. For scenery, look close up and at several moments, because everything moves.
4. Run the `qa` skill. Then open the local page for Jesse and say what changed in a few plain sentences.
5. When Jesse is happy, use the `deploy` skill.

## Where things are

| To change | Look in |
| --- | --- |
| The valley, trees, trail, road, parking lot, moon, time of day | `site/assets/landscape.js` |
| Animals, hikers, trucks, sign | `site/assets/wildlife.js` |
| How the home and post pages scroll | `site/assets/home.js`, `home.css` |
| Words and layout of the post pages, search and sharing tags | `functions/lib/page.js` |
| What a post can contain | `functions/lib/markup.js`, and the format text in `mcp.js` |
| The steps Claude follows to publish | `functions/lib/publishing.js`. It is public, so nothing personal goes in it |
| Score tracker, timer | `site/score/`, `site/lift.html`, `score.js`, `lift.js`, `saved.js` |
| Google Cloud | `infra/main.tf`, only ever applied by merging |

Read "Things to keep" in `README.md` first. After changing the scenery, run `npm run share` in `scripts/qa` to retake the sharing picture. A new file in `site/assets` that the apps need also goes in `CORE` in `site/sw.js`.

## What Jesse has decided

- Creative and bold, never a template. Posts show in full on the page.
- Reading comes first: Newsreader for posts, quiet backgrounds behind text, nothing passing behind words.
- Jesse comes across as an executive with a point of view, not someone who builds agents. Posts are provocative and close to tweet size. The site never names his employer.
- Phone and desktop do the same job, not just show the same pieces: the two apps interlock, a post's title stays in view, every player shows at once and the menu never covers words. On narrow, tall screens the menu is a bar at the bottom.
- Movement is gentle. Few animals, and they walk like real ones.
- The bear lumbers, and stays in its own meadow, well away from the hikers. Hikers stay on the trail. Nobody runs.
- The black 4Runner and the Jeep are backed in side by side, the way people really park.
- Reduce Motion and the pause button stop everything.
- No keys in git.

Jesse's Mac may have Reduce Motion on (`defaults read com.apple.universalaccess reduceMotion` prints 1). The site then opens paused until the play button in the menu is pressed. To test with motion, set `reducedMotion: 'no-preference'` in Playwright.

## Dependencies

Dependabot opens one grouped pull request for each ecosystem. Check it with the `qa` skill, fix what it breaks, and leave the merge to Jesse.
