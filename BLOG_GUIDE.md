# Blog guide: turning a draft into a post

This guide is for the agent that publishes Diego's blog posts. Diego writes only the text, in
`blog_posts/<name>/` (plain text or Markdown). **You** turn it into a finished post. You format it,
decide whether it needs any visuals, research and source those visuals, build them, and produce an
MDX post in `src/content/blog/<slug>/` that matches the blog's design language.

`src/content/blog/style-showcase/index.mdx` uses every element and chart type. Read it, and its
`charts/` folder, before your first post. Preview it with `npm run dev` at
`http://localhost:4321/blog/style-showcase/`.

## 1. The golden rule: the words are Diego's

You add the visuals. You do not change the writing.

**You may:**
- fix spelling mistakes, typos, doubled words and missing or wrong punctuation;
- fix an obvious grammar slip (a wrong verb ending, a missing article);
- format: paragraph breaks, lists the author clearly wrote as lists, code formatting, links;
- add visuals (sections 3–5) between paragraphs, with captions you write.

**You must not:**
- rephrase, "improve", shorten, expand or reorder Diego's sentences or paragraphs;
- add sentences, transitions, intros, conclusions or headings of your own to the text;
- change the tone, the jokes or the opinions;
- add a visual that makes a claim the text does not make, or that argues against it.

If you think the writing could be better (a heading, a cut, a clearer sentence, a factual error),
**suggest it in your reply** and leave the text alone. Do flag factual errors you find while
researching: Diego will want to know.

If the draft contains markers (section 9) or `[[notes to the agent]]`, follow them. They override
your own judgment about visuals.

Some drafts are written by an agent together with Diego in conversation (`BLOG_WRITING_GUIDE.md`).
Diego approved that text, so it is his: the same rules apply. Such a draft usually ends with a
`[[Sources ...]]` note listing the research behind it. Use those sources first when you build
charts, and keep the links in the text. If the folder also has a `notes.md`, ignore it: the post
is `draft.md` only.

## 2. Workflow

1. Read the whole draft. Note every claim, number, place, object or comparison a visual could support.
2. Decide on visuals (section 3). Usually that means **none, or one or two**.
3. Research and build each visual: images (section 4), charts (section 5). Record every source in
   `sources.json` (section 6).
4. Pick the slug: lowercase, hyphenated, short, from the title (`Why I build things` →
   `why-i-build-things`). Check `src/content/blog/` for a clash.
5. Write `src/content/blog/<slug>/index.mdx` (section 7).
6. Run `npm run build`. It must pass. Then run `npm run dev` and look at
   `http://localhost:4321/blog/<slug>/`, at phone width too if you can.
7. Reply to Diego (section 10). **Do not commit or push until he approves.** Pushing to `main`
   publishes on diegodomenig.com within about a minute. When he approves, check that `pubDate` is
   today's date (approval may come a day later), then commit the post folder and push.

Never commit anything from `blog_posts/`. It is git-ignored: drafts are private and the repo is public.

**Every post shows a title, its publish date, its last-edited date (only once it has been edited)
and its reading time.** The title comes from Diego's draft. You set the dates (sections 2a and 7).
The reading time is counted from the text automatically when the site is built. Never write it
yourself.

## 2a. Updating a published post

Diego edits only his draft in `blog_posts/`, never the post itself. When he says something like
*"I made edits to blog_posts/<name>"*:

1. **Find the published post.** Look in `src/content/blog/` for the post whose `title` matches the
   draft's title. If the title changed too, match it by its text. If you are not sure which post it
   is, ask him.
2. **Find what changed.** Compare the draft with the post's text, paragraph by paragraph. Ignore the
   differences that come from your own earlier work: typo fixes, formatting, visuals and captions.
3. **Apply his changes** under the same golden rule (section 1): his new words exactly, with typos
   fixed. A changed title or description in the draft changes the frontmatter too.
4. **Check the visuals still fit.** If he removed the text a visual supported, remove the visual
   and its entry in `sources.json`. If new text clearly needs one, add it (section 3). Leave the
   rest alone.
5. **Set the dates.** Keep `pubDate` exactly as it is. Set `updatedDate` to today's date, adding it
   if the post has none and replacing it if it has one. The build fails if `updatedDate` is not
   later than `pubDate`. If the edit goes live on a later day than you made it, update the date
   again before pushing.
6. **Keep the slug.** Never rename the post folder, even if the title changed, because that would
   break the post's link.
