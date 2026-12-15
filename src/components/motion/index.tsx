/* =========================================================
   Motion-Bausteine (Webdesign-Schinck-Standard, LashPrincess-Niveau).
   Jede Seite soll diese Bausteine nutzen statt eigene Animationen zu erfinden:
   WordReveal (Headlines Wort für Wort), Reveal (Scroll-Reveal mit Unschärfe),
   CurtainImage (Vorhang + Parallax), Marquee (Laufband), ScrollText (große Schrift gegenläufig),
   CountUp (hochzählende Preise), TiltCard (3D-Kippkarte), Magnetic (magnetischer Button).
   ========================================================= */
import { useEffect, useRef, useState, type ReactNode, type CSSProperties } from 'react'
import { animate, motion, useInView, useMotionValue, useScroll, useSpring, useTransform, type MotionValue } from 'framer-motion'
import { cn } from '@/lib/cn'

const EASE = [0.16, 1, 0.3, 1] as const

/* ---------- Headline Wort für Wort ---------- */
export function WordReveal({
  text, className, as = 'h2', delay = 0, stagger = 0.06, once = true,
}: { text: string; className?: string; as?: 'h1' | 'h2' | 'h3' | 'p' | 'span'; delay?: number; stagger?: number; once?: boolean }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once, margin: '0px 0px -10% 0px' })
  const Tag = motion[as]
  // Zeilenumbrüche mit "\n" im Text erlaubt
  const zeilen = text.split('\n')
  let i = 0
  return (
    <Tag ref={ref as never} className={className} aria-label={text.replace(/\n/g, ' ')}>
      {zeilen.map((zeile, zi) => (
        <span key={zi} className="block" aria-hidden>
          {zeile.split(' ').map((wort, wi) => {
            const idx = i++
            return (
              <span key={wi} className="inline-block overflow-hidden pb-[0.08em] align-bottom">
                <motion.span
                  className="inline-block will-change-transform"
                  initial={{ y: '105%', opacity: 0, filter: 'blur(8px)' }}
                  animate={inView ? { y: '0%', opacity: 1, filter: 'blur(0px)' } : undefined}
                  transition={{ duration: 0.9, ease: EASE, delay: delay + idx * stagger }}
                >
                  {wort}
                </motion.span>
                {wi < zeile.split(' ').length - 1 && ' '}
              </span>
            )
          })}
        </span>
      ))}
    </Tag>
  )
}

/* ---------- Scroll-Reveal mit Unschärfe ---------- */
export function Reveal({
  children, className, delay = 0, y = 28, as = 'div', style,
}: { children: ReactNode; className?: string; delay?: number; y?: number; as?: 'div' | 'section' | 'li' | 'article'; style?: CSSProperties }) {
  const ref = useRef<HTMLElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -8% 0px' })
  const Tag = motion[as]
  return (
    <Tag
      ref={ref as never}
      className={className}
      style={style}
      initial={{ opacity: 0, y, filter: 'blur(10px)' }}
      animate={inView ? { opacity: 1, y: 0, filter: 'blur(0px)' } : undefined}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </Tag>
  )
}

/** Kinder nacheinander einblenden (Listen, Kartenraster) */
export function Stagger({ children, className, step = 0.08 }: { children: ReactNode[]; className?: string; step?: number }) {
  return (
    <div className={className}>
      {children.map((c, i) => (
        <Reveal key={i} delay={i * step}>
          {c}
        </Reveal>
      ))}
    </div>
  )
}

/* ---------- Bild mit Vorhang und Parallax ---------- */
export function CurtainImage({
  src, alt, className, imgClassName, parallax = 60, curtainClass = 'bg-brand-500', fallback,
}: { src: string; alt: string; className?: string; imgClassName?: string; parallax?: number; curtainClass?: string; fallback?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [-parallax, parallax])
  const [fehler, setFehler] = useState(false)
  return (
    <div ref={ref} className={cn('relative overflow-hidden', className)}>
      <motion.div style={{ y }} className="absolute inset-[-12%_0]">
        {fehler && fallback ? (
          fallback
        ) : (
          <motion.img
            src={src}
            alt={alt}
            loading="lazy"
            onError={() => setFehler(true)}
            className={cn('size-full object-cover', imgClassName)}
            initial={{ scale: 1.25 }}
            animate={inView ? { scale: 1 } : undefined}
            transition={{ duration: 1.6, ease: EASE }}
          />
        )}
      </motion.div>
      <motion.div
        className={cn('absolute inset-0 z-10 origin-right', curtainClass)}
        initial={{ scaleX: 1 }}
        animate={inView ? { scaleX: 0 } : undefined}
        transition={{ duration: 1.1, ease: [0.76, 0, 0.24, 1] }}
      />
    </div>
  )
}

