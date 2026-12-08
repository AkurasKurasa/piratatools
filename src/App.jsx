import { Routes, Route, useLocation } from 'react-router-dom'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Layout from './components/Layout.jsx'
import Home from './components/Home.jsx'
import ToolPage from './components/ToolPage.jsx'
import NotFound from './components/NotFound.jsx'

export default function App() {
  const location = useLocation()
  return (
    // reducedMotion="user" turns transforms off for people who ask their OS for less motion.
    <MotionConfig reducedMotion="user">
      <Layout>
        <AnimatePresence mode="wait" initial={false} onExitComplete={() => window.scrollTo(0, 0)}>
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.28, ease: [0.2, 0.8, 0.2, 1] }}
          >
            <Routes location={location}>
              <Route path="/" element={<Home />} />
              <Route path="/tools/:toolId" element={<ToolPage />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </Layout>
    </MotionConfig>
  )
}
