import { useCallback, useEffect, useState } from 'react'
import type { Work } from '../types/work'
import { createWork, deleteWork, listWorks, moveWork } from '../api/client'

export function useWorks() {
  const [works, setWorks] = useState<Work[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const load = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      setWorks(await listWorks())
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Ошибка загрузки')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const add = useCallback(
    async (form: FormData) => {
      await createWork(form)
      await load()
    },
    [load],
  )

  const remove = useCallback(
    async (id: number) => {
      await deleteWork(id)
      await load()
    },
    [load],
  )

  const move = useCallback(
    async (id: number, direction: 'up' | 'down') => {
      await moveWork(id, direction)
      await load()
    },
    [load],
  )

  return { works, loading, error, add, remove, move, reload: load }
}
