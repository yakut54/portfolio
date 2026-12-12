import type { ButtonHTMLAttributes } from 'react'

type Variant = 'default' | 'primary' | 'ghost' | 'danger'

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant
}

export default function Button({ variant = 'default', className = '', ...rest }: Props) {
  const base = variant === 'default' ? 'btn' : `btn btn-${variant}`
  return <button className={[base, className].filter(Boolean).join(' ')} {...rest} />
}
