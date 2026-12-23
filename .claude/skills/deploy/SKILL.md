---
name: deploy
description: Put changes to jessemaxwell.com live. Tests them, opens the pull request, handles the checks and automated reviews, then confirms the live site after Jesse merges. Use when asked to deploy, ship, release, publish or push the site, open its pull request, or find out why a release failed. Not for publishing a blog post.
---

# Release the site

Merging to `master` is the release. GitHub then applies `infra/` and puts the site up. Never merge, never run `tofu apply`, and never deploy from this computer. Jesse merges.

1. **Test.** Run the `qa` skill. Stop if anything fails.
2. **Commit** on a branch, never on `master`. Add files by name: `callit/`, `score/` and `static/` in the top folder are private leftovers and stay out. The repository is public, so check the diff for keys and personal details.
3. **Review.** If a hook asks for review evidence, run the security, platform and solution reviewers from the `swiftotter-build` plugin at the same time, against `origin/master`. Fix what they find and have them check again. Do not write a bypass file.
4. **Push.** This works without an SSH key:
   ```
   git -c credential.helper= -c credential.helper='!gh auth git-credential' push https://github.com/bassplayer7/Blitz.git HEAD
   ```
   If GitHub mentions the `workflow` scope, Jesse has to run `gh auth refresh -h github.com -s workflow`.
5. **Open the pull request** to `master`: what changed, what was tested, what was not.
6. **See it through.** Watch with `gh pr checks <number> --watch`. Fix failures. Read every automated review comment, fix or answer it, and resolve the thread. Look again after each push.
7. **Read the plan** in the `plan` check's summary. Tell Jesse in plain words what will be made, changed or deleted. Anything deleted or replaced needs a clear warning.
8. **Hand over** the link and say that merging puts it live.
9. **After the merge,** watch the Deploy run, then test the live site with the `qa` skill. Report what is live.

## When it fails

- **`plan` or `Apply` cannot sign in, or an API is off:** compare `infra/bootstrap.sh` with what is missing. Jesse runs that script, as the project's owner: `./infra/bootstrap.sh --apply`. It is safe to run again.
- **`Apply` is missing a permission right after new ones were made:** they take a minute or two. Run the Deploy job again.
- **The live site is broken:** revert the commit in a pull request. That is the quickest way back.

After the first release only: connect Claude, following "Connect Claude" in `README.md`. Never print the key in the conversation.
