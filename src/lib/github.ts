// Last-commit dates for project pages, fetched from the public GitHub API when the site is built.
// The page also refreshes the date in the visitor's browser (see src/pages/projects/[...id].astro),
// so it stays current between builds. If GitHub cannot be reached, the date is simply left out.

const cache = new Map<string, Promise<string | undefined>>();

/** "owner/name" from a GitHub URL such as https://github.com/owner/name, or undefined. */
export function repoSlug(url: string | undefined) {
  const m = url?.match(/^https:\/\/github\.com\/([\w.-]+\/[\w.-]+?)(?:\.git)?\/?$/);
  return m?.[1];
}

/** ISO date of the latest commit on the default branch, or undefined if it cannot be fetched. */
export function lastCommit(repoUrl: string | undefined): Promise<string | undefined> {
  const slug = repoSlug(repoUrl);
  if (!slug) return Promise.resolve(undefined);
  if (!cache.has(slug)) cache.set(slug, fetchLastCommit(slug));
  return cache.get(slug)!;
}

async function fetchLastCommit(slug: string) {
  try {
    const headers: Record<string, string> = {
      Accept: 'application/vnd.github+json',
      'User-Agent': 'site-build',
    };
    // Optional: a token in the build environment raises GitHub's rate limit. Never commit one.
    if (process.env.GITHUB_TOKEN) headers.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
    const res = await fetch(`https://api.github.com/repos/${slug}/commits?per_page=1`, {
      headers,
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) {
      console.warn(`[github] last commit for ${slug}: HTTP ${res.status}, left out`);
      return undefined;
    }
    const [commit] = await res.json();
    return commit?.commit?.committer?.date as string | undefined;
  } catch (err) {
    console.warn(`[github] last commit for ${slug}: ${(err as Error).message}, left out`);
    return undefined;
  }
}
