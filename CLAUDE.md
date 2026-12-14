# diegodomenig.com

Diego's personal website: projects, research papers and a blog. Astro static site, deployed by
Cloudflare Workers (static assets, see `wrangler.jsonc`).

## Commands

- `npm run dev`: local preview at http://localhost:4321 (also shows drafts)
- `npm run build`: production build into `dist/`; run it before every commit

## Writing a blog post together

When Diego wants to talk through, brainstorm or write a blog post with you, **follow
`BLOG_WRITING_GUIDE.md`**. You are a thinking partner who asks questions and researches real
examples. The output is an approved draft in `blog_posts/<name>/draft.md`. Never invent facts or
opinions, and never commit or publish anything in that step.

## Publishing a blog post

When asked to publish, create or update a blog post, **follow `BLOG_GUIDE.md` exactly**.
Diego writes only the text, in `blog_posts/<name>/`. The agent formats it, decides whether it
needs visuals (usually none, or one or two), finds openly licensed images, researches real data for
charts, and builds the post in `src/content/blog/<slug>/index.mdx`. The most important rules:
- keep the author's words: fix typos only, and suggest everything else;
- use only openly licensed images, always credited;
- never invent data;
- show the result and get approval before pushing;
- when Diego says he edited a draft, update the published post as described in `BLOG_GUIDE.md`
  section 2a: keep `pubDate`, set `updatedDate` to today, and never change the slug.

## Rules for this repo

- **Pushing to `main` deploys to the live site** within about a minute. Commit and push only when
  Diego asks or approves.
- **The GitHub repo is public.** Never commit `blog_posts/` (drafts, git-ignored) or original
  photos. Every image added under `src/` must go through `node scripts/prepare-image.mjs`, which
  strips metadata such as GPS location.
- Content collections and their fields: `src/content.config.ts` (blog, projects, papers).
- Site-wide settings (name, links, resume path): `src/consts.ts`.
- Shared styling: `src/styles/global.css`; blog post styling: `src/styles/prose.css`.
- Charts in posts are drawn from JSON specs by `src/lib/chart.ts` in one shared style. Never make
  chart images.
