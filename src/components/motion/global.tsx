/* =========================================================
   Globale Motion-Effekte, einmal in App.tsx eingebunden:
   SmoothScroll (Lenis), ScrollProgress, CustomCursor, RouteCurtain (Seitenwechsel mit Vorhang).
   ========================================================= */
import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import Lenis from 'lenis'
import { AnimatePresence, motion, useMotionValue, useScroll, useSpring } from 'framer-motion'
import { Logo } from '@/components/ui/Logo'

let lenisInstanz: Lenis | null = null
export const lenis = () => lenisInstanz

/** Weiches Scrollen. In Portalen (App-Bereichen) aus, dort normales Scrollen. */
export function SmoothScroll({ aktiv }: { aktiv: boolean }) {
  useEffect(() => {
    if (!aktiv || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const l = new Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)), smoothWheel: true })
    lenisInstanz = l
    let raf = 0
    const loop = (t: number) => {
      l.raf(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => {
      cancelAnimationFrame(raf)
      l.destroy()
      lenisInstanz = null
    }
  }, [aktiv])
  return null
}

/** Nach jedem Seitenwechsel nach oben springen */
export function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => {
    lenisInstanz ? lenisInstanz.scrollTo(0, { immediate: true }) : window.scrollTo(0, 0)
  }, [pathname])
  return null
}

/** Fortschrittsbalken ganz oben */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll()
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30, restDelta: 0.001 })
  return <motion.div style={{ scaleX }} className="fixed inset-x-0 top-0 z-[80] h-[3px] origin-left bg-brand-500" />
}

/** Eigener Cursor: Punkt plus Ring, Ring wächst über Links und Buttons. Nur bei Maus. */
export function CustomCursor() {
  const [an, setAn] = useState(false)
  const [hover, setHover] = useState(false)
  const [label, setLabel] = useState<string | null>(null)
  const x = useMotionValue(-100)
  const y = useMotionValue(-100)
  const rx = useSpring(x, { stiffness: 420, damping: 34, mass: 0.5 })
  const ry = useSpring(y, { stiffness: 420, damping: 34, mass: 0.5 })

  useEffect(() => {
    if (!window.matchMedia('(pointer: fine)').matches) return
    setAn(true)
    document.documentElement.classList.add('has-custom-cursor')
    const move = (e: PointerEvent) => {
      x.set(e.clientX)
      y.set(e.clientY)
      const el = (e.target as HTMLElement).closest('a, button, [data-cursor], input, select, textarea, label') as HTMLElement | null
      setHover(!!el)
      setLabel(el?.dataset.cursor ?? null)
    }
    window.addEventListener('pointermove', move)
    return () => {
      window.removeEventListener('pointermove', move)
      document.documentElement.classList.remove('has-custom-cursor')
    }
  }, [x, y])

  if (!an) return null
  return (
    <>
      <motion.div className="pointer-events-none fixed top-0 left-0 z-[100] size-2 -translate-1/2 rounded-full bg-brand-500" style={{ x, y }} />
      <motion.div
        className="pointer-events-none fixed top-0 left-0 z-[99] flex -translate-1/2 items-center justify-center rounded-full border border-brand-500/70 mix-blend-difference"
        style={{ x: rx, y: ry }}
        animate={{ width: label ? 92 : hover ? 56 : 34, height: label ? 92 : hover ? 56 : 34, backgroundColor: label ? 'rgb(47 107 255 / 1)' : 'rgb(47 107 255 / 0)' }}
        transition={{ type: 'spring', stiffness: 300, damping: 24 }}
      >
        {label && <span className="text-[0.7rem] font-bold tracking-wider text-white uppercase">{label}</span>}
      </motion.div>
    </>
  )
}

/** Seitenwechsel: Vorhang in Markenblau fährt über die Seite und gibt sie wieder frei */
export function RouteCurtain() {
  const { pathname } = useLocation()
  const bereich = pathname.split('/')[1] ?? ''
  const [key, setKey] = useState(bereich)
  const [erste, setErste] = useState(true)
  useEffect(() => {
    if (bereich !== key) {
      setKey(bereich)
      setErste(false)
    }
  }, [bereich, key])
  if (erste) return null
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={key}
        className="pointer-events-none fixed inset-0 z-[95] flex items-center justify-center bg-brand-500"
        initial={{ y: '0%' }}
        animate={{ y: '-100%' }}
        transition={{ duration: 0.85, ease: [0.76, 0, 0.24, 1], delay: 0.15 }}
      >
        <motion.div initial={{ opacity: 1, scale: 1 }} animate={{ opacity: 0, scale: 0.9 }} transition={{ duration: 0.4 }}>
          <Logo hell gross />
        </motion.div>
      </motion.div>
    </AnimatePresence>
  )
}
