// Cross-post a blog post to dev.to with rel=canonical pointing at the live site.
// Usage: node .claude/skills/publish-article/devto.mjs <slug> [--tags a,b,c,d] [--dry-run] [--no-wait]
// Waits until the post is live, then creates the dev.to article or updates the one with the same canonical_url.
import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

const SITE = 'https://serhiisoldatov.dev';
const API = 'https://dev.to/api';
const WAIT_MS = 10 * 60_000;
const POLL_MS = 15_000;

const args = process.argv.slice(2);
const slug = args.find((a) => !a.startsWith('--') && args[args.indexOf(a) - 1] !== '--tags');
const flag = (name) => args.includes(`--${name}`);
const tagArg = args.includes('--tags') ? args[args.indexOf('--tags') + 1] : undefined;
if (!slug) fail('usage: devto.mjs <slug> [--tags a,b,c,d] [--dry-run] [--no-wait]');

try {
	process.loadEnvFile('.env');
} catch {}
const key = process.env.DEV_TO_API_KEY;
if (!key) fail('DEV_TO_API_KEY is not set in .env');

const source = readFileSync(`src/content/blog/${slug}/index.md`, 'utf8');
const match = source.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
if (!match) fail('no front matter found');
const data = parse(match[1]);
const url = `${SITE}/blog/${slug}/`;

const relativeImages = [...match[2].matchAll(/!\[[^\]]*\]\((?!https?:)([^)\s]+)/g)].map((m) => m[1]);
if (relativeImages.length) fail(`relative images need absolute URLs first: ${relativeImages.join(', ')}`);

// dev.to renders a single newline as <br>; join hard-wrapped lines outside code fences.
const BLOCK_START = /^\s*([-*+]\s|\d+\.\s|#|>|\||```|$)/;
function unwrap(md) {
	const out = [];
	let fenced = false;
	for (const line of md.split('\n')) {
		const prev = out.at(-1);
		if (/^\s*```/.test(line)) fenced = !fenced;
		else if (!fenced && prev && !/^\s*(#|\||```)/.test(prev) && !BLOCK_START.test(line)) {
			out[out.length - 1] = `${prev} ${line.trim()}`;
			continue;
		}
		out.push(line);
	}
	return out.join('\n');
}

// Site-relative links (/blog/x/) would point at dev.to; make them absolute.
const body =
	unwrap(match[2])
		.replace(/\]\((\/[^)\s]*)\)/g, (_, path) => `](${SITE}${path})`)
		.trim() + `\n\n---\n\n*Originally published at [serhiisoldatov.dev](${url}).*\n`;

// dev.to tags: at most 4, lowercase letters and digits only.
const tags = (tagArg ? tagArg.split(',') : data.tags)
	.map((t) => t.toLowerCase().replace(/[^a-z0-9]/g, ''))
	.filter(Boolean)
	.slice(0, 4);

const article = {
	title: data.title,
	description: data.description,
	body_markdown: body,
	canonical_url: url,
	main_image: `${SITE}/og/blog/${slug}.jpg`,
	tags,
	published: true,
};

const headers = {
	'api-key': key,
	'Content-Type': 'application/json',
	Accept: 'application/vnd.forem.api-v1+json',
	'User-Agent': 'blog-publisher',
};
const api = async (path, init = {}) => {
	const res = await fetch(`${API}${path}`, { headers, ...init });
	const text = await res.text();
	if (!res.ok) fail(`${init.method ?? 'GET'} ${path}: ${res.status} ${text}`);
	return JSON.parse(text);
};

const me = await api('/users/me');
const mine = await api('/articles/me/all?per_page=1000');
const existing = mine.find((a) => a.canonical_url?.replace(/\/?$/, '/') === url);

if (flag('dry-run')) {
	console.log(
		JSON.stringify(
			{
				user: me.username,
				action: existing ? `update ${existing.id}` : 'create',
				...article,
				body_markdown: `${body.length} chars`,
			},
			null,
			2,
		),
	);
	process.exit(0);
}

if (!flag('no-wait')) await waitForLive();

const result = existing
	? await api(`/articles/${existing.id}`, { method: 'PUT', body: JSON.stringify({ article }) })
	: await api('/articles', { method: 'POST', body: JSON.stringify({ article }) });
console.log(`${existing ? 'updated' : 'created'}: ${result.url}`);

async function waitForLive() {
	const deadline = Date.now() + WAIT_MS;
	while (Date.now() < deadline) {
		const res = await fetch(url).catch(() => null);
		const html = res?.ok ? await res.text() : '';
		if (html.includes(`<link rel="canonical" href="${url}"`)) return console.log(`live: ${url}`);
		console.log(`not live yet (${res?.status ?? 'no response'}), retrying in ${POLL_MS / 1000}s`);
		await new Promise((r) => setTimeout(r, POLL_MS));
	}
	fail(`${url} is still not live after ${WAIT_MS / 60_000} minutes; check the Cloudflare deploy`);
}

function fail(message) {
	console.error(message);
	process.exit(1);
}
