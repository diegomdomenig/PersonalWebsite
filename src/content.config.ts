import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Blog posts: src/content/blog/<slug>/index.mdx (images live in the same folder).
// See BLOG_GUIDE.md for how posts are written.
const blog = defineCollection({
  loader: glob({ base: './src/content/blog', pattern: '**/*.{md,mdx}' }),
  schema: ({ image }) => z
    .object({
      title: z.string(),
      description: z.string(), // one-sentence summary: shown under the title, in lists and link previews
      cover: image().optional(), // e.g. './cover.jpg', shown at the top of the post and as a thumbnail
      coverAlt: z.string().optional(),
      pubDate: z.coerce.date(), // the day the post first went live; never changes
      updatedDate: z.coerce.date().optional(), // the day of the latest edit that went live
      tags: z.array(z.string()).default([]),
      draft: z.boolean().default(false),
    })
    .refine((d) => !d.updatedDate || d.updatedDate > d.pubDate, {
      message: 'updatedDate must be later than pubDate (pubDate never changes when a post is edited)',
      path: ['updatedDate'],
    }),
});

// Projects: one Markdown file per project in src/content/projects/
const projects = defineCollection({
  loader: glob({ base: './src/content/projects', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    date: z.coerce.date(),
    repo: z.string().url().optional(), // GitHub link
    url: z.string().url().optional(), // live demo link
    tags: z.array(z.string()).default([]),
    featured: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

// Papers: one Markdown file per paper in src/content/papers/
// The Markdown body is shown on the paper's page (e.g. a longer summary or notes).
const papers = defineCollection({
  loader: glob({ base: './src/content/papers', pattern: '**/*.{md,mdx}' }),
  schema: z.object({
    title: z.string(),
    authors: z.array(z.string()).default(['Diego Domenig']),
    abstract: z.string(),
    date: z.coerce.date(),
    status: z.enum(['in-progress', 'preprint', 'under-review', 'published']).default('in-progress'),
    venue: z.string().optional(), // journal / conference, once there is one
    pdf: z.string().optional(), // e.g. '/papers/my-paper.pdf' (file in public/papers/) or a full URL
    url: z.string().url().optional(), // external page: arXiv, DOI, etc.
    project: reference('projects').optional(), // file name (without .md) of the related project
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
  }),
});

export const collections = { blog, projects, papers };
