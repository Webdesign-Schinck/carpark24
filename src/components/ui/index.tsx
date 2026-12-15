/* =========================================================
   UI-Bausteine. Immer diese verwenden, damit alles einheitlich aussieht.
   Buttons sind immer Pillen, mit Hover-Animation, optional magnetisch mit Glanz.
   ========================================================= */
import { useEffect, useState, type ButtonHTMLAttributes, type ReactNode, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { X, ChevronLeft, ChevronRight, Car, ArrowUpRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { asset, initialen } from '@/lib/format'
import { Magnetic } from '@/components/motion'

export { Logo } from './Logo'

/* ---------- Button ---------- */
type Variante = 'primary' | 'dark' | 'light' | 'ghost' | 'outline' | 'outline-dark' | 'danger' | 'success'
type Groesse = 'sm' | 'md' | 'lg' | 'xl'
const VAR: Record<Variante, string> = {
  primary: 'bg-brand-500 text-white hover:bg-brand-600 shadow-[0_10px_30px_-10px_rgb(47_107_255/0.7)]',
  dark: 'bg-ink-900 text-white hover:bg-ink-800',
  light: 'bg-white text-ink-900 hover:bg-ink-50',
  ghost: 'bg-transparent hover:bg-current/8',
  outline: 'border border-ink-200 bg-white text-ink-900 hover:border-ink-900',
  'outline-dark': 'border border-white/20 text-white hover:border-white hover:bg-white/5',
  danger: 'bg-danger-500 text-white hover:brightness-95',
  success: 'bg-success-500 text-white hover:brightness-95',
}
const GR: Record<Groesse, string> = {
  sm: 'h-9 px-4 text-[0.82rem] gap-1.5',
  md: 'h-11 px-5 text-[0.92rem] gap-2',
  lg: 'h-14 px-7 text-base gap-2.5',
  xl: 'h-16 px-9 text-[1.05rem] gap-3',
}

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante
  groesse?: Groesse
  to?: string // interner Link
  href?: string // externer Link
  magnetisch?: boolean
  icon?: ReactNode
  iconRechts?: ReactNode
  laedt?: boolean
  block?: boolean
}

export function Button({ variante = 'primary', groesse = 'md', to, href, magnetisch, icon, iconRechts, laedt, block, className, children, ...rest }: BtnProps) {
  const cls = cn(
    'group/btn relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold whitespace-nowrap transition-[background,color,border,transform,box-shadow] duration-300 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50',
    VAR[variante], GR[groesse], block && 'w-full', className,
  )
  const inhalt = (
    <>
      {/* Glanz beim Hover */}
      <span className="pointer-events-none absolute inset-y-0 left-0 w-1/3 -translate-x-[120%] bg-gradient-to-r from-transparent via-white/35 to-transparent group-hover/btn:animate-shine" />
      {laedt ? <span className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" /> : icon}
      <span className="relative">{children}</span>
      {iconRechts && <span className="relative transition-transform duration-300 group-hover/btn:translate-x-1">{iconRechts}</span>}
    </>
  )
  let el: ReactNode
  if (to) el = <Link to={to} className={cls}>{inhalt}</Link>
  else if (href) el = <a href={href} target="_blank" rel="noreferrer" className={cls}>{inhalt}</a>
  else el = <button className={cls} disabled={laedt || rest.disabled} {...rest}>{inhalt}</button>
  return magnetisch ? <Magnetic className={block ? 'w-full' : undefined}>{el}</Magnetic> : <>{el}</>
}

/** Runder Icon-Button */
export function IconButton({ className, children, label, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) {
  return (
    <button aria-label={label} title={label} className={cn('inline-flex size-10 items-center justify-center rounded-full transition hover:bg-current/10 active:scale-95', className)} {...rest}>
      {children}
    </button>
  )
}

/** Textlink mit Pfeil */
export function PfeilLink({ to, children, className }: { to: string; children: ReactNode; className?: string }) {
  return (
    <Link to={to} className={cn('group inline-flex items-center gap-1.5 font-bold', className)}>
      <span className="bg-gradient-to-r from-current to-current bg-[length:0%_2px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 group-hover:bg-[length:100%_2px]">{children}</span>
      <ArrowUpRight className="size-4 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
    </Link>
  )
}

/* ---------- Badge ---------- */
type BadgeTon = 'neutral' | 'brand' | 'signal' | 'success' | 'danger' | 'info' | 'dark'
const TON: Record<BadgeTon, string> = {
  neutral: 'bg-ink-100 text-ink-700',
  brand: 'bg-brand-50 text-brand-700',
  signal: 'bg-signal-100 text-[#8a5a00]',
  success: 'bg-success-100 text-[#0b7a4d]',
  danger: 'bg-danger-100 text-[#b4231f]',
  info: 'bg-info-100 text-[#4b33d1]',
  dark: 'bg-ink-900 text-white',
}
export function Badge({ ton = 'neutral', children, className, punkt }: { ton?: BadgeTon; children: ReactNode; className?: string; punkt?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.72rem] font-bold whitespace-nowrap', TON[ton], className)}>
      {punkt && <span className="size-1.5 rounded-full bg-current" />}
      {children}
    </span>
  )
}

/* ---------- Avatar ---------- */
export function Avatar({ name, farbe = '#2F6BFF', groesse = 36, className }: { name: string; farbe?: string; groesse?: number; className?: string }) {
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-bold text-white', className)} style={{ width: groesse, height: groesse, background: farbe, fontSize: groesse * 0.38 }}>
      {initialen(name)}
    </span>
  )
}

/** Händler-Logo als Kürzel-Badge */
export function HaendlerBadge({ kuerzel, farbe, groesse = 44 }: { kuerzel: string; farbe: string; groesse?: number }) {
  return (
    <span className="inline-flex shrink-0 items-center justify-center rounded-2xl font-display font-extrabold text-white" style={{ width: groesse, height: groesse, background: farbe, fontSize: groesse * 0.32, fontStretch: '115%' }}>
      {kuerzel}
    </span>
  )
}

/* ---------- Fahrzeugbild mit Ersatzdarstellung ---------- */
export function FahrzeugBild({ src, alt, className, label }: { src?: string; alt: string; className?: string; label?: string }) {
  const [fehler, setFehler] = useState(!src)
  useEffect(() => setFehler(!src), [src])
  if (fehler)
    return (
      <div className={cn('relative flex items-center justify-center overflow-hidden bg-gradient-to-br from-ink-800 via-ink-850 to-ink-950', className)} role="img" aria-label={alt}>
        <div className="bg-lines absolute inset-0 opacity-60" />
        <div className="absolute -right-6 -bottom-10 size-48 rounded-full bg-brand-500/25 blur-3xl" />
        <div className="relative flex flex-col items-center gap-2 text-white/70">
          <Car className="size-10" strokeWidth={1.4} />
          {label && <span className="px-4 text-center text-xs font-bold tracking-wide">{label}</span>}
        </div>
      </div>
    )
  return <img src={asset(src!)} alt={alt} loading="lazy" onError={() => setFehler(true)} className={cn('object-cover', className)} />
}

/* ---------- Formularfelder ---------- */
interface FeldBasis { label?: string; hinweis?: string; fehler?: string; dunkel?: boolean }
export function Feld({ label, hinweis, fehler, dunkel, className, ...rest }: InputHTMLAttributes<HTMLInputElement> & FeldBasis) {
  return (
    <label className="block">
      {label && <span className={cn('label', dunkel ? 'text-white/80' : 'text-ink-700')}>{label}</span>}
      <input className={cn(dunkel ? 'field-dark' : 'field', fehler && 'border-danger-500', className)} {...rest} />
      {(fehler || hinweis) && <span className={cn('mt-1 block text-xs', fehler ? 'text-danger-500' : dunkel ? 'text-white/50' : 'text-ink-500')}>{fehler ?? hinweis}</span>}
    </label>
  )
}
export function Auswahl({ label, hinweis, fehler, dunkel, className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement> & FeldBasis) {
  return (
    <label className="block">
      {label && <span className={cn('label', dunkel ? 'text-white/80' : 'text-ink-700')}>{label}</span>}
      <select className={cn(dunkel ? 'field-dark [&>option]:text-ink-900' : 'field', 'appearance-none bg-[length:16px] bg-[right_1rem_center] bg-no-repeat pr-10', fehler && 'border-danger-500', className)}
        style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%238a93a3' stroke-width='2'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E")` }}
        {...rest}>
        {children}
      </select>
      {(fehler || hinweis) && <span className={cn('mt-1 block text-xs', fehler ? 'text-danger-500' : 'text-ink-500')}>{fehler ?? hinweis}</span>}
    </label>
  )
}
export function Textfeld({ label, hinweis, dunkel, className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement> & FeldBasis) {
  return (
    <label className="block">
      {label && <span className={cn('label', dunkel ? 'text-white/80' : 'text-ink-700')}>{label}</span>}
      <textarea className={cn(dunkel ? 'field-dark' : 'field', 'min-h-28 resize-y', className)} {...rest} />
      {hinweis && <span className="mt-1 block text-xs text-ink-500">{hinweis}</span>}
    </label>
  )
}
export function Checkbox({ label, checked, onChange, dunkel }: { label: ReactNode; checked: boolean; onChange: (v: boolean) => void; dunkel?: boolean }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span className={cn('mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-md border-2 transition peer-checked:border-brand-500 peer-checked:bg-brand-500 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-500/30', dunkel ? 'border-white/30' : 'border-ink-300')}>
        <svg viewBox="0 0 16 16" className={cn('size-3 text-white transition', checked ? 'opacity-100' : 'opacity-0')}><path d="M3 8.5 6.5 12 13 4.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" /></svg>
      </span>
      <span className={dunkel ? 'text-white/80' : 'text-ink-700'}>{label}</span>
    </label>
  )
}

/** Auswahl als große Kacheln (z. B. Verkaufswunsch im Funnel) */
export function Kachelwahl<T extends string>({ optionen, wert, onChange, dunkel, spalten = 3 }: {
  optionen: { wert: T; titel: string; text?: string; icon?: ReactNode }[]; wert: T | undefined; onChange: (v: T) => void; dunkel?: boolean; spalten?: 2 | 3 | 4
}) {
  return (
    <div className={cn('grid gap-3', spalten === 2 && 'sm:grid-cols-2', spalten === 3 && 'sm:grid-cols-3', spalten === 4 && 'grid-cols-2 sm:grid-cols-4')}>
      {optionen.map((o) => {
        const aktiv = o.wert === wert
        return (
          <button key={o.wert} type="button" onClick={() => onChange(o.wert)}
            className={cn('group relative rounded-2xl border p-4 text-left transition duration-300',
              dunkel ? (aktiv ? 'border-brand-500 bg-brand-500/15' : 'border-white/10 bg-white/[0.03] hover:border-white/30') : aktiv ? 'border-brand-500 bg-brand-50 ring-4 ring-brand-500/10' : 'border-ink-200 bg-white hover:border-ink-400')}>
            {o.icon && <span className={cn('mb-3 flex size-10 items-center justify-center rounded-xl transition', aktiv ? 'bg-brand-500 text-white' : dunkel ? 'bg-white/8 text-white' : 'bg-ink-100 text-ink-700')}>{o.icon}</span>}
            <span className="block font-bold">{o.titel}</span>
            {o.text && <span className={cn('mt-1 block text-sm', dunkel ? 'text-white/60' : 'text-ink-500')}>{o.text}</span>}
            <span className={cn('absolute top-4 right-4 size-5 rounded-full border-2 transition', aktiv ? 'border-brand-500 bg-brand-500 shadow-[inset_0_0_0_3px_white]' : dunkel ? 'border-white/25' : 'border-ink-300')} />
          </button>
        )
      })}
    </div>
  )
}

/* ---------- Karten, Kennzahlen, Leerzustand ---------- */
export function Karte({ children, className, titel, aktion }: { children: ReactNode; className?: string; titel?: ReactNode; aktion?: ReactNode }) {
  return (
    <section className={cn('card-light min-w-0 p-5 sm:p-6', className)}>
      {(titel || aktion) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {titel && <h3 className="h-card text-lg text-ink-900">{titel}</h3>}
          {aktion}
        </header>
      )}
      {children}
    </section>
  )
}

export function Kennzahl({ label, wert, trend, icon, ton = 'brand' }: { label: string; wert: ReactNode; trend?: { wert: string; positiv: boolean }; icon?: ReactNode; ton?: BadgeTon }) {
  return (
    <div className="card-light flex min-w-0 flex-col gap-3 p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-ink-500">{label}</span>
        {icon && <span className={cn('flex size-9 items-center justify-center rounded-xl', TON[ton])}>{icon}</span>}
      </div>
      <div className="price text-3xl text-ink-900">{wert}</div>
      {trend && <span className={cn('text-xs font-bold', trend.positiv ? 'text-success-500' : 'text-danger-500')}>{trend.positiv ? '▲' : '▼'} {trend.wert}</span>}
    </div>
  )
}

export function Leer({ icon, titel, text, aktion }: { icon?: ReactNode; titel: string; text?: string; aktion?: ReactNode }) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink-200 px-6 py-14 text-center">
      {icon && <span className="mb-4 flex size-14 items-center justify-center rounded-2xl bg-ink-100 text-ink-500">{icon}</span>}
      <p className="h-card text-lg text-ink-900">{titel}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-ink-500">{text}</p>}
      {aktion && <div className="mt-5">{aktion}</div>}
    </div>
  )
}

