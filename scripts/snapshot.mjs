// Snapshot GitHub data for the static site, so visitors never hit the
// anonymous API rate limit. Runs in CI with GITHUB_TOKEN (5000 req/h).
// Writes ./data.json with { updated, repos }. Contributions are not here on
// purpose — the page fetches them live; see the note near the end.

import { writeFile, readFile } from 'node:fs/promises';

const LOGIN = process.env.LOGIN || 'syn7xx';
// The Pages site's own repository (`<login>.github.io`) is excluded from the
// snapshot: every snapshot commit bumps its `pushed_at`, so listing it fed the
// next run a "changed" repo and the daily job committed forever.
const SITE_REPO = process.env.SITE_REPO || `${LOGIN}.github.io`;
const TOKEN = process.env.GH_TOKEN || process.env.GITHUB_TOKEN || '';
const H = {
  'Accept': 'application/vnd.github+json',
  'User-Agent': 'syn7xx-site-snapshot',
  ...(TOKEN ? { 'Authorization': `Bearer ${TOKEN}` } : {}),
};

async function gh(path) {
  const res = await fetch(`https://api.github.com${path}`, { headers: H });
  if (!res.ok) throw new Error(`${path} → HTTP ${res.status}`);
  return res.json();
}

async function getRepos() {
  const data = await gh(`/users/${LOGIN}/repos?sort=pushed&per_page=100&type=owner`);
  return data
    .filter(r => !r.fork)
    // Drop the site's own repo — it is not content, and its `pushed_at` moves on
    // every snapshot commit, which would make this job commit again every day.
    .filter(r => r.name !== SITE_REPO)
    .sort((a, b) => new Date(b.pushed_at) - new Date(a.pushed_at))
    .slice(0, 6)
    .map(r => ({
      name: r.name,
      description: r.description,
      language: r.language,
      html_url: r.html_url,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      created_at: r.created_at,
      pushed_at: r.pushed_at,
      id: r.id,
    }));
}

// Contributions are deliberately not snapshotted. A rolling year of activity
// differs every midnight (one day arrives, the oldest drops off), so committing
// it meant a new data.json every single day, forever. The burial ground is
// fetched live in the browser instead, and repos are what changes here.

const repos = await getRepos();

const out = {
  updated: new Date().toISOString(),
  repos,
};

const dest = new URL('../data.json', import.meta.url);
const next = JSON.stringify(out, null, 2) + '\n';

// Only rewrite (and bump `updated`) when the actual data changed, so an
// unchanged snapshot produces an identical file and CI won't commit forever.
let prev = '';
try { prev = await readFile(dest, 'utf8'); } catch {}
let prevData = null;
try { prevData = JSON.parse(prev); } catch {}
const sameData = prevData &&
  JSON.stringify(prevData.repos) === JSON.stringify(repos);

if (sameData) {
  console.log('no data change — leaving data.json untouched');
} else {
  await writeFile(dest, next);
  console.log(`wrote data.json — ${repos.length} repos`);
}
