import { useState } from 'react'
import Modal from './Modal'
import Input from '../ui/Input'
import Button from '../ui/Button'
import FormError from '../ui/FormError'

interface Props {
  onClose: () => void
  onLogin: (password: string) => Promise<void>
}

export default function LoginForm({ onClose, onLogin }: Props) {
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const submit = async () => {
    setBusy(true)
    setError(null)
    try {
      await onLogin(password)
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Неверный пароль')
      setBusy(false)
    }
  }

  return (
    <Modal onClose={onClose}>
      <form
        className="form"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <h2>Вход</h2>
        <Input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        <FormError error={error} />
        <Button type="submit" variant="primary" disabled={busy}>
          {busy ? '…' : 'Войти'}
        </Button>
      </form>
    </Modal>
  )
}
