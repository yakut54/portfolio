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

  const save = useCallback(async (category: string, data: FormData) => {
    await updateService(category, data)
    setServices(await getServices())
  }, [])

  return { services, loaded, save }
}
