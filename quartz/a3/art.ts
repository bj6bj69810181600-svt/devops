export function scenery() {
  let seed = 73
  function rand() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }

  let out =
    '<svg aria-hidden="true" viewBox="0 0 1440 270" preserveAspectRatio="none"><defs><linearGradient id="mist"><stop stop-color="#eff9f6" offset=".22"/><stop stop-color="#eff9f6" stop-opacity="0" offset=".68"/></linearGradient><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#d8f2f1"/><stop offset="1" stop-color="#fff8dd"/></linearGradient></defs><rect width="1440" height="270" fill="url(#sky)"/><circle cx="1020" cy="103" r="53" fill="#ffcf93"/>'
  for (let l = 0; l < 6; l++) {
    let color = ["#c2e4de", "#a4d6d0", "#72bab5", "#429795", "#1c6b72", "#103f53"][l],
      trees = "",
      d = "M0 300"
    for (let x = 0; x <= 1440; x += 3) {
      const h0 =
        146 +
        l * 29 -
        0.1 * (x - 870) +
        Math.sin(x * 0.013 + 2 * l) * 29 +
        Math.sin(x * 0.039 + l) * 6 +
        Math.sin(x * 0.076) * 3 +
        rand() * 4
      let h = h0
      if (l === 5) h = 304 - (x - 990) * 0.31 + Math.sin(x * 0.017) * 13 + rand() * 6
      d += "L" + x + " " + Math.round(h)
      if (l > 2 && h < 295) {
        let a = Math.round((rand() + 0.24) * (l === 5 ? 42 : 10))
        trees +=
          "M" + x + " " + Math.round(h - a) + "l" + -a * 0.19 + " " + (a + 4) + "h" + a * 0.38 + "Z"
      }
    }
    out += '<path fill="' + color + '" d="' + d + "V300Z" + trees + '"/>'
  }
  out +=
    '<g fill="none" stroke="#204e59" stroke-width="2" stroke-linecap="round"><path d="M820 75q9 -2 13 5q3 -10 13 -11M862 49q6 0 9 4q2 -6 9 -7M889 84q5 -1 8 4q1 -5 7 -6"/>'
  for (let [x, y, s] of [
    [1130, 135, 0.52],
    [1300, 45, 1],
  ])
    out +=
      '<g transform="translate(' +
      x +
      " " +
      y +
      ") scale(" +
      s +
      ')"><path d="M-25 149L0 0 25 149M-34 51H34L0 36ZM-25 29H25L0 17ZM-14 86L14 86 -10 60 10 60ZM-20 122L14 86M20 122L-14 86M-20 122H20M-6 29L6 51M6 29L-6 51"/></g>'
  out +=
    '<path stroke-width="1" d="M850 150Q1030 217 1117 150Q1200 170 1275 74Q1350 122 1450 73M855 165Q1030 234 1148 162Q1254 150 1334 96Q1400 127 1450 111"/></g><rect width="1440" height="270" fill="url(#mist)"/></svg>'
  return out
}
export function cover(i: number) {
  let [bg, fg, hi] = [
    ["d6f2ec", "136965", "53c8ae"],
    ["dbe8f7", "234d78", "80aee7"],
    ["ffe9d7", "924831", "f7a370"],
    ["daeff5", "175b76", "6acada"],
    ["e7e5f9", "51478a", "a9a0eb"],
  ][i % 5]
  let symbol = [
    '<path d="M53 41a29 29 0 1 1-3 34M42 42h20V22M80 39v21l16 9"/><path d="M30 54h25M23 65h24"/>',
    '<path d="M40 75l40 21 40-21M40 60l40 21 40-21"/><path fill="white" d="M40 44l40-21 40 21-40 21Z"/>',
    '<path fill="white" d="M58 79a19 19 0 0 1 0-38 25 25 0 0 1 48 9 15 15 0 1 1-1 29"/><path d="M80 92V54m-14 14 14-14 14 14"/>',
    '<rect x="26" y="35" width="35" height="50" rx="5"/><rect x="99" y="35" width="35" height="50" rx="5"/><path d="M43 60h74l-10-10m10 10-10 10"/>',
    '<rect x="35" y="28" width="90" height="65" rx="6" fill="white"/><path d="M35 44h90M50 58l11 9-11 9m22 0h21"/>',
    '<path fill="white" d="M48 39v41a32 12 0 0 0 64 0V39"/><ellipse cx="80" cy="39" rx="32" ry="12"/><path d="M48 60a32 12 0 0 0 64 0"/>',
    '<path fill="white" d="M45 42l35-18 35 18v36L80 96 45 78Z"/><path d="M45 42l35 19 35-19M80 61v35M63 33l35 19"/>',
    '<path d="M56 33v55M56 70q48 0 48-30"/><circle cx="56" cy="30" r="8" fill="white"/><circle cx="56" cy="90" r="8" fill="white"/><circle cx="104" cy="34" r="8" fill="white"/>',
    '<path fill="white" d="M46 28h67v65H46Z"/><path d="M60 45h38M60 59h38M60 73h18"/>',
  ][i]
  return (
    '<svg viewBox="21 0 118 118" aria-hidden="true"><rect width="160" height="118" fill="#' +
    bg +
    '"/><circle cx="105" cy="66" r="35" fill="#' +
    hi +
    '" opacity=".48"/><path stroke="#' +
    fg +
    '" opacity=".35" stroke-width="2" d="M18 25h10m-5-5v10M130 89h10m-5-5v10"/><g stroke="#' +
    fg +
    '" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none">' +
    symbol +
    "</g></svg>"
  )
}
