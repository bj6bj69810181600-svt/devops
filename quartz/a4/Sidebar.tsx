import { readFileSync } from "node:fs"
import type { QuartzComponentProps } from "../components/types"
import { pathToRoot, resolveRelative } from "../util/path"
import topics from "../a3/topics.json"

const script = readFileSync("quartz/a4/sidebar.js", "utf8")
// Keep the homepage route labels unchanged where A4 uses a more specific name.
const sidebarLabels: Record<string, string> = {
  "kb/docker/dockerfile-and-build-cache": "Dockerfile 與快取",
  "kb/docker/docker-registry-and-image-delivery": "Registry 映像交付",
  "posts/git-7-steps-and-glossary": "Git 上傳七步驟",
  "posts/git-upload-workflow": "首次推送到 GitHub",
}
const paths = {
  home: "M3 10l9-7 9 7v10h-6v-7H9v7H3Z",
  layers: "M2 7l10-5 10 5-10 5ZM2 12l10 5 10-5M2 17l10 5 10-5",
  branch:
    "M7 4v13M7 13c0-4 10 0 10-7M10 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0M20 4a3 3 0 1 1-6 0 3 3 0 1 1 6 0",
  user: "M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21a8 7 0 0 1 16 0",
  code: "m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16",
  menu: "M3 6h18M3 12h18M3 18h18",
  close: "M5 5l14 14M5 19L19 5",
  arrow: "M9 6l6 6-6 6",
}
function icon(name: keyof typeof paths) {
  return (
    <svg
      aria-hidden="true"
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      stroke-width="1.7"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path d={paths[name]} />
    </svg>
  )
}
export function SidebarBrand({ fileData }: QuartzComponentProps) {
  return (
    <div class="a4-head">
      <button
        type="button"
        id="a4-open"
        aria-label="開啟文章選單"
        aria-controls="a4-drawer"
        aria-expanded="false"
        aria-haspopup="dialog"
      >
        {icon("menu")}
      </button>
      <a href={pathToRoot(fileData.slug!) + "/"} aria-label="yenju的網工班學習部落格首頁">
        <svg width="28" height="30" viewBox="0 0 36 39" aria-hidden="true">
          <path fill="#0a978d" d="m1 10 17-9 17 9-17 9Z" />
          <path fill="#56cdb4" d="m1 15 17 9 17-9v6l-17 9L1 21Z" />
          <path fill="currentColor" d="m1 25 17 9 17-9v4l-17 9L1 29Z" />
        </svg>
        <span>
          yenju<em>.</em>
        </span>
      </a>
      <small>網工班學習部落格</small>
    </div>
  )
}
export function TopicNavigation({ fileData, allFiles }: QuartzComponentProps) {
  const here = fileData.slug!
  const linked: string[] = allFiles.find((f) => f.slug === "index")?.links ?? []
  const rows = allFiles
    .flatMap((f) => {
      const slug = f.slug,
        fm = f.frontmatter
      if (
        !slug ||
        !fm ||
        fm.draft ||
        slug === "index" ||
        slug.endsWith("/index") ||
        slug.startsWith("tags/") ||
        (!/^(kb|posts)\//.test(slug) && !linked.includes(slug))
      )
        return []
      const topic = topics[slug as keyof typeof topics]
      const category =
        String(
          fm.category ?? topic?.category ?? (slug.startsWith("kb/") ? slug.split("/")[1] : "其他"),
        ).trim() || "其他"
      const rank = Number(fm.learningOrder ?? topic?.rank)
      const label =
        String(
          fm.sidebarTitle ??
            sidebarLabels[slug] ??
            topic?.label ??
            fm.shortTitle ??
            fm.title ??
            slug,
        ).trim() || String(fm.title)
      return [
        {
          slug,
          category,
          label,
          rank: Number.isFinite(rank) ? rank : Infinity,
          date: String(fm.date ?? ""),
        },
      ]
    })
    .sort((a, b) => a.rank - b.rank || a.date.localeCompare(b.date) || a.slug.localeCompare(b.slug))
  const groups = [...new Set(rows.map((row) => row.category))].sort((a, b) =>
    a.localeCompare(b, "zh-TW"),
  )
  const about = allFiles.find((f) => f.slug === "關於我" && !f.frontmatter?.draft)
  return (
    <>
      <div id="a4-slot">
        <nav id="a4-nav" aria-label="學習筆記導覽">
          <a class="a4-line" href={pathToRoot(here) + "/"}>
            {icon("home")}首頁
          </a>
          <div class="a4-label">學習筆記</div>
          {groups.map((group) => {
            const items = rows.filter((row) => row.category === group)
            return (
              <details name="a4-topics" open={items.some((row) => row.slug === here)}>
                <summary class="a4-line">
                  {icon(group === "Git" ? "branch" : "layers")}
                  {group}
                  <small>{items.length}</small>
                  {icon("arrow")}
                </summary>
                {items.map((row, i) => (
                  <a
                    class="a4-row"
                    href={resolveRelative(here, row.slug)}
                    aria-current={row.slug === here ? "page" : undefined}
                  >
                    <span>{String(i + 1).padStart(2, "0")}</span>
                    <span title={row.label}>{row.label}</span>
                  </a>
                ))}
              </details>
            )
          })}
          <div class="a4-label">其他</div>
          {about?.slug && (
            <a
              class="a4-line"
              href={resolveRelative(here, about.slug)}
              aria-current={here === about.slug ? "page" : undefined}
            >
              {icon("user")}關於我
            </a>
          )}
          <a
            class="a4-line"
            href="https://github.com/bj6bj69810181600-svt/devops"
            target="_blank"
            rel="noopener noreferrer"
          >
            {icon("code")}GitHub <small>↗</small>
          </a>
        </nav>
      </div>
      <dialog id="a4-drawer" aria-label="文章選單">
        <div class="a4-bar">
          yenju 的網工班學習部落格
          <button type="button" aria-label="關閉文章選單">
            {icon("close")}
          </button>
        </div>
      </dialog>
      <script dangerouslySetInnerHTML={{ __html: script }} />
    </>
  )
}
