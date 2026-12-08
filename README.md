# diegodomenig.com

My personal website: blog posts and coding projects. Built with [Astro](https://astro.build), hosted on Cloudflare.

## Run locally

```sh
npm install
npm run dev       # http://localhost:4321, live reload
npm run build     # production build into dist/
npm run preview   # serve the production build
```

## Writing

- **Blog post:** add `src/content/blog/<slug>.md`, which is served at `/blog/<slug>/`.
- **Project:** add `src/content/projects/<slug>.md`, which is served at `/projects/<slug>/`.

Front matter fields are defined in `src/content.config.ts`. Set `draft: true` to keep an entry
off the live site. Drafts still show in `npm run dev`.

## Where things live

| What | Where |
| --- | --- |
| Name, tagline, footer links | `src/consts.ts` |
| Landing page | `src/pages/index.astro` |
| Page shell (head, header, footer) | `src/layouts/Base.astro`, `src/components/` |
| Styling | `src/styles/global.css` |
| Static files (photo, favicon, CV PDF) | `public/` |

## Deploying

Every push to `main` is built and deployed by Cloudflare Workers (static assets, see `wrangler.jsonc`)
(build command `npm run build`, deploy command `npx wrangler deploy`).
