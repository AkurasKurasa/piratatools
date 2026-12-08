import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, LayoutGroup, motion } from 'motion/react'
import { CountUp, Reveal, ease, spring, useTilt } from './motion.jsx'
import { ArrowUpRight, Search, SearchX, Zap } from 'lucide-react'
import { categories, categoryById, studentTasks, toolById, tools } from '../tools/registry.js'
import { matches } from './CommandPalette.jsx'
import { clearRecent, getRecent } from '../lib/recent.js'

function Highlight({ text, q }) {
  const words = q.trim().split(/\s+/).filter((w) => w.length > 1)
  if (!words.length) return text
  const re = new RegExp(`(${words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})`, 'ig')
  return text.split(re).map((part, i) => (i % 2 ? <mark key={i}>{part}</mark> : part))
}

const MotionLink = motion.create(Link)

export function ToolCard({ tool, q = '', index = 0 }) {
  const cat = categoryById[tool.category]
  const Icon = tool.icon
  const tilt = useTilt(5)
  return (
    <MotionLink
      to={`/tools/${tool.id}`}
      className="card"
      layout="position"
      style={{ '--c': cat.color, ...tilt.style }}
      {...tilt.handlers}
      initial={{ opacity: 0, y: 22, scale: 0.97 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: '0px 0px -40px 0px' }}
      exit={{ opacity: 0, scale: 0.92, transition: { duration: 0.15 } }}
      transition={{ ...spring, opacity: { duration: 0.35, delay: Math.min(index, 8) * 0.04 }, y: { ...spring, delay: Math.min(index, 8) * 0.04 } }}
      variants={{ hover: { x: -3, y: -3 } }}
      whileHover="hover"
      whileTap={{ x: 0, y: 0, scale: 0.985 }}
    >
      <div className="card-top">
        <motion.div className="card-icon" variants={{ hover: { rotate: -10, scale: 1.08 } }} transition={spring}><Icon size={22} strokeWidth={2} /></motion.div>
        <span className="card-arrow"><ArrowUpRight size={18} /></span>
      </div>
      <div>
        <h3><Highlight text={tool.name} q={q} /></h3>
        <p><Highlight text={tool.description} q={q} /></p>
      </div>
      {tool.uses && <div className="uses">{tool.uses.map((u) => <span key={u}>{u}</span>)}</div>}
    </MotionLink>
  )
}

const HEADLINE = [
  { w: 'Every' }, { w: 'tool' }, { w: 'your' },
  { w: 'schoolwork', cls: 'hl' }, { w: 'needs,' },
  { w: 'in', cls: 'serif' }, { w: 'one', cls: 'serif' }, { w: 'tab.', cls: 'serif' },
]

function Headline() {
  return (
    <h1 aria-label="Every tool your schoolwork needs, in one tab.">
      {HEADLINE.map(({ w, cls }, i) => (
        <span key={i} className={`word-mask ${cls === 'serif' ? 'serif' : ''}`} aria-hidden="true">
          <motion.span
            className={`word ${cls === 'hl' ? 'hl' : ''}`}
            initial={{ y: '110%', rotate: 6 }}
            animate={{ y: '0%', rotate: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.08 + i * 0.06 }}
          >
            {w}
          </motion.span>
        </span>
      )).flatMap((el, i) => (i ? [' ', el] : [el]))}
    </h1>
  )
}

