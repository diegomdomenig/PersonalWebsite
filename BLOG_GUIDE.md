# Blog guide: turning a draft into a post

This guide is for the agent that publishes Diego's blog posts. Diego writes drafts in
`blog_posts/<name>/` (plain text or Markdown, plus images). You turn a draft into an MDX post in
`src/content/blog/<slug>/` that matches the blog's design language. A complete example that uses
every element is `src/content/blog/style-showcase/index.mdx`. Read it before your first post.

## 1. The golden rule: keep the author's words

The post is Diego's writing, not yours.

**You may:**
- fix spelling mistakes, typos, doubled words and missing or wrong punctuation;
- fix an obvious grammar slip (a wrong verb ending, a missing article);
- apply formatting: paragraph breaks, lists the author clearly wrote as lists, code formatting,
  and turning the draft markers (section 3) into components.

**You must not:**
- rephrase, "improve", shorten, expand or reorder sentences or paragraphs;
- add sentences, transitions, intros, conclusions, headings, callouts or pull quotes the draft does not contain;
- change the tone, the jokes or the opinions.

If you think something would make the post better (a heading, a cut, a clearer sentence, a
figure), **suggest it in your reply** instead of doing it. In your reply, list every change beyond
typo and punctuation fixes, so Diego can check them.

You do write three things yourself, since they are metadata rather than prose: the `description`
when the draft has none (prefer a sentence taken from the post), image `alt` texts, and the slug.
Mention all three in your reply.

## 2. Workflow

1. Read the whole draft and look at every image in its folder.
2. Pick the slug: lowercase, words joined by hyphens, short, taken from the title
   (`Why I build things` → `why-i-build-things`). Check `src/content/blog/` for a clash.
3. Create `src/content/blog/<slug>/index.mdx` (section 4).
4. Prepare every image with the script, **never by copying** (section 5).
5. Convert the text, applying the markers (section 3) and the design rules (section 6).
6. Run `npm run build`. It must pass with no errors.
7. Run `npm run dev` and open `http://localhost:4321/blog/<slug>/`. Check the page, including at
   phone width if you can.
8. Reply with: the local link, the slug, the description and alt texts you wrote, every change
   beyond typo fixes, any `[[...]]` notes you acted on, and your suggestions.
9. **Do not commit or push until Diego approves.** Pushing to `main` publishes the post on
   diegodomenig.com within about a minute. When he approves, commit the post folder and push.

Never commit anything from `blog_posts/`. It is git-ignored on purpose: drafts are private and the
repo is public.

## 3. Draft markers → MDX

| In the draft | In the post |
| --- | --- |
| `Title:` / `Description:` / `Tags:` / `Cover:` lines at the top | frontmatter (section 4) |
| `## Heading`, `### Subheading` | the same Markdown headings |
| `[image: file.jpg \| Caption.]` | `<Figure src={...} alt="..." caption="Caption." />` |
| `[wide image: file.png \| Caption.]` | `<Figure src={...} alt="..." caption="Caption." wide />` |
| `[images: a.png, b.png \| Caption.]` | `<FigureRow images={[{ src: a, alt: '...' }, { src: b, alt: '...' }]} caption="Caption." />` |
| `[note: ...]`, `[tip: ...]`, `[warning: ...]`, `[takeaway: ...]` | `<Callout type="note">...</Callout>` (same type) |
| `[pullquote: ...]` | `<PullQuote>...</PullQuote>` |
| `[[...]]` | instructions for you, never published (act on them, then report what you did) |
| `<!-- ... -->` comments | ignored (the template uses them for instructions) |
| Markdown (bold, italics, links, lists, `>` quotes, code fences, tables, `[^1]` footnotes) | kept as is |
| an image without a marker, e.g. `![](photo.jpg)` | treat it as `[image: photo.jpg]` |
| a line with only `---` | kept: a section break (rendered as `· · ·`) |

A plain `.txt` draft without any Markdown is fine. Paragraphs are separated by blank lines. A
first line on its own that reads like a title is the title.

## 4. Post file

`src/content/blog/<slug>/index.mdx`:

```mdx
---
title: 'The title'
description: 'One sentence, at most ~160 characters.'
cover: './cover.jpg'          # optional; omit both cover lines if there is no cover
coverAlt: 'What the cover shows'
pubDate: 2026-12-09           # the day you publish, unless the draft gives a date
tags: ['research', 'python']  # lowercase; omit if the draft has none
---

import { Figure, FigureRow, Callout, PullQuote } from '../../../components/blog';
import harbor from './harbor.jpg';

The first paragraph...
```

- Import only the components and images the post uses. Image variables are camelCase versions of
  the file names (`harbor-at-night.jpg` → `harborAtNight`).
- The title is rendered by the page: do not repeat it as a `#` heading in the body.
- Do not set `draft: true` on a real post. That would keep it off the live site.
- Fixing an already-published post: add `updatedDate:` with today's date.

## 5. Images

The repo is public, and photos carry hidden metadata (GPS location, camera, time). Every image goes
through the preparation script, which strips metadata, fixes phone rotation and limits the size:

```sh
node scripts/prepare-image.mjs blog_posts/<name>/IMG_2031.jpeg src/content/blog/<slug>/harbor.jpg
```

- **File names:** short, lowercase, hyphenated, describing the content (`harbor.jpg`, `loss-curve.png`).
- **Format:** photos → `.jpg`; screenshots, charts and diagrams → `.png`.
- **HEIC** (iPhone) files cannot be read: ask Diego to export them as JPEG.
- **Alt text** for every image: one plain sentence saying what the image shows, for people who
  cannot see it. The caption is something else: Diego's words from the marker.
- **Cover:** use one only if the draft names it (`Cover:`). Landscape images work best (about 2:1).
  If there is no cover but a strong landscape image exists, suggest it in your reply.
- The site generates the responsive sizes itself. Never put post images in `public/`.

## 6. Design rules

These keep every post looking like part of the same blog.

- **Headings:** `##` for sections, `###` for subsections, nothing deeper. Keep the draft's capitalization.
- **Captions:** keep Diego's wording. If it is a full sentence, end it with a period.
- **Figures:** a plain `Figure` by default. Use `wide` for charts, diagrams with small text,
  panoramas and screenshots of wide interfaces. Use `FigureRow` only for 2–3 related images (comparisons).
- **Callouts:** as the draft marks them. If a post has more than three, suggest cutting some.
- **Pull quote:** at most one per post. If the draft marks more, keep the first and ask.
- **Visual rhythm:** posts should not be walls of text. If more than about six paragraphs in a row
  have no heading, image or other element, suggest a spot for an image or a heading. Do not add one.
- **Code:** always fence it with a language (` ```python `, ` ```bash `, ` ```ts `). Use ` ```text `
  for terminal output.
- **No emoji, no decorative extras** unless they are in the draft.
- Change the look of all posts in `src/styles/prose.css` and `src/components/blog/`. Never style one
  post on its own.

## 7. MDX pitfalls

MDX is Markdown plus components, and it is stricter than Markdown:

- Curly braces `{ }` and `<` in normal text break the build. Escape them as `\{`, `\}` and `&lt;`,
  or put them in inline code. Code blocks are safe.
- Leave a blank line before and after every component.
- Text inside a component prop (`caption="..."`, `alt="..."`) cannot contain a plain `"`. Use `&quot;`
  or the typographic quotes “ ”.
- HTML comments `<!-- -->` are not allowed. Use `{/* comment */}`, or better, nothing.
- If the build fails, the error names the file and line. Fix it and rebuild.
