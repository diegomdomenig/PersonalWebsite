import fs from 'node:fs';
import path from 'node:path';
import { getCollection, type CollectionEntry } from 'astro:content';

export function formatDate(date: Date) {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

/** True once public/resume.pdf exists; the Resume links appear automatically. */
export const hasResume = fs.existsSync(path.join(process.cwd(), 'public', 'resume.pdf'));

/** Published blog posts, newest first. Drafts show up in `npm run dev` only. */
export async function getPosts() {
  const posts = await getCollection('blog', ({ data }) => import.meta.env.DEV || !data.draft);
  return posts.sort((a, b) => b.data.pubDate.valueOf() - a.data.pubDate.valueOf());
}

/** Published projects, newest first. Drafts show up in `npm run dev` only. */
export async function getProjects() {
  const projects = await getCollection('projects', ({ data }) => import.meta.env.DEV || !data.draft);
  return projects.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

/** Published papers, newest first. Drafts show up in `npm run dev` only. */
export async function getPapers() {
  const papers = await getCollection('papers', ({ data }) => import.meta.env.DEV || !data.draft);
  return papers.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export const PAPER_STATUS: Record<CollectionEntry<'papers'>['data']['status'], string> = {
  'in-progress': 'In progress',
  preprint: 'Preprint',
  'under-review': 'Under review',
  published: 'Published',
};
