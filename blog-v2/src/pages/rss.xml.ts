import rss from "@astrojs/rss"
import { getExcerpt, getPosts, postUrl, SITE } from "@lib/posts"

export async function GET(context: { site?: URL }) {
  const posts = await getPosts()

  return rss({
    title: SITE.title,
    description: SITE.description,
    site: context.site ?? SITE.url,
    items: posts.slice(0, 50).map((post) => ({
      title: post.data.title,
      description: getExcerpt(post),
      pubDate: post.data.date,
      link: postUrl(post),
    })),
  })
}