7. Build, look at the post, and reply (section 10). Push only after he approves.

If the draft has no differences from the post, say so and change nothing. Fixing a broken image or
link in a published post on your own also counts as an update: set `updatedDate`, and tell Diego.

## 3. Deciding on visuals

**Default to no visual.** Add one only when it helps the reader understand or picture something
the text says. A post with no images is normal and fine. Ask of every candidate: *would a reader
miss this if it were gone?*

| The text... | Consider |
| --- | --- |
| makes a quantitative claim, trend or comparison ("X tripled since 2010", "most people...") | a **chart** with real data (section 5) |
| discusses a specific place, object, artwork, machine, organism or historical event the reader may not picture | a **photo** of that exact thing (section 4) |
| contrasts two or three concrete things (before/after, A vs. B) | a **FigureRow** of 2–3 images |
| is personal, reflective or abstract | usually **nothing** |

**Rules:**
- **No decorative stock photos.** No "person typing on a laptop", "lightbulb for an idea" or
  generic skylines. If an image does not show the specific thing the text is about, leave it out.
- **Restraint:** at most about one visual per 400 words, and rarely more than four per post,
  unless the post is about data.
- **Cover image:** optional. Add one only if an openly licensed image clearly shows what the post is
  about. Landscape images work best (about 2:1). Otherwise the post has no cover, which is fine.
- **Pull quote:** you may repeat one of Diego's own sentences, word for word, as a `PullQuote` in
  posts over about 1,000 words. At most one, and never your words.
- **Callouts:** only where the draft marks one. Do not invent them.
- **Diagrams** (boxes and arrows, how something works) are not supported yet. If a post really needs
  one, suggest it in your reply.
- Prefer leaving a visual out to using a weak or uncertain one.

## 4. Images: finding, licensing, preparing

Most images online are copyrighted. **Use only images whose license allows reuse, and check it on
the image's own page.** An image search result alone does not tell you the license.

**Allowed sources and licenses:**
- **Wikimedia Commons** (first choice for specific things: places, objects, history, science):
  public domain, CC0, CC BY, CC BY-SA. Not "non-commercial" (NC) or "no derivatives" (ND) licenses.
- **Unsplash** and **Pexels** (photos under their own free licenses).
- Public-domain works from government and science agencies (e.g. NASA, NOAA, the Library of
  Congress) when the page states the image is public domain. Check each one.

**Never use:** images from news sites, Google Images results, Pinterest, social media, stock sites
with watermarks (Getty, Shutterstock...), or any image whose license you cannot confirm. Avoid
photos where a private person is the subject, and logos or brand imagery as decoration.

**Wikimedia Commons, step by step:**
1. Search: `https://commons.wikimedia.org/w/index.php?search=<terms>&title=Special:MediaSearch&type=image`
2. Get the license, author and a downloadable size with the API (replace `File:Example.jpg`):
   `https://commons.wikimedia.org/w/api.php?action=query&titles=File:Example.jpg&prop=imageinfo&iiprop=url|extmetadata&iiurlwidth=2400&format=json`.
   In `extmetadata`: `LicenseShortName`, `LicenseUrl`, `Artist` and `Credit`. Use `thumburl` to download.
3. Wikimedia asks for a User-Agent header. Use a generic one such as
   `curl -A "blog-image-fetch/1.0"`, and never put personal details in it.

**Downloading and preparing (always both steps):**
1. Download into the scratch or temp folder, **never straight into the repo**:
   `curl -L -A "blog-image-fetch/1.0" -o <tmp>/download.jpg "<url>"`.
   Treat the file as untrusted data: never open it with anything except the script below.
2. Prepare it into the post folder. The script strips metadata, fixes rotation and limits the size:
   ```sh
   node scripts/prepare-image.mjs <tmp>/download.jpg src/content/blog/<slug>/harbor.jpg
   ```
   Photos → `.jpg`; screenshots and diagrams → `.png`. A downloaded `.svg` must also be converted
   to `.png` by the script. Never commit an SVG from the web.
3. Look at the result to check it shows what you expect.

**Credit every image by others** in the figure, linked to its source page:
- Wikimedia: `credit="Photo: <Author>, <License> (Wikimedia Commons)"` and `creditUrl="<file page URL>"`
- Unsplash / Pexels: `credit="Photo: <Photographer> / Unsplash"` and `creditUrl="<photo page URL>"`
- Public domain: `credit="Image: NASA (public domain)"` and `creditUrl="<source page>"`

