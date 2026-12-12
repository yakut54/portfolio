import { useState } from 'react'
import Modal from './Modal'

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
        className="login"
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
      >
        <h2>Вход</h2>
        <input
          type="password"
          placeholder="Пароль"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoFocus
        />
        {error && <div className="upload-error">{error}</div>}
        <button className="btn btn-primary" type="submit" disabled={busy}>
          {busy ? '…' : 'Войти'}
        </button>
      </form>
    </Modal>
  )
}