export default function Home() {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState('all')
  const [recent, setRecent] = useState(() => getRecent().map((id) => toolById[id]).filter(Boolean))
  const inputRef = useRef(null)

  useEffect(() => {
    document.title = 'Pirata: free tools for students'
    const onKey = (e) => {
      const tag = document.activeElement?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault()
        inputRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const q = query.trim()
  const filtered = useMemo(
    () => tools.filter((t) => (active === 'all' || t.category === active) && matches(t, q)),
    [q, active],
  )

  let idx = 0

  return (
    <>
      <section className="hero">
        <div className="hero-kicker"><i /> Built for students · free forever</div>
        <Headline />
        <div className="hero-bottom">
          <p className="lede">
            Merge readings, shrink scans for the LMS, turn notes into PDFs, make QR codes for your org.
            Everything runs in your browser, so your files never leave your device.
          </p>
          <div className="hero-proof">
            <div><CountUp to={tools.length} /><span>tools</span></div>
            <div><b>0</b><span>sign-ups</span></div>
            <div><b>0</b><span>uploads</span></div>
          </div>
        </div>

        <div className="search">
          <input
            ref={inputRef}
            placeholder="Search: “merge”, “essay”, “2x2 photo”…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && setQuery('')}
            aria-label="Search tools"
          />
          <Search size={22} strokeWidth={2.4} />
          <kbd>/</kbd>
        </div>

        <div className="tasks">
          <span><Zap size={13} style={{ verticalAlign: -2 }} /> Quick jobs:</span>
          {studentTasks.map((t, i) => {
            const Icon = toolById[t.tool].icon
            return (
              <MotionLink
                key={t.label}
                to={`/tools/${t.tool}`}
                className="task"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, ease, delay: 0.55 + i * 0.04 }}
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.96 }}
              >
                <Icon size={14} /> {t.label}
              </MotionLink>
            )
          })}
        </div>
      </section>

      {recent.length > 0 && !q && (
        <section className="recent">
          <div className="section-label">
            Jump back in
            <button onClick={() => { clearRecent(); setRecent([]) }}>clear</button>
          </div>
          <div className="recent-row">
            {recent.map((t) => {
              const Icon = t.icon
              return (
                <Link key={t.id} to={`/tools/${t.id}`} className="recent-pill" style={{ '--c': categoryById[t.category].color }}>
                  <span className="ico"><Icon size={15} /></span>{t.name}
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <div className="toolbar-row" id="tools">
        <h2>{q ? `Results for “${q}”` : 'All tools'}</h2>
        <div className="chips">
          {[{ id: 'all', name: 'All' }, ...categories].map((c) => (
            <motion.button
              key={c.id}
              className={`chip ${active === c.id ? 'active' : ''}`}
              style={{ '--c': c.color }}
              onClick={() => setActive(c.id)}
              whileTap={{ scale: 0.94 }}
            >
              {active === c.id && <motion.span className="chip-pill" layoutId="chip-pill" transition={spring} />}
              <span className="chip-label">
                {c.id !== 'all' && <i />} {c.name}{' '}
                <small>{tools.filter((t) => (c.id === 'all' || t.category === c.id) && matches(t, q)).length}</small>
              </span>
            </motion.button>
          ))}
        </div>
      </div>

      {filtered.length === 0 && (
        <motion.div className="empty-state" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={spring}>
          <div className="illo"><SearchX size={32} /></div>
          <h3>Nothing matches “{q}”</h3>
          <p>Try a simpler word, like “pdf”, “photo” or “video”.</p>
          <button className="btn" onClick={() => { setQuery(''); setActive('all') }}>Show all tools</button>
        </motion.div>
      )}

      <LayoutGroup>
        <AnimatePresence initial={false} mode="popLayout">
          {categories.map((cat) => {
            const list = filtered.filter((t) => t.category === cat.id)
            if (!list.length) return null
            return (
              <motion.section
                key={cat.id}
                className="category"
                layout="position"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0, transition: { duration: 0.15 } }}
                transition={spring}
              >
                <Reveal className="category-head">
                  <h2>{cat.title[0]} <span className="serif">{cat.title[1]}</span></h2>
                  <p>{cat.blurb}</p>
                </Reveal>
                <div className="grid">
                  <AnimatePresence initial={false} mode="popLayout">
                    {list.map((t) => <ToolCard key={t.id} tool={t} q={q} index={idx++} />)}
                  </AnimatePresence>
                </div>
              </motion.section>
            )
          })}
        </AnimatePresence>
      </LayoutGroup>

      <Reveal as="section" className="promise">
        <div>
          <span className="n">01</span>
          <h3>Private by default</h3>
          <p>Your thesis draft and your ID photo stay on your laptop. Nothing is uploaded to a server, ever.</p>
        </div>
        <div>
          <span className="n">02</span>
          <h3>No sign-up wall</h3>
          <p>Open a tool and use it. No trials, no watermarks, no "upgrade to download".</p>
        </div>
        <div>
          <span className="n">03</span>
          <h3>Made for deadlines</h3>
          <p>Drop, paste or drag files in, get the result in seconds, and get back to the actual work.</p>
        </div>
      </Reveal>
    </>
  )
}
