import { cn } from '@/lib/cn'

/** CarPark24 Wortmarke: blaues Park-Schild mit "P" plus Schriftzug */
export function Logo({ hell = false, gross = false, nurZeichen = false, className }: { hell?: boolean; gross?: boolean; nurZeichen?: boolean; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <svg viewBox="0 0 64 64" className={cn('shrink-0', gross ? 'size-14' : 'size-9')} aria-hidden>
        <rect width="64" height="64" rx="16" fill={hell ? '#fff' : '#2F6BFF'} />
        <path d="M22 48V16h13.5c7.2 0 11.5 4.1 11.5 10.4S42.7 36.8 35.5 36.8H29V48h-7Zm7-17.2h6c3.2 0 5-1.6 5-4.4S38.2 22 35 22h-6v8.8Z" fill={hell ? '#2F6BFF' : '#fff'} />
      </svg>
      {!nurZeichen && (
        <span className={cn('h-section leading-none', gross ? 'text-4xl' : 'text-[1.35rem]')}>
          CarPark<span className={hell ? 'text-white/70' : 'text-brand-500'}>24</span>
        </span>
      )}
    </span>
  )
}
