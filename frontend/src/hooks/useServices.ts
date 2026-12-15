import { useCallback, useEffect, useState } from 'react'
import { getServices, updateService } from '../api/client'
import type { ServiceCard } from '../types/service'

/**
 * Service cards for the landing page. `services` stays null while loading or
 * when the endpoint is unavailable — the page then renders the built-in
 * defaults, so the section never breaks.
 */
export function useServices() {
  const [services, setServices] = useState<ServiceCard[] | null>(null)
  const [loaded, setLoaded] = useState(false)

  const load = useCallback(async () => {
    try {
      setServices(await getServices())
    } catch {
      /* endpoint missing or offline: defaults stay on the page */
    } finally {
      setLoaded(true)
    }
  }, [])

  useEffect(() => {
    load()
  }, [load])

  // The PUT already answers with the saved row: patch the list in place instead
  // of a second request, so a failed refetch can never mask a successful save.
  const save = useCallback(async (category: string, data: FormData): Promise<ServiceCard> => {
    const saved = await updateService(category, data)
    setServices((current) => current?.map((item) => (item.category === saved.category ? saved : item)) ?? null)
    return saved
  }, [])

  return { services, loaded, save }
}