/* ---------- Tabs ---------- */
export function Tabs<T extends string>({ tabs, aktiv, onChange, className }: { tabs: { wert: T; label: string; anzahl?: number }[]; aktiv: T; onChange: (v: T) => void; className?: string }) {
  return (
    <div className={cn('scrollbar-none flex gap-1 overflow-x-auto rounded-full bg-ink-100 p-1', className)}>
      {tabs.map((t) => (
        <button key={t.wert} onClick={() => onChange(t.wert)} className={cn('relative shrink-0 rounded-full px-4 py-2 text-sm font-bold transition', aktiv === t.wert ? 'text-ink-900' : 'text-ink-500 hover:text-ink-900')}>
          {aktiv === t.wert && <motion.span layoutId={`tab-${tabs.map((x) => x.wert).join()}`} className="absolute inset-0 rounded-full bg-white shadow-sm" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
          <span className="relative">
            {t.label}
            {t.anzahl !== undefined && <span className="ml-1.5 text-ink-400">{t.anzahl}</span>}
          </span>
        </button>
      ))}
    </div>
  )
}

/* ---------- Modal ---------- */
export function Modal({ offen, onClose, titel, children, breite = 'max-w-lg', fuss }: { offen: boolean; onClose: () => void; titel?: ReactNode; children: ReactNode; breite?: string; fuss?: ReactNode }) {
  useEffect(() => {
    if (!offen) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [offen, onClose])
  return (
    <AnimatePresence>
      {offen && (
        <motion.div className="fixed inset-0 z-[85] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-ink-950/60 backdrop-blur-sm" onClick={onClose} />
          <motion.div
            role="dialog" aria-modal
            className={cn('relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white text-ink-900 shadow-2xl sm:rounded-3xl', breite)}
            initial={{ y: 40, opacity: 0, scale: 0.98 }} animate={{ y: 0, opacity: 1, scale: 1 }} exit={{ y: 30, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 320, damping: 30 }}
          >
            <header className="sticky top-0 z-10 flex items-center justify-between gap-4 border-b border-ink-100 bg-white/90 px-6 py-4 backdrop-blur">
              <h3 className="h-card text-lg">{titel}</h3>
              <IconButton label="Schließen" onClick={onClose}><X className="size-5" /></IconButton>
            </header>
            <div className="px-6 py-5">{children}</div>
            {fuss && <footer className="flex justify-end gap-3 border-t border-ink-100 px-6 py-4">{fuss}</footer>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Lightbox ---------- */
export function Lightbox({ bilder, index, onClose, onIndex, alt }: { bilder: string[]; index: number | null; onClose: () => void; onIndex: (i: number) => void; alt: string }) {
  useEffect(() => {
    if (index === null) return
    const key = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowRight') onIndex((index + 1) % bilder.length)
      if (e.key === 'ArrowLeft') onIndex((index - 1 + bilder.length) % bilder.length)
    }
    window.addEventListener('keydown', key)
    return () => window.removeEventListener('keydown', key)
  }, [index, bilder.length, onClose, onIndex])
  return (
    <AnimatePresence>
      {index !== null && (
        <motion.div className="fixed inset-0 z-[96] flex items-center justify-center bg-ink-950/95 backdrop-blur" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <AnimatePresence mode="wait">
            <motion.div key={index} className="w-[min(92vw,1400px)]" initial={{ opacity: 0, scale: 0.96, filter: 'blur(8px)' }} animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }} exit={{ opacity: 0 }} onClick={(e) => e.stopPropagation()}
              drag="x" dragConstraints={{ left: 0, right: 0 }} onDragEnd={(_, info) => { if (info.offset.x < -80) onIndex((index + 1) % bilder.length); if (info.offset.x > 80) onIndex((index - 1 + bilder.length) % bilder.length) }}>
              <FahrzeugBild src={bilder[index]} alt={alt} className="aspect-[3/2] w-full rounded-2xl" />
            </motion.div>
          </AnimatePresence>
          <IconButton label="Schließen" onClick={onClose} className="absolute top-5 right-5 bg-white/10 text-white"><X className="size-5" /></IconButton>
          {bilder.length > 1 && (
            <>
              <IconButton label="Vorheriges Bild" onClick={(e) => { e.stopPropagation(); onIndex((index - 1 + bilder.length) % bilder.length) }} className="absolute left-4 size-12 bg-white/10 text-white"><ChevronLeft /></IconButton>
              <IconButton label="Nächstes Bild" onClick={(e) => { e.stopPropagation(); onIndex((index + 1) % bilder.length) }} className="absolute right-4 size-12 bg-white/10 text-white"><ChevronRight /></IconButton>
            </>
          )}
          <span className="absolute bottom-6 rounded-full bg-white/10 px-4 py-1.5 text-sm font-bold text-white">{index + 1} / {bilder.length}</span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ---------- Abschnittsüberschrift ---------- */
export function Abschnitt({ eyebrow, titel, text, dunkel, zentriert, className }: { eyebrow?: string; titel: ReactNode; text?: ReactNode; dunkel?: boolean; zentriert?: boolean; className?: string }) {
  return (
    <div className={cn('max-w-3xl', zentriert && 'mx-auto text-center', className)}>
      {eyebrow && <span className={cn('eyebrow', dunkel ? 'text-brand-400' : 'text-brand-600')}><span className="h-px w-6 bg-current" />{eyebrow}</span>}
      <h2 className={cn('h-section mt-4 text-4xl sm:text-5xl lg:text-6xl', dunkel ? 'text-white' : 'text-ink-900')}>{titel}</h2>
      {text && <p className={cn('mt-5 text-lg leading-relaxed', dunkel ? 'text-white/65' : 'text-ink-500')}>{text}</p>}
    </div>
  )
}

/* ---------- Marken-Icons (Originallogos in Originalfarben) ---------- */
export function WhatsAppIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden>
      <path fill="currentColor" d="M16.04 3C8.86 3 3.02 8.83 3.02 16c0 2.29.6 4.53 1.74 6.5L3 29l6.68-1.74A13 13 0 0 0 16.04 29C23.2 29 29 23.17 29 16S23.2 3 16.04 3Zm0 23.8c-2.02 0-4-.54-5.72-1.57l-.41-.24-3.97 1.03 1.06-3.86-.27-.4A10.77 10.77 0 0 1 5.2 16c0-5.97 4.86-10.82 10.84-10.82 5.97 0 10.8 4.85 10.8 10.82 0 5.96-4.84 10.8-10.8 10.8Zm5.94-8.1c-.33-.16-1.93-.95-2.23-1.06-.3-.11-.52-.16-.73.16-.22.33-.84 1.06-1.03 1.27-.19.22-.38.25-.7.08-.33-.16-1.38-.5-2.62-1.61-.97-.86-1.62-1.93-1.81-2.25-.19-.33-.02-.5.14-.66.15-.15.33-.38.49-.57.16-.19.22-.33.33-.54.1-.22.05-.41-.03-.57-.08-.16-.73-1.76-1-2.41-.27-.63-.54-.55-.73-.56h-.62c-.22 0-.57.08-.87.41-.3.33-1.14 1.11-1.14 2.71 0 1.6 1.17 3.15 1.33 3.37.16.22 2.3 3.5 5.56 4.9.78.34 1.39.54 1.86.69.78.25 1.5.21 2.06.13.63-.09 1.93-.79 2.2-1.55.27-.76.27-1.41.19-1.55-.08-.14-.3-.22-.62-.38Z" />
    </svg>
  )
}
export function GoogleIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5Z" />
      <path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7Z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44Z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3a12 12 0 0 1-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5Z" />
    </svg>
  )
}
