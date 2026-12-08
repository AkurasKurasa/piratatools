import { Suspense, useEffect } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { ArrowLeft, ClipboardPaste, MousePointerClick, ShieldCheck } from 'lucide-react'
import { motion } from 'motion/react'
import { categoryById, legacyTools, toolById, tools } from '../tools/registry.js'
import { Reveal, ease, softSpring } from './motion.jsx'
import { ToolCard } from './Home.jsx'
import NotFound from './NotFound.jsx'
import { pushRecent } from '../lib/recent.js'

const PASTE_TOOLS = new Set(['remove-background', 'compress-image', 'resize-image', 'file-converter'])

export default function ToolPage() {
  const { toolId } = useParams()
  const tool = toolById[toolId]

  useEffect(() => {
    if (!tool) return
    document.title = `${tool.name} · Pirata`
    pushRecent(tool.id)
  }, [tool])

  if (legacyTools[toolId]) return <Navigate to={legacyTools[toolId]} replace />
  if (!tool) return <NotFound />
  const cat = categoryById[tool.category]
  const Icon = tool.icon
  const Component = tool.component
  const related = tools.filter((t) => t.category === tool.category && t.id !== tool.id)

  return (
    <div className="tool-page" key={tool.id}>
      <nav className="crumbs">
        <Link to="/"><ArrowLeft size={15} /> All tools</Link>
        <span>/</span>
        <span>{cat.name}</span>
      </nav>

      <header className="tool-hero" style={{ '--c': cat.color }}>
        <motion.div
          className="card-icon"
          initial={{ scale: 0.4, rotate: -30, opacity: 0 }}
          animate={{ scale: 1, rotate: -4, opacity: 1 }}
          whileHover={{ rotate: 6, scale: 1.06 }}
          transition={{ ...softSpring, delay: 0.05 }}
        >
          <Icon size={30} strokeWidth={2} />
        </motion.div>
        <div>
          <motion.h1 initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.1 }}>{tool.name}</motion.h1>
          <motion.p initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.16 }}>{tool.description}</motion.p>
          {tool.uses && (
            <div className="uses">
              {tool.uses.map((u, i) => (
                <motion.span key={u} initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ ...softSpring, delay: 0.22 + i * 0.05 }}>
                  Good for: {u}
                </motion.span>
              ))}
            </div>
          )}
        </div>
      </header>

      <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease, delay: 0.18 }}>
        <Suspense fallback={<div className="panel row"><span className="spinner" /> Loading tool…</div>}>
          <Component />
        </Suspense>
      </motion.div>

      <div className="tips">
        <span><ShieldCheck size={15} /> Processed on your device. Nothing is uploaded.</span>
        {PASTE_TOOLS.has(tool.id) && <span><ClipboardPaste size={15} /> Tip: paste a screenshot with <kbd>Ctrl</kbd> + <kbd>V</kbd></span>}
        <span><MousePointerClick size={15} /> <kbd>Ctrl</kbd> + <kbd>K</kbd> to switch tools</span>
      </div>

      {related.length > 0 && (
        <section className="category">
          <Reveal className="category-head">
            <h2>More {cat.title[0]} <span className="serif">{cat.title[1]}</span></h2>
          </Reveal>
          <div className="grid">{related.map((t, i) => <ToolCard key={t.id} tool={t} index={i} />)}</div>
        </section>
      )}
    </div>
  )
}