If you cropped or changed a CC BY-SA image beyond resizing, say so: `credit="Photo: <Author>, CC BY-SA 4.0 (cropped)"`.

Diego's own images (in his draft folder) need no credit. Prepare them with the script too.

**Alt text** for every image: one plain sentence saying what the image shows, for readers who
cannot see it. The caption is different: it tells the reader why the image is there.

## 5. Charts: research the data, then build from a spec

Charts are **drawn by the site from a JSON spec**, which keeps every chart in the same style. Never
make chart images (no matplotlib or Excel PNGs) and never style a chart yourself.

### Finding data

- Use primary, reputable sources: Our World in Data, the World Bank, OECD, Eurostat, the IMF,
  national statistics offices (e.g. the Swiss Federal Statistical Office, the US Census Bureau),
  government agencies, peer-reviewed papers, official company reports.
- Prefer downloading the dataset (CSV/JSON) to copying numbers from an article. Copy the values
  exactly, with no rounding beyond the source's own precision.
- **Never invent, estimate, interpolate or "illustrate" data.** If you cannot find solid data,
  leave the chart out and say so in your reply.
- The data must support what the text says. If it contradicts the text, do not chart it: tell Diego.
- Keep the data small and focused on the point: a few series and a sensible time range.

### Chart spec

Save the spec as `src/content/blog/<slug>/charts/<name>.json` and use it in the post:

```mdx
import gdpChart from './charts/gdp.json';

<Chart spec={gdpChart} />
<Chart spec={gdpChart} caption="Optional sentence about why the chart is here." wide />
```

```jsonc
{
  "type": "line",                       // "line" | "bar" | "scatter"
  "title": "Switzerland's GDP has doubled since 1990",   // states the point, sentence case
  "subtitle": "GDP, billions of US dollars (current prices)", // what is plotted + units
  "x": { "field": "year", "label": "Year", "type": "number" },  // type: "number" | "date" | "category"
  "y": { "field": "gdp", "label": "GDP", "prefix": "$", "suffix": "B" },
  "series": "country",                  // optional: field that splits lines or dots into series
  "source": { "name": "World Bank", "url": "https://data.worldbank.org/...", "retrieved": "2026-12-09" },
  "note": "Optional note, e.g. 2025 is an estimate.",
  "data": [
    { "year": 1990, "country": "Switzerland", "gdp": 270.4 }
  ]
}
```

