import { defineConfig } from "astro/config"
import mdx from "@astrojs/mdx"
import sitemap from "@astrojs/sitemap"

export default defineConfig({
  site: "https://jaehyojjang.dev",
  trailingSlash: "always",
  integrations: [mdx(), sitemap()],
  markdown: {
    syntaxHighlight: "shiki",
    shikiConfig: {
      theme: "css-variables",
      langAlias: {
        conf: "shellscript",
        config: "shellscript",
        env: "dotenv",
        init: "ini",
        shlel: "shellscript",
      },
    },
  },
})
