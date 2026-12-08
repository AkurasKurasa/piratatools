import { useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, Reorder, motion, useDragControls } from 'motion/react'
import { ArrowDown, ArrowUp, FileText, GripVertical, Plus, UploadCloud, X } from 'lucide-react'
import { formatBytes } from '../lib/files.js'
import { toast } from '../lib/toast.js'

function acceptFilter(accept) {
  if (!accept) return () => true
  const rules = accept.split(',').map((s) => s.trim().toLowerCase())
  return (f) => rules.some((r) =>
    r.startsWith('.') ? f.name.toLowerCase().endsWith(r)
      : r.endsWith('/*') ? f.type.startsWith(r.slice(0, -1))
        : f.type === r,
  )
}

const isMac = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/.test(navigator.platform)

/**
 * File picker that accepts click, drag-and-drop and Ctrl+V paste.
 * `compact` renders a slim "add more" bar once files are loaded.
 */
export function Dropzone({ accept, multiple = false, onFiles, title, hint, compact = false }) {
  const inputRef = useRef(null)
  const [over, setOver] = useState(false)
  const depth = useRef(0)
  const onFilesRef = useRef(onFiles)
  useEffect(() => { onFilesRef.current = onFiles }, [onFiles])

  const handle = (list, source) => {
    const all = Array.from(list || [])
    let files = all.filter(acceptFilter(accept))
    if (all.length && !files.length) {
      toast(`That file type isn't supported here.`, 'error')
      return
    }
    if (!multiple) files = files.slice(0, 1)
    if (files.length) {
      onFilesRef.current(files)
      if (source === 'paste') toast(files.length === 1 ? 'Image pasted from clipboard' : `${files.length} files pasted`, 'info')
    }
  }

  useEffect(() => {
    const onPaste = (e) => {
      const tag = document.activeElement?.tagName
      if (tag === 'INPUT' || tag === 'TEXTAREA') return
      const files = Array.from(e.clipboardData?.files || [])
      if (!files.length) return
      e.preventDefault()
      const named = files.map((f, i) =>
        f.name && f.name !== 'image.png' ? f : new File([f], `pasted-${Date.now()}${i ? `-${i}` : ''}.${(f.type.split('/')[1] || 'png').replace('jpeg', 'jpg')}`, { type: f.type }),
      )
      handle(named, 'paste')
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [accept, multiple])

  const canPaste = !accept || accept.includes('image')

  return (
    <motion.div
      className={`dropzone ${over ? 'over' : ''} ${compact ? 'compact' : ''}`}
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0, scale: over ? 1.015 : 1 }}
      whileHover={{ x: -2, y: -2 }}
      whileTap={{ scale: 0.99 }}
      transition={{ type: 'spring', stiffness: 400, damping: 28 }}
      role="button"
      tabIndex={0}
      onClick={() => inputRef.current?.click()}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), inputRef.current?.click())}
      onDragEnter={(e) => { e.preventDefault(); depth.current++; setOver(true) }}
      onDragOver={(e) => e.preventDefault()}
      onDragLeave={() => { depth.current = Math.max(0, depth.current - 1); if (!depth.current) setOver(false) }}
      onDrop={(e) => { e.preventDefault(); depth.current = 0; setOver(false); handle(e.dataTransfer.files, 'drop') }}
    >
      <motion.div
        className="dz-icon"
        animate={over ? { y: [0, -8, 0], rotate: [4, -4, 4], scale: 1.12 } : { y: 0, rotate: -4, scale: 1 }}
        transition={over ? { duration: 0.8, repeat: Infinity, ease: 'easeInOut' } : { type: 'spring', stiffness: 400, damping: 18 }}
      >
        {compact ? <Plus size={20} /> : <UploadCloud size={30} />}
      </motion.div>
      <div>
        <AnimatePresence mode="wait" initial={false}>
          <motion.strong
            key={over ? 'over' : 'idle'}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.15 }}
          >
            {over ? 'Drop it!' : compact ? 'Add more files' : title || (multiple ? 'Drop your files here' : 'Drop your file here')}
          </motion.strong>
        </AnimatePresence>
        {!compact && hint && <span>{hint}</span>}
      </div>
      <div className="dz-actions">
        {!compact && <span className="btn sm primary" style={{ pointerEvents: 'none' }}>Choose {multiple ? 'files' : 'a file'}</span>}
        {canPaste && <span>or paste with <kbd>{isMac ? '⌘' : 'Ctrl'}</kbd> <kbd>V</kbd></span>}
      </div>
      <input
        ref={inputRef}
        type="file"
        hidden
        accept={accept}
        multiple={multiple}
        onChange={(e) => { handle(e.target.files, 'pick'); e.target.value = '' }}
      />
    </motion.div>
  )
}