/* ---------- Laufband ---------- */
export function Marquee({
  children, className, dauer = 40, rueckwaerts = false, pauseOnHover = true,
}: { children: ReactNode; className?: string; dauer?: number; rueckwaerts?: boolean; pauseOnHover?: boolean }) {
  return (
    <div className={cn('group relative flex overflow-hidden', className)} style={{ ['--marquee-duration' as string]: `${dauer}s` }}>
      <div className={cn('flex w-max shrink-0', rueckwaerts ? 'animate-marquee-reverse' : 'animate-marquee', pauseOnHover && 'group-hover:[animation-play-state:paused]')}>
        <div className="flex shrink-0 items-center">{children}</div>
        <div className="flex shrink-0 items-center" aria-hidden>
          {children}
        </div>
      </div>
    </div>
  )
}

/* ---------- Große Schrift, die beim Scrollen gegeneinander läuft ---------- */
export function ScrollText({ zeileA, zeileB, className }: { zeileA: string; zeileB: string; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const xA = useTransform(scrollYProgress, [0, 1], ['0%', '-25%'])
  const xB = useTransform(scrollYProgress, [0, 1], ['-25%', '0%'])
  return (
    <div ref={ref} className={cn('overflow-hidden py-6 select-none', className)} aria-hidden>
      <motion.div style={{ x: xA }} className="h-display text-[18vw] whitespace-nowrap md:text-[13vw]">
        {`${zeileA} `.repeat(4)}
      </motion.div>
      <motion.div style={{ x: xB }} className="h-display text-outline text-[18vw] whitespace-nowrap md:text-[13vw]">
        {`${zeileB} `.repeat(4)}
      </motion.div>
    </div>
  )
}

/* ---------- Hochzählende Zahlen und Preise ---------- */
export function CountUp({
  wert, format = (v) => Math.round(v).toLocaleString('de-DE'), dauer = 1.8, className,
}: { wert: number; format?: (v: number) => string; dauer?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' })
  const [anzeige, setAnzeige] = useState(format(0))
  /* Beim ersten Erscheinen von 0 hochzählen, danach weich vom letzten Wert zum neuen (z. B. bei Live-Preisen) */
  const letzter = useRef<number | null>(null)
  useEffect(() => {
    if (!inView) return
    const von = letzter.current ?? 0
    const c = animate(von, wert, { duration: letzter.current === null ? dauer : 0.6, ease: EASE, onUpdate: (v) => { letzter.current = v; setAnzeige(format(v)) } })
    return () => c.stop()
  }, [inView, wert]) // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <span ref={ref} className={cn('tabular-nums', className)}>
      {anzeige}
    </span>
  )
}

/* ---------- 3D-Kippkarte mit Glanz ---------- */
export function TiltCard({ children, className, staerke = 10, glanz = true }: { children: ReactNode; className?: string; staerke?: number; glanz?: boolean }) {
  const ref = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [staerke, -staerke]), { stiffness: 200, damping: 20 })
  const ry = useSpring(useTransform(mx, [0, 1], [-staerke, staerke]), { stiffness: 200, damping: 20 })
  const gx = useTransform(mx, (v) => `${v * 100}%`)
  const gy = useTransform(my, (v) => `${v * 100}%`)
  const bg = useTransform([gx, gy] as MotionValue[], ([x, y]) => `radial-gradient(500px circle at ${x} ${y}, rgb(255 255 255 / 0.16), transparent 45%)`)
  return (
    <motion.div
      ref={ref}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        mx.set((e.clientX - r.left) / r.width)
        my.set((e.clientY - r.top) / r.height)
      }}
      onPointerLeave={() => {
        mx.set(0.5)
        my.set(0.5)
      }}
      style={{ rotateX: rx, rotateY: ry, transformPerspective: 1000 }}
      className={cn('relative will-change-transform [transform-style:preserve-3d]', className)}
    >
      {children}
      {glanz && <motion.div className="pointer-events-none absolute inset-0 z-20 rounded-[inherit]" style={{ background: bg }} />}
    </motion.div>
  )
}

/* ---------- Magnetischer Wrapper (für Buttons) ---------- */
export function Magnetic({ children, staerke = 0.35, className }: { children: ReactNode; staerke?: number; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const x = useSpring(0, { stiffness: 250, damping: 18, mass: 0.4 })
  const y = useSpring(0, { stiffness: 250, damping: 18, mass: 0.4 })
  return (
    <motion.span
      ref={ref}
      className={cn('inline-flex', className)}
      style={{ x, y }}
      onPointerMove={(e) => {
        if (e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - (r.left + r.width / 2)) * staerke)
        y.set((e.clientY - (r.top + r.height / 2)) * staerke)
      }}
      onPointerLeave={() => {
        x.set(0)
        y.set(0)
      }}
    >
      {children}
    </motion.span>
  )
}

/* ---------- Parallax-Hilfe für beliebige Elemente ---------- */
export function Parallax({ children, className, weg = 80 }: { children: ReactNode; className?: string; weg?: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [weg, -weg])
  return (
    <motion.div ref={ref} style={{ y }} className={className}>
      {children}
    </motion.div>
  )
}
