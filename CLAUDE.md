# diegodomenig.com

Diego's personal website: projects, research papers and a blog. Astro static site, deployed by
Cloudflare Workers (static assets, see `wrangler.jsonc`).

## Commands

- `npm run dev`: local preview at http://localhost:4321 (also shows drafts)
- `npm run build`: production build into `dist/`; run it before every commit

## Publishing a blog post

When asked to publish, create or update a blog post, **follow `BLOG_GUIDE.md` exactly**.
Drafts are in `blog_posts/<name>/`; finished posts go in `src/content/blog/<slug>/index.mdx`.
The most important rule: keep the author's words; fix typos only and suggest everything else.

## Rules for this repo

- **Pushing to `main` deploys to the live site** within about a minute. Commit and push only when
  Diego asks or approves.
- **The GitHub repo is public.** Never commit `blog_posts/` (drafts, git-ignored) or original
  photos. Every image added under `src/` must go through `node scripts/prepare-image.mjs`, which
  strips metadata such as GPS location.
- Content collections and their fields: `src/content.config.ts` (blog, projects, papers).
- Site-wide settings (name, links, resume path): `src/consts.ts`.
- Shared styling: `src/styles/global.css`; blog post styling: `src/styles/prose.css`.
