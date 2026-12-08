import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { AlertTriangle, Check, Info } from 'lucide-react'
import { subscribe } from '../lib/toast.js'

const ICONS = { success: Check, error: AlertTriangle, info: Info }

export default function Toaster() {
  const [items, setItems] = useState([])
  useEffect(() => subscribe(setItems), [])
  return (
    <div className="toasts" role="status" aria-live="polite">
      <AnimatePresence initial={false}>
        {items.filter((t) => !t.out).map((t) => {
          const Icon = ICONS[t.type] || Info
          return (
            <motion.div
              key={t.id}
              layout
              className={`toast ${t.type}`}
              initial={{ opacity: 0, y: 24, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, x: 60, transition: { duration: 0.18 } }}
              transition={{ type: 'spring', stiffness: 480, damping: 30 }}
            >
              <motion.span
                className="t-ico"
                initial={{ scale: 0, rotate: -45 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: 'spring', stiffness: 600, damping: 18, delay: 0.08 }}
              >
                <Icon size={14} strokeWidth={2.6} />
              </motion.span>
              <span className="msg">{t.message}</span>
            </motion.div>
          )
        })}
      </AnimatePresence>
    </div>
  )
}
