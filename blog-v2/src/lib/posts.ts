import { getCollection, type CollectionEntry } from "astro:content"
import type { LearningPath } from "@data/learning-paths"

export type BlogPost = CollectionEntry<"blog">

export const SITE = {
  title: "Hyo Labs",
  description: "인프라, 리눅스, 네트워크, 컨테이너 운영 기록",
  url: "https://jaehyojjang.dev",
  author: "JaehyoJJAng",
}

const koreanCollator = new Intl.Collator("ko-KR")

type TagAliasGroup = {
  canonical: string
  aliases: string[]
}

const tagAliasGroups: TagAliasGroup[] = [
  {
    canonical: "쿠버네티스",
    aliases: ["k8s", "kubernetes", "쿠버네티스"],
  },
  {
    canonical: "Docker",
    aliases: ["docker", "도커"],
  },
  {
    canonical: "Docker Compose",
    aliases: ["docker compose", "docker-compose", "docker_compose", "도커 컴포즈", "도커컴포즈"],
  },
  {
    canonical: "Docker Swarm",
    aliases: ["docker swarm", "docker-swarm", "도커 스웜", "도커스웜"],
  },
  {
    canonical: "GitHub Actions",
    aliases: ["github action", "github actions", "github-action", "github-actions", "githubactions"],
  },
  {
    canonical: "CI/CD",
    aliases: ["ci/cd", "cicd", "ci cd"],
  },
  {
    canonical: "Shell Script",
    aliases: ["shell script", "shell-script", "shellscript", "쉘 스크립트", "셸 스크립트"],
  },
  {
    canonical: "Python",
    aliases: ["python", "파이썬"],
  },
  {
    canonical: "Linux",
    aliases: ["linux", "리눅스"],
  },
  {
    canonical: "Rocky Linux",
    aliases: ["rocky", "rocky linux", "rockylinux"],
  },
  {
    canonical: "Ubuntu",
    aliases: ["ubuntu", "우분투"],
  },
]

export function normalizeTagKey(value: string) {
  return value
    .trim()
    .normalize("NFKC")
    .replace(/^#+/, "")
    .toLowerCase()
    .replace(/[._/\\-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

const tagAliases = new Map(
  tagAliasGroups.flatMap((group) =>
    [group.canonical, ...group.aliases].map((tag) => [normalizeTagKey(tag), group.canonical] as const),
  ),
)

export function canonicalTag(value: string) {
  const trimmed = value.trim()
  if (!trimmed) return ""
  return tagAliases.get(normalizeTagKey(trimmed)) ?? trimmed
}

export function getCanonicalTags(post: BlogPost) {
  const tags: string[] = []
  const seen = new Set<string>()

  for (const tag of post.data.tags) {
    const canonical = canonicalTag(tag)
    const key = normalizeTagKey(canonical)
    if (!canonical || seen.has(key)) continue

    seen.add(key)
    tags.push(canonical)
  }

  return tags
}

export async function getPosts() {
  const posts = await getCollection("blog", ({ data }) => data.draft !== true)
  return posts.sort((a, b) => {
    const dateDiff = b.data.date.valueOf() - a.data.date.valueOf()
    if (dateDiff !== 0) return dateDiff
    return koreanCollator.compare(a.data.title, b.data.title)
  })
}

export function toPostSlug(id: string) {
  return id.replace(/\/index$/, "").replace(/^\/+|\/+$/g, "")
}

export function postUrl(post: BlogPost) {
  return `/${toPostSlug(post.id)}/`
}

export function collectionSlug(value: string) {
  const slug = value
    .trim()
    .normalize("NFKC")
    .replace(/\*/g, "star")
    .replace(/[\\/]+/g, "-")
    .replace(/&/g, "and")
    .replace(/[?#%]+/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "")

  return slug || "untitled"
}

export function collectionUrl(type: "categories" | "sections" | "tags", value: string) {
  return `/${type}/${collectionSlug(value)}/`
}

export function formatDate(date?: Date) {
  if (!date) return ""
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date)
}

function normalizeExcerptText(value: string) {
  return value
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/~~~[\s\S]*?~~~/g, " ")
    .replace(/!\[[^\]]*]\([^)]*\)/g, " ")
    .replace(/\[([^\]]+)]\([^)]*\)/g, "$1")
    .replace(/<\/?[A-Za-z][^>\n]*(?:>|$)/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/^[\s#>*+-]+/gm, " ")
    .replace(/[`*_~|]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
}

export function getExcerpt(post: BlogPost, limit = 130) {
  const source = post.data.description?.trim() || post.body || ""
  const normalized = normalizeExcerptText(source)

  return normalized.length > limit ? `${normalized.slice(0, limit).trimEnd()}...` : normalized
}

export function estimateReadingMinutes(post: BlogPost) {
  const text = `${post.data.title} ${post.data.description ?? ""} ${post.body ?? ""}`
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/\s+/g, " ")
    .trim()
  const words = text ? text.split(/\s+/).length : 0
  return Math.max(1, Math.ceil(words / 260))
}

export function isOldPost(post: BlogPost) {
  const baseDate = post.data.verifiedDate ?? post.data.updatedDate ?? post.data.date
  const ageMs = Date.now() - baseDate.valueOf()
  return ageMs > 1000 * 60 * 60 * 24 * 730
}

export function countBy(posts: BlogPost[], selector: (post: BlogPost) => string | string[]) {
  const counts = new Map<string, number>()

  for (const post of posts) {
    const values = selector(post)
    const items = Array.isArray(values) ? values : [values]
    const seen = new Set<string>()

    for (const item of items) {
      const key = item.trim()
      const normalizedKey = normalizeTagKey(key)
      if (!key || !normalizedKey || seen.has(normalizedKey)) continue

      seen.add(normalizedKey)
      counts.set(key, (counts.get(key) ?? 0) + 1)
    }
  }

  return Array.from(counts.entries())
    .map(([value, count]) => ({ value, count }))
    .sort((a, b) => b.count - a.count || koreanCollator.compare(a.value, b.value))
}

export function getSections(posts: BlogPost[]) {
  return countBy(posts, (post) => post.data.section)
}

export function getCategories(posts: BlogPost[]) {
  return countBy(posts, (post) => post.data.category)
}

export function getTags(posts: BlogPost[]) {
  return countBy(posts, getCanonicalTags)
}

export function getRelatedPosts(current: BlogPost, posts: BlogPost[], limit = 4) {
  const currentTags = new Set(getCanonicalTags(current).map(normalizeTagKey))

  return posts
    .filter((post) => post.id !== current.id)
    .map((post) => {
      const tagScore =
        getCanonicalTags(post).filter((tag) => currentTags.has(normalizeTagKey(tag))).length * 4
      const categoryScore = post.data.category === current.data.category ? 2 : 0
      const sectionScore = post.data.section === current.data.section ? 1 : 0
      const seriesScore = post.data.series && post.data.series === current.data.series ? 6 : 0

      return { post, score: seriesScore + tagScore + categoryScore + sectionScore }
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || b.post.data.date.valueOf() - a.post.data.date.valueOf())
    .slice(0, limit)
    .map(({ post }) => post)
}

export function matchesLearningPath(post: BlogPost, path: LearningPath) {
  const categoryMatched = path.categories?.includes(post.data.category) ?? false
  const sectionMatched = path.sections?.includes(post.data.section) ?? false
  const tagSet = new Set(getCanonicalTags(post).map(normalizeTagKey))
  const tagMatched = path.tags?.some((tag) => tagSet.has(normalizeTagKey(tag))) ?? false

  return categoryMatched || sectionMatched || tagMatched
}
