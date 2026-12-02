import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { postUrl, type Post } from './posts';

// One RSS shape for the site feed and the per-tag feeds.
export const feed = (context: APIContext, posts: Post[], title: string, description: string) =>
	rss({
		title,
		description,
		site: context.site!,
		// Browsers render the feed through this stylesheet instead of showing raw XML.
		stylesheet: '/rss.xsl',
		items: posts.map((post) => ({
			title: post.data.title,
			description: post.data.description,
			pubDate: post.data.pubDate,
			categories: post.data.tags,
			// Full text, so feed readers and agents get the essay, not just the summary.
			content: post.rendered?.html,
			link: postUrl(post),
		})),
	});
