;(() => {
  const open = document.getElementById("a4-open")
  const drawer = document.getElementById("a4-drawer")
  const slot = document.getElementById("a4-slot")
  const nav = document.getElementById("a4-nav")
  const mobile = matchMedia("(max-width: 800px)")
  function reset() {
    slot.append(nav)
    open.setAttribute("aria-expanded", "false")
  }
  open.addEventListener("click", () => {
    drawer.append(nav)
    drawer.showModal()
    open.setAttribute("aria-expanded", "true")
    drawer.scrollTop = 0
  })
  drawer.querySelector("button").addEventListener("click", () => drawer.close())
  drawer.addEventListener("click", (e) => {
    if (e.target.closest("a") || e.clientX > drawer.getBoundingClientRect().right) drawer.close()
  })
  drawer.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault()
      drawer.close()
    }
  })
  drawer.addEventListener("close", reset)
  mobile.addEventListener("change", () => {
    if (drawer.open) drawer.close()
  })
  window.addEventListener("pageshow", () => {
    if (drawer.open) drawer.close()
  })
})()
