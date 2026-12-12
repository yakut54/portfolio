import Modal from './Modal'
import Button from '../ui/Button'

interface Props {
  title: string
  message: string
  confirmLabel?: string
  onCancel: () => void
  onConfirm: () => void
}

export default function ConfirmDialog({ title, message, confirmLabel = 'Удалить', onCancel, onConfirm }: Props) {
  return (
    <Modal onClose={onCancel}>
      <div className="form">
        <h2>{title}</h2>
        <p className="confirm-message">{message}</p>
        <div className="form-actions">
          <Button type="button" onClick={onCancel}>
            Отмена
          </Button>
          <Button type="button" variant="danger" onClick={onConfirm}>
            {confirmLabel}
          </Button>
        </div>
      </div>
    </Modal>
  )
}