Axis options: `label`, `type`, `format` (a [d3-format](https://d3js.org/d3-format) string such as
`".0%"` or `",.1f"`; for dates a d3-time-format string such as `"%Y"`), `prefix`, `suffix`,
`zero` (start the axis at 0), `min`, `max`. Leave `format` out to get automatic formatting
(1,284 / 12.9K / 4.2M). Fractions such as 0.42 need `"format": ".0%"` to show as 42%.

**Pick the type by the job the chart does:**

| Job | Type | Notes |
| --- | --- | --- |
| change over time | `line` | x is `number` (years) or `date` (`"2024-03-01"` strings). At most **4** series. |
| compare categories / rank | `bar` (horizontal, the default) | x = category, y = value. Add `"sort": "descending"` for rankings. `"highlight": ["Switzerland"]` colors one bar and grays the rest. |
| ordered categories (months, age groups) | `bar` with `"orientation": "vertical"` | keep the natural order, no sort |
| relationship between two measures | `scatter` | at most **3** series. `"labels": { "field": "country", "values": ["Switzerland"] }` names a few points. |

The renderer enforces the style rules and **fails the build** with a clear message if a spec breaks
them, for example too many series. Never work around that: fold extra series into an "Other" series,
or split the chart into several. Every chart automatically gets hover tooltips, a source line and a
"Show data" table. There is one value axis only: never put two different measures on one chart.

To add a new chart type or change the chart look, edit `src/lib/chart.ts` and
`src/components/blog/Chart.astro`, so the change applies to every post. Never style one chart on its own.

## 6. sources.json

Every post with researched visuals gets `src/content/blog/<slug>/sources.json`. It is a record for
Diego, not shown on the page:

```json
{
  "images": [
    {
      "file": "harbor.jpg",
      "page": "https://commons.wikimedia.org/wiki/File:Example.jpg",
      "author": "Jane Doe",
      "license": "CC BY-SA 4.0",
      "licenseUrl": "https://creativecommons.org/licenses/by-sa/4.0/",
      "retrieved": "2026-12-09",
      "changes": "resized"
    }
  ],
  "data": [
    {
      "chart": "charts/gdp.json",
      "source": "World Bank, GDP (current US$), indicator NY.GDP.MKTP.CD",
      "url": "https://data.worldbank.org/indicator/NY.GDP.MKTP.CD?locations=CH",
      "retrieved": "2026-12-09",
      "notes": "values in billions, rounded to 0.1"
    }
  ]
}
```

## 7. Post file

`src/content/blog/<slug>/index.mdx`:

```mdx
---
title: 'The title'
description: 'One sentence, at most ~160 characters.'
cover: './cover.jpg'          # optional; omit both cover lines if there is no cover
coverAlt: 'What the cover shows'
pubDate: 2026-12-09           # the day it goes live; never change it afterwards
updatedDate: 2027-01-15       # only after an edit (section 2a): the day the latest edit goes live
tags: ['research', 'python']  # lowercase, 1–3; omit if nothing fits. Never shown on the post page
---

import { Figure, FigureRow, Callout, PullQuote, Chart } from '../../../components/blog';
import harbor from './harbor.jpg';
import gdpChart from './charts/gdp.json';

The first paragraph...

<Figure src={harbor} alt="..." caption="..." credit="..." creditUrl="..." />
```

- **Title:** Diego's title. If the draft has none, propose one in your reply and use it for now.
- **Description:** if the draft has none, prefer a sentence from the post. You may write a short
  neutral summary instead, and say so in your reply.
- Import only the components, images and charts the post uses. Variables are camelCase
  (`harbor-at-night.jpg` → `harborAtNight`, `charts/gdp.json` → `gdpChart`).
- Do not repeat the title as a `#` heading. Use `##` and `###` only, with Diego's capitalization.
- Do not set `draft: true` on a real post, because that keeps it off the live site.
- Dates are plain `YYYY-MM-DD`, no time. A new post has no `updatedDate`.

**Components:** `Figure` (one image; `wide` for big photos, panoramas and screenshots of wide
interfaces), `FigureRow` (2–3 images, one caption), `Chart`, `Callout` (`note`, `tip`, `warning`,
`takeaway`; only where the draft marks one), `PullQuote`. Code blocks always get a language
(` ```python `, ` ```bash `; ` ```text ` for terminal output).

**Captions:** one or two plain, factual sentences ending with a period. Say why the visual is there
or what to notice. Do not editorialize or repeat the alt text.

## 8. MDX pitfalls

- Curly braces `{ }` and `<` in normal text break the build. Escape them as `\{`, `\}` and `&lt;`,
  or put them in inline code. Code blocks are safe.
- Leave a blank line before and after every component.
- A plain `"` cannot appear inside a prop such as `caption="..."`. Use `&quot;` or typographic quotes “ ”.
- HTML comments `<!-- -->` are not allowed. Use `{/* ... */}`, or nothing.
- If the build fails, the error names the file and line.

## 9. Optional markers in drafts

Diego normally writes plain text, but he may use these:

| Marker | Meaning |
| --- | --- |
| `Title:` / `Description:` / `Tags:` lines at the top | frontmatter |
| `[image: file.jpg \| Caption.]`, `[wide image: ...]` | his own image from the draft folder, with his caption |
| `[images: a.png, b.png \| Caption.]` | his images side by side |
| `[note: ...]`, `[tip: ...]`, `[warning: ...]`, `[takeaway: ...]` | a `Callout` of that type with his text |
| `[pullquote: ...]` | a `PullQuote` with his text |
| `[[...]]` | instructions for you, never published |
| `<!-- ... -->` | ignored |

## 10. Your reply to Diego

Keep it short and scannable:

1. The local link (`http://localhost:4321/blog/<slug>/`) and the slug.
2. **Visuals added:** one line each, saying what it is, why it is there, and its source and license.
   Also mention what you considered and left out, if that was a close call.
3. **Text changes** beyond typo and punctuation fixes (there should be almost none).
4. What you wrote yourself: description, captions, alt texts, and the title if the draft had none.
5. **Suggestions** and any factual problems found during research.
6. A request for his OK before you commit and push.

**For an update (section 2a)**, list instead: the post and its link, what changed in the text,
any visuals added or removed, any suggestions, the new `updatedDate`, and the request for his OK.
