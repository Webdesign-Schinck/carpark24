import clsx, { type ClassValue } from 'clsx'

/** Klassen zusammenführen: cn('a', bedingung && 'b') */
export const cn = (...k: ClassValue[]) => clsx(k)
