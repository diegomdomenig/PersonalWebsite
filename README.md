# diegodomenig.com

My personal website: coding projects, research papers and blog posts. Built with [Astro](https://astro.build), hosted on Cloudflare.

## Run locally

```sh
npm install
npm run dev       # http://localhost:4321, live reload
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Writing

- **Blog posts:** write the text in `blog_posts/<name>/` (see `blog_posts/_TEMPLATE.md`), then ask
  Claude to publish it. Claude follows `BLOG_GUIDE.md`: it fixes typos, adds researched images and
  charts where they help, and asks before publishing. Drafts are git-ignored; the repo is public.
  To change a published post, edit the draft and tell Claude "I made edits to blog_posts/<name>".
  It updates the post and its "Updated" date.
- **Blog post (by conversation):** tell Claude "Let's work on a blog post about ..." and talk it
  through, by voice or text. Claude follows `BLOG_WRITING_GUIDE.md`: it asks questions, researches
  real examples, helps structure the post, and writes `blog_posts/<name>/draft.md` for your approval.
  Then publish it as above.
- **Blog post (by hand):** `src/content/blog/<slug>/index.mdx`, which is served at `/blog/<slug>/`. See
  `src/content/blog/style-showcase/index.mdx` (a draft) for every available element.
- **Project:** `src/content/projects/<slug>/index.mdx`, which is served at `/projects/<slug>/`, with charts
  in its `charts/` folder. Set `repo:` to the GitHub URL, and the page shows the last commit date
  automatically. Ask Claude to create or update one from the project's repo. Example:
  `src/content/projects/prediction-markets/`.
- **Paper:** add `src/content/papers/<slug>.md`, which is served at `/papers/<slug>/`. Put the PDF in
  `public/papers/` and set `pdf: /papers/<file>.pdf`. Set `project: <project-slug>` to link it to a
  project; the paper then also appears on that project page. See `src/content/papers/a-fading-edge.md` for an example; status can be `in-progress`, `working-paper`, `preprint`, `under-review` or `published`.
- **Resume:** save it as `public/resume.pdf`. The Resume links appear automatically.

Front matter fields are defined in `src/content.config.ts`. Set `draft: true` to keep an entry
off the live site. Drafts still show in `npm run dev`.

## Where things live

| What | Where |
| --- | --- |
| Name, tagline, footer links | `src/consts.ts` |
| Landing page | `src/pages/index.astro` |
| Page shell (head, header, footer) | `src/layouts/Base.astro`, `src/components/` |
| Styling | `src/styles/global.css` |
| Headshot | `src/assets/headshot.jpg` (square; shown as a circle) |
| Static files (resume, paper PDFs, favicon) | `public/` |

## Deploying

Every push to `main` is built and deployed by Cloudflare Workers (static assets, see `wrangler.jsonc`)
(build command `npm run build`, deploy command `npx wrangler deploy`).
