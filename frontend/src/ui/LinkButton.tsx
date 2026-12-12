import type { AnchorHTMLAttributes } from 'react'

type Variant = 'default' | 'primary' | 'ghost' | 'danger' | 'bare'

interface Props extends AnchorHTMLAttributes<HTMLAnchorElement> {
  variant?: Variant
}

export default function LinkButton({ variant = 'default', className = '', ...rest }: Props) {
  const base = variant === 'bare' ? '' : variant === 'default' ? 'btn' : `btn btn-${variant}`
  return <a className={[base, className].filter(Boolean).join(' ')} {...rest} />
}
