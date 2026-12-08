import { useEffect, useRef } from 'react'
import { animate, motion, useInView, useMotionValue, useReducedMotion, useSpring, useTransform } from 'motion/react'

/** Shared motion language: quick, springy, never floaty. */
export const spring = { type: 'spring', stiffness: 420, damping: 32, mass: 0.8 }
export const softSpring = { type: 'spring', stiffness: 260, damping: 26 }
export const ease = [0.2, 0.8, 0.2, 1]

/** Fades and lifts children in when they scroll into view. */
export function Reveal({ children, delay = 0, y = 18, className, style, as = 'div', ...rest }) {
  const Tag = motion[as]
  return (
    <Tag
      className={className}
      style={style}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -60px 0px' }}
      transition={{ duration: 0.55, ease, delay }}
      {...rest}
    >
      {children}
    </Tag>
  )
}

/** Counts up from 0 when visible. */
export function CountUp({ to, duration = 1.1, prefix = '', suffix = '' }) {
  const ref = useRef(null)
  const inView = useInView(ref, { once: true })
  const mv = useMotionValue(0)
  const text = useTransform(mv, (v) => `${prefix}${Math.round(v)}${suffix}`)
  const reduce = useReducedMotion()
  useEffect(() => {
    if (!inView) return
    if (reduce) { mv.set(to); return }
    const c = animate(mv, to, { duration, ease: [0.16, 1, 0.3, 1] })
    return () => c.stop()
  }, [inView, to, duration, mv, reduce])
  return <motion.b ref={ref}>{text}</motion.b>
}

/** Pointer-following tilt. Returns props to spread on a motion element. */
export function useTilt(max = 6) {
  const reduce = useReducedMotion()
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const rotateX = useSpring(rx, { stiffness: 300, damping: 22 })
  const rotateY = useSpring(ry, { stiffness: 300, damping: 22 })
  if (reduce) return { style: {}, handlers: {} }
  return {
    style: { rotateX, rotateY, transformPerspective: 800 },
    handlers: {
      onPointerMove: (e) => {
        if (e.pointerType !== 'mouse') return
        const r = e.currentTarget.getBoundingClientRect()
        const px = (e.clientX - r.left) / r.width - 0.5
        const py = (e.clientY - r.top) / r.height - 0.5
        ry.set(px * max * 2)
        rx.set(-py * max * 2)
      },
      onPointerLeave: () => { rx.set(0); ry.set(0) },
    },
  }
}