/** Works out the single move (from, to) that turns `prev` into `next`. */
function diffMove(prev, next) {
  const i = prev.findIndex((id, k) => id !== next[k])
  if (i < 0) return null
  const later = next.indexOf(prev[i])
  const earlier = prev.indexOf(next[i])
  const test = (from, to) => {
    const a = prev.slice()
    const [x] = a.splice(from, 1)
    a.splice(to, 0, x)
    return a.every((v, k) => v === next[k])
  }
  if (test(i, later)) return [i, later]
  if (test(earlier, i)) return [earlier, i]
  return null
}

function Row({ it, i, count, onMove, onRemove, renderSub, renderRight, numbered, reorder }) {
  const controls = useDragControls()
  const body = (
    <>
      {onMove && (
        <span className="grip" title="Drag to reorder" onPointerDown={(e) => { e.preventDefault(); controls.start(e) }} style={{ touchAction: 'none' }}>
          <GripVertical size={16} />
        </span>
      )}
      {numbered && <span className="idx">{i + 1}</span>}
      {it.thumb ? <img className="thumb" src={it.thumb} alt="" draggable={false} /> : <div className="thumb"><FileText size={20} /></div>}
      <div className="meta">
        <div className="name" title={it.file.name}>{it.file.name}</div>
        <div className="sub">{renderSub ? renderSub(it) : formatBytes(it.file.size)}</div>
      </div>
      {renderRight?.(it)}
      {onMove && (
        <>
          <button className="mini-btn arrow" aria-label="Move up" disabled={i === 0} onClick={() => onMove(i, i - 1)}><ArrowUp size={15} /></button>
          <button className="mini-btn arrow" aria-label="Move down" disabled={i === count - 1} onClick={() => onMove(i, i + 1)}><ArrowDown size={15} /></button>
        </>
      )}
      {onRemove && (
        <motion.button className="mini-btn" aria-label="Remove" onClick={() => onRemove(it.id)} whileHover={{ rotate: 90 }} whileTap={{ scale: 0.85 }}>
          <X size={15} />
        </motion.button>
      )}
    </>
  )
  const anim = {
    initial: { opacity: 0, y: 14, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    exit: { opacity: 0, x: -40, scale: 0.96, transition: { duration: 0.18 } },
    transition: { type: 'spring', stiffness: 420, damping: 32, delay: Math.min(i, 8) * 0.03 },
  }
  if (reorder) {
    return (
      <Reorder.Item
        value={it.id}
        className="file-item"
        dragListener={false}
        dragControls={controls}
        whileDrag={{ scale: 1.02, boxShadow: 'var(--hard)', zIndex: 5, cursor: 'grabbing' }}
        style={{ position: 'relative' }}
        {...anim}
      >
        {body}
      </Reorder.Item>
    )
  }
  return <motion.div className="file-item" layout {...anim}>{body}</motion.div>
}

/** List of files with thumbnails, drag-to-reorder (by the grip), arrows and remove. */
export function FileList({ items, onMove, onRemove, renderSub, renderRight, numbered = !!onMove }) {
  const ids = items.map((it) => it.id)
  const rows = (
    <AnimatePresence initial={false} mode="popLayout">
      {items.map((it, i) => (
        <Row key={it.id} it={it} i={i} count={items.length} onMove={onMove} onRemove={onRemove} renderSub={renderSub} renderRight={renderRight} numbered={numbered} reorder={!!onMove} />
      ))}
    </AnimatePresence>
  )
  if (onMove) {
    return (
      <Reorder.Group
        as="div"
        axis="y"
        values={ids}
        onReorder={(next) => { const m = diffMove(ids, next); if (m) onMove(m[0], m[1]) }}
        className="file-list"
      >
        {rows}
      </Reorder.Group>
    )
  }
  return <div className="file-list">{rows}</div>
}

export function Progress({ value }) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100)
  return (
    <motion.div
      className="progress"
      role="progressbar"
      aria-valuenow={pct}
      aria-valuemin={0}
      aria-valuemax={100}
      initial={{ opacity: 0, scaleY: 0.4 }}
      animate={{ opacity: 1, scaleY: 1 }}
    >
      <motion.div animate={{ width: `${pct}%` }} transition={{ type: 'spring', stiffness: 120, damping: 22 }} />
    </motion.div>
  )
}

/** Segmented control with a pill that slides to the selected option. */
export function Segmented({ options, value, onChange }) {
  const id = useId()
  return (
    <div className="seg" role="radiogroup">
      {options.map((o) => {
        const on = value === o.value
        return (
          <motion.button
            key={String(o.value)}
            role="radio"
            aria-checked={on}
            className={on ? 'on' : ''}
            onClick={() => onChange(o.value)}
            whileTap={{ scale: 0.95 }}
          >
            {on && <motion.span className="seg-pill" layoutId={`seg-${id}`} transition={{ type: 'spring', stiffness: 500, damping: 35 }} />}
            <span className="seg-label">{o.label}</span>
          </motion.button>
        )
      })}
    </div>
  )
}

export function move(arr, from, to) {
  const next = arr.slice()
  const [x] = next.splice(from, 1)
  next.splice(to, 0, x)
  return next
}
