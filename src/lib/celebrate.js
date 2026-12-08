const COLORS = ['#ffe14a', '#ffc9bd', '#bcd8ff', '#dccbff', '#baf0d6', '#ffd9a8', '#141414']

const reduced = () => {
  try { return window.matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
}

/** A short confetti burst for real wins (honors, finished sessions, decks learned). */
export async function celebrate({ big = false, origin } = {}) {
  if (reduced()) return
  const { default: confetti } = await import('canvas-confetti')
  const base = { colors: COLORS, disableForReducedMotion: true, zIndex: 300, scalar: 1.05 }
  if (big) {
    const end = Date.now() + 700
    const frame = () => {
      confetti({ ...base, particleCount: 4, angle: 60, spread: 60, origin: { x: 0, y: 0.75 } })
      confetti({ ...base, particleCount: 4, angle: 120, spread: 60, origin: { x: 1, y: 0.75 } })
      if (Date.now() < end) requestAnimationFrame(frame)
    }
    frame()
  } else {
    confetti({ ...base, particleCount: 70, spread: 75, startVelocity: 38, origin: origin || { y: 0.6 } })
  }
}

/** Confetti from the centre of an element. */
export function celebrateFrom(el, opts) {
  if (!el) return celebrate(opts)
  const r = el.getBoundingClientRect()
  return celebrate({ ...opts, origin: { x: (r.left + r.width / 2) / innerWidth, y: (r.top + r.height / 2) / innerHeight } })
}
