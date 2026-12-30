;(() => {
  const get = (s) => document.querySelector(s)
  const items = get("#items"),
    rows = [...items.children],
    tabs = [...document.querySelectorAll(".tabs button")]
  const input = get("input"),
    sort = get("select"),
    density = get("#density")
  let category = ""
  function update() {
    const term = input.value.trim().toLowerCase()
    let count = 0
    for (const tab of tabs) {
      const active = tab.dataset.category === category
      tab.classList.toggle("on", active)
      tab.setAttribute("aria-pressed", String(active))
    }
    for (const row of rows) {
      row.hidden = !!(
        (category && category !== row.dataset.category) ||
        !(row.dataset.title + row.textContent).toLowerCase().includes(term)
      )
      if (!row.hidden) count++
    }
    get("#empty").hidden = !!count
  }
  tabs.forEach(
    (tab) =>
      (tab.onclick = () => {
        category = tab.dataset.category
        update()
      }),
  )
  sort.onchange = () =>
    items.replaceChildren(
      ...(sort.selectedIndex ? [...rows].sort((a, b) => a.dataset.order - b.dataset.order) : rows),
    )
  input.oninput = update
  get("#lookup").onclick = () => {
    input.hidden = false
    input.focus()
  }
  density.onclick = () => {
    const plain = items.classList.toggle("plain")
    density.textContent = plain ? "圖文版" : "純標題"
    density.setAttribute("aria-pressed", String(plain))
  }
  get("#jump").onclick = () => get("#road").scrollIntoView({ block: "center" })
  get("#up").onclick = () => window.scrollTo(0, 0)
  document.querySelectorAll("[data-home]").forEach(
    (b) =>
      (b.onclick = () => {
        category = ""
        input.value = ""
        input.hidden = true
        sort.selectedIndex = 0
        sort.onchange()
        update()
        window.scrollTo(0, 0)
      }),
  )
})()
