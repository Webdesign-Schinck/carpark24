/* Kleine Hinweise unten rechts: const toast = useToast(); toast('Gespeichert') */
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Info } from 'lucide-react'

type Art = 'erfolg' | 'fehler' | 'info'
interface Toast { id: number; text: string; art: Art }
const Ctx = createContext<(text: string, art?: Art) => void>(() => {})

export function ToastProvider({ children }: { children: ReactNode }) {
  const [liste, setListe] = useState<Toast[]>([])
  const zeige = useCallback((text: string, art: Art = 'erfolg') => {
    const id = Date.now() + Math.random()
    setListe((l) => [...l, { id, text, art }])
    setTimeout(() => setListe((l) => l.filter((t) => t.id !== id)), 3600)
  }, [])
  return (
    <Ctx.Provider value={zeige}>
      {children}
      <div className="pointer-events-none fixed right-4 bottom-24 z-[90] flex flex-col items-end gap-2 sm:right-6">
        <AnimatePresence>
          {liste.map((t) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 16, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, x: 40 }}
              className="pointer-events-auto flex items-center gap-3 rounded-full bg-ink-900 py-3 pr-5 pl-4 text-sm font-semibold text-white shadow-2xl ring-1 ring-white/10"
            >
              {t.art === 'erfolg' && <CheckCircle2 className="size-5 text-success-500" />}
              {t.art === 'fehler' && <AlertTriangle className="size-5 text-danger-500" />}
              {t.art === 'info' && <Info className="size-5 text-brand-400" />}
              {t.text}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  )
}

export const useToast = () => useContext(Ctx)
