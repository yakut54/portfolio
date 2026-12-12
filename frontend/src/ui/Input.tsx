import { forwardRef, type InputHTMLAttributes } from 'react'

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  bare?: boolean
}

const Input = forwardRef<HTMLInputElement, Props>(function Input(
  { bare = false, className = '', ...rest },
  ref,
) {
  const cls = bare ? className : ['input', className].filter(Boolean).join(' ')
  return <input className={cls} ref={ref} {...rest} />
})

export default Input
