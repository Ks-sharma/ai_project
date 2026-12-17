import { useCallback, useEffect, useState } from 'react'
import { getCitizenIssues } from '../services/issueService'

export function useCitizenIssues() {
  const [issues, setIssues] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let active = true
    getCitizenIssues()
      .then((data) => {
        if (active) {
          setIssues(data)
          setError('')
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message || 'Unable to load your reports.')
        }
      })
      .finally(() => {
        if (active) setIsLoading(false)
      })

    return () => {
      active = false
    }
  }, [reloadKey])

  const reload = useCallback(() => {
    setIsLoading(true)
    setReloadKey((key) => key + 1)
  }, [])
  return { issues, isLoading, error, reload }
}
