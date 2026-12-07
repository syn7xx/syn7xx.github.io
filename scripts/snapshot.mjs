// Snapshot GitHub data for the static site, so visitors never hit the
// anonymous API rate limit. Runs in CI with GITHUB_TOKEN (5000 req/h).
// Writes ./data.json with { updated, repos, contributions }.

import { writeFile, readFile } from 'node:fs/promises';

const LOGIN = process.env.LOGIN || 'syn7xx';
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

// GitHub's own contribution calendar isn't in the REST API, so use the public
// jogruber mirror (no auth, generous limits) for the streak squares. If it
// fails, keep an empty list — the page degrades gracefully.
async function getContributions() {
  try {
    const res = await fetch(`https://github-contributions-api.jogruber.de/v4/${LOGIN}?y=last`);
    if (!res.ok) throw new Error('HTTP ' + res.status);
    const d = await res.json();
    const list = d.contributions || [];
    return list.map(c => ({ date: c.date, count: c.count || 0 }));
  } catch (e) {
    console.warn('contributions failed:', e.message);
    return [];
  }
}

const [repos, contributions] = await Promise.all([getRepos(), getContributions()]);

const out = {
  updated: new Date().toISOString(),
  repos,
  contributions,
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
  JSON.stringify({ repos: prevData.repos, contributions: prevData.contributions }) ===
  JSON.stringify({ repos, contributions });

if (sameData) {
  console.log('no data change — leaving data.json untouched');
} else {
  await writeFile(dest, next);
  console.log(`wrote data.json — ${repos.length} repos, ${contributions.length} days`);
}
