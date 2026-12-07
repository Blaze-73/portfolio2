import type { ReactNode } from 'react'
import { cn } from '../../lib/utils'

interface ButtonProps {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'ghost'
  href?: string
  type?: 'button' | 'submit' | 'reset'
  className?: string
  disabled?: boolean
  onClick?: () => void
}

const baseStyles =
  'inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-medium transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:ring-offset-2 focus:ring-offset-[var(--bg)]'

const variants = {
  primary:
    'bg-[var(--accent)] text-white hover:opacity-95 shadow-[0_0_15px_rgba(170,59,255,0.3)] hover:shadow-[0_0_25px_rgba(170,59,255,0.5)] active:scale-[0.97] hover:-translate-y-0.5',
  secondary:
    'border border-[var(--border)] text-[var(--text-h)] hover:border-[var(--accent)] hover:text-[var(--accent)] hover:shadow-[0_0_15px_rgba(170,59,255,0.2)]',
  ghost: 'text-[var(--text)] hover:text-[var(--accent)] hover:shadow-[0_0_10px_rgba(170,59,255,0.15)]',
}

export function Button({ children, variant = 'primary', href, type, className, disabled, onClick }: ButtonProps) {
  const classes = cn(baseStyles, variants[variant], disabled && 'pointer-events-none opacity-50', className)

  if (href) {
    return (
      <a href={href} className={classes}>
        {children}
      </a>
    )
  }

  return (
    <button type={type ?? 'button'} onClick={onClick} disabled={disabled} className={classes}>
      {children}
    </button>
  )
}
