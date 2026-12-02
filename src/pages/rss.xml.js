import { SITE_DESCRIPTION, SITE_TITLE } from '../consts';
import { feed } from '../feed';
import { getPosts } from '../posts';

export async function GET(context) {
	return feed(context, await getPosts(), SITE_TITLE, SITE_DESCRIPTION);
}
