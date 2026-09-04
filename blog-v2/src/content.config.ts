import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"
import { z } from "astro/zod"

const listOfStrings = z
  .union([z.array(z.string()), z.string(), z.null()])
  .optional()
  .transform((value) => {
    if (Array.isArray(value)) return value.filter(Boolean)
    if (typeof value === "string" && value.trim()) return [value.trim()]
    return []
  })

const nullableString = z
  .string()
  .nullable()
  .optional()
  .transform((value) => value ?? "")

const blog = defineCollection({
  loader: glob({
    pattern: "**/*.{md,mdx}",
    base: "../content/blog",
  }),
  schema: z.object({
    title: z.string(),
    date: z.coerce.date(),
    description: nullableString,
    section: nullableString.transform((value) => value || "지식 공유"),
    category: nullableString.transform((value) => value || "ETC"),
    tags: listOfStrings,
    thumbnailImg: nullableString,
    updatedDate: z.coerce.date().optional(),
    verifiedDate: z.coerce.date().optional(),
    difficulty: z.enum(["입문", "초급", "중급", "고급"]).optional(),
    duration: nullableString,
    environment: listOfStrings,
    series: nullableString,
    order: z.number().optional(),
    draft: z.boolean().optional().default(false),
  }),
})

export const collections = { blog }

