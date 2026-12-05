---
name: publish-article
description: Publish a draft article: add it to the blog with SEO front matter, push, cross-post to dev.to, update the GitHub profile README, and write a LinkedIn post.
disable-model-invocation: true
argument-hint: <path to draft .md>
---

The draft is the user's writing. Your job is packaging: front matter, location, publishing. Keep the prose, headings and code as they are; fix only typos and broken Markdown, and list any you fixed in the final report.

## 1. Package the post

Read the draft at the path in the arguments, `src/content.config.ts` (the front matter schema) and `docs/SEO.md`. Then write `src/content/blog/<slug>/index.md`:

- **Slug**: 3–6 words, kebab-case, the post's main search phrase. It becomes the URL and can't change later.
- **Title**: the draft's H1, removed from the body. Keep the user's wording; if it runs past ~70 characters, propose a shorter one in the report rather than changing it.
- **Description**: one or two plain sentences, 120–160 characters, saying what the reader learns and the concrete result if there is one. It's the search snippet, the dev.to summary and the LinkedIn preview.
- **pubDate**: today, `'YYYY-MM-DD'`.
- **Tags**: up to 4, lowercase kebab-case. Reuse existing tags where they fit (`grep -h '^tags' -r src/content/blog`); a new tag is fine when nothing fits.
- **Images**: copy them into the post folder, reference them as `./name.png`, and give each meaningful alt text. Set `heroImage` only if the user asks.
- **Internal links**: site links use the trailing slash, `/blog/<slug>/`.

Match the quoting style of existing posts (single-quoted strings). Delete the draft if it sits inside the repo.

Done when `npx prettier --write` on the file leaves it formatted and `npm run build` passes.

## 2. Commit and push

Stage only the post folder (the root holds private untracked files, such as the CV). Commit as `Add post on <topic>`, then `git pull --rebase` and `git push`. Pushing to `main` deploys the site to Cloudflare.

Done when `git status` shows the branch up to date with `origin/main`.

## 3. Cross-post to dev.to

Pick up to 4 dev.to tags: popular dev.to tags closest to the post's tags, letters and digits only (`postgres`, `ai`, `python`, `webdev`). Check the payload, then publish:

```
node .claude/skills/publish-article/devto.mjs <slug> --tags a,b,c,d --dry-run
node .claude/skills/publish-article/devto.mjs <slug> --tags a,b,c,d
```

The script waits up to 10 minutes for the post to be live with its canonical tag, then creates the dev.to article with `canonical_url` set to the blog URL, the share card as the cover, and an "Originally published at" footer. Run again, it updates the same article instead of creating a duplicate. If it stops on relative images, replace them in a copy of the body with the built `/_astro/...` URLs from the live page.

Done when the script prints the dev.to URL.

## 4. LinkedIn post

Write a short post in the user's voice: plain and factual, no hype, no emoji, no hashtags unless asked. Shape:

> New post: \<what it shows, one line\>.
>
> \<2–3 sentences: the idea and the concrete result or number\>.
>
> https://serhiisoldatov.dev/blog/\<slug\>/

## 5. GitHub profile README

The profile README is `/Users/serhii/Projects/soldatov-ss/README.md` (repo `soldatov-ss/soldatov-ss`). Replace the list under `## 📝 Latest Blog Posts` with the 5 newest posts by `pubDate`, newest first, using each post's current `title`. One line per post, each ending in `\` except the last:

```
[Title](https://serhiisoldatov.dev/blog/<slug>/)\
```

Leave the rest of the README alone, including the SSO series section. Stage only `README.md` (the repo has an untracked `.idea/`), commit as `List latest posts`, then `git pull --rebase` and `git push`.

Done when `git status` there shows the branch up to date with `origin/main`.

## Report

Give the blog URL, the dev.to URL, the front matter you chose (slug, title, description, tags), anything you fixed in the prose, and the LinkedIn post ready to paste.
