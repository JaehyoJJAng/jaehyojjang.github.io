# Hyo Labs Blog V2 Memory

## Objective

Build a new, independently maintainable blog platform that improves discoverability, readability, and long-term operation beyond the current Gatsby blog.

## Direction

- Use a new project directory: `blog-v2`.
- Keep the existing Gatsby blog untouched while the new version is developed.
- Prefer Astro for the new implementation because the blog is Markdown-heavy, mostly static, and performance/readability oriented.
- Reuse the existing Markdown content from `../content/blog` during migration instead of copying hundreds of posts into the new project immediately.
- Preserve existing post URLs where practical, because the current Gatsby slugs are already indexed and shared.

## Core Features

- Full-text search over titles, body content, categories, sections, and tags.
- Category, section, and tag indexes with cleaner URL structure.
- Learning paths for related posts that should be read in sequence.
- Troubleshooting index focused on symptom, keyword, category, and latest update.
- Article metadata at the top of each post:
  - author
  - published date
  - updated date
  - last verified date
  - category
  - section
  - tags
  - difficulty
  - expected duration
  - tested environment
- Old-post warning when a technical article has not been verified recently.
- Better code block UX:
  - copy button
  - readable line height
  - horizontal scrolling
  - clear inline-code styling
- Better table of contents:
  - sticky desktop TOC
  - mobile-friendly TOC
  - active heading highlight
- Related posts based on shared tags and category.
- RSS, sitemap, canonical metadata, and `BlogPosting` structured data.
- Performance baseline around static rendering, minimal client JavaScript, and stable layout.

## Frontmatter Migration Plan

Existing fields are retained:

- `title`
- `date`
- `description`
- `section`
- `category`
- `tags`
- `thumbnailImg`

New optional fields can be added gradually:

- `updatedDate`
- `verifiedDate`
- `difficulty`
- `duration`
- `environment`
- `series`
- `order`
- `draft`

## Initial Implementation Notes

- Search is planned through Pagefind after static build.
- Posts are loaded through Astro content collections with a glob loader targeting `../content/blog`.
- The first implementation should avoid changing existing Markdown files unless a compatibility issue is found.
- Any URL or slug changes must be handled deliberately with redirects or compatibility routes.

