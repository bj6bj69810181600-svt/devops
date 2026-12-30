import { readFileSync } from "node:fs"
import type { QuartzComponentProps } from "../components/types"
import topics from "./topics.json"
import { scenery, cover } from "./art"

const escape = (value: unknown) =>
  String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;")
const asset = (name: string) => readFileSync("quartz/a3/" + name, "utf8")

// Only index files that passed Quartz's public filters. Optional presentation
// metadata is keyed by the canonical slug, never by the current list position.
export function renderHome({ allFiles, fileData }: QuartzComponentProps) {
  const linked: string[] = fileData.links ?? []
  const rows = allFiles
    .flatMap((f) => {
      const slug = String(f.slug ?? "")
      if (
        !slug ||
        slug === "index" ||
        /\/index$/.test(slug) ||
        !f.frontmatter ||
        f.frontmatter.draft ||
        slug.startsWith("tags/")
      )
        return []
      if (!/^(kb|posts)\//.test(slug) && !linked.includes(slug)) return []
      const meta = topics[slug as keyof typeof topics]
      const title = String(f.frontmatter.title ?? slug)
      const short = meta?.short ?? f.frontmatter.shortTitle ?? title
      const summary = meta?.summary ?? f.frontmatter.description ?? ""
      const category = String(
        meta?.category ??
          f.frontmatter.category ??
          (slug.startsWith("kb/") ? slug.split("/")[1] : "其他"),
      )
      const date = String(f.frontmatter.date ?? f.dates?.created?.toISOString() ?? "").slice(0, 10)
      const pos = linked.indexOf(slug)
      const href = "./" + slug.split("/").map(encodeURIComponent).join("/")
      return [{ title, short, summary, category, date, href, meta, pos: pos < 0 ? 9999 : pos }]
    })
    .sort((a, b) => b.date.localeCompare(a.date) || a.pos - b.pos || a.href.localeCompare(b.href))
  const tabs = ["", ...new Set(rows.map((r) => r.category))]
    .map(
      (cat, i) =>
        `<button data-category="${escape(cat)}" aria-pressed="${i === 0}" class="${i ? "" : "on"}">${escape(cat || "全部文章")}<span>${cat ? rows.filter((r) => r.category === cat).length : rows.length}</span></button>`,
    )
    .join("")
  const items = rows
    .map(
      (r, i) =>
        `<a class="item" href="${r.href}" data-category="${escape(r.category)}" data-order="${r.meta?.rank ?? 100 + i}" data-title="${escape(r.title)}">${cover(r.meta?.icon ?? 8)}<div class="copy"><h3>${escape(r.short)}</h3><p>${escape(r.summary)}</p></div><div class="meta"><strong>${escape(r.category)}</strong><time>${escape(r.date.replaceAll("-", "."))}</time></div></a>`,
    )
    .join("")
  const route = rows
    .filter((r) => r.category === "Docker")
    .sort((a, b) => (a.meta?.rank ?? 999) - (b.meta?.rank ?? 999))
    .map(
      (r, i) =>
        `<a href="${r.href}"><b>${String(i + 1).padStart(2, "0")}</b>${escape(r.meta?.label ?? r.short)}</a>`,
    )
    .join("")
  const parts: Record<string, string> = {
    tabs,
    items,
    route,
    scene: scenery(),
    css: asset("home.css"),
    js: asset("controls.js"),
  }
  return asset("shell.html").replace(/@@(\w+)@@/g, (_, key) => parts[key])
}
