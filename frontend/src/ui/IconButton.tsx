import type { ButtonHTMLAttributes } from 'react'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string
  danger?: boolean
}

export default function IconButton({ label, danger = false, className = '', ...rest }: Props) {
  return (
    <button
      className={['icon-btn', danger ? 'danger' : '', className].filter(Boolean).join(' ')}
      aria-label={label}
      title={label}
      {...rest}
    />
  )
}
