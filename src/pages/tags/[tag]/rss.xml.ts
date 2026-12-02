// A feed per tag, e.g. /tags/django/rss.xml for the Django Community aggregator, which takes Django-only feeds.
import type { APIRoute, GetStaticPaths } from 'astro';
import { SITE_TITLE } from '../../../consts';
import { feed } from '../../../feed';
import { getPosts, postsTagged, tagLabel, tagsOf } from '../../../posts';

export const getStaticPaths = (async () => {
	const all = await getPosts();
	return tagsOf(all).map((tag) => ({ params: { tag }, props: { posts: postsTagged(all, tag) } }));
}) satisfies GetStaticPaths;

export const GET: APIRoute = (context) => {
	const label = tagLabel(context.params.tag!);
	return feed(context, context.props.posts, `${SITE_TITLE}: ${label}`, `Essays tagged ${label}.`);
};
