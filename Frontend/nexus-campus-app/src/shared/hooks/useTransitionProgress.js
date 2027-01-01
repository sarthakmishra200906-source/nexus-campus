import { useCallback, useEffect, useRef, useState } from 'react'

const minimumTransitionMs = 650
const maximumProgressMs = 8000
const completionPollMs = 150

export default function useTransitionProgress(isLoading = false) {
  const [isTransitioning, setIsTransitioning] = useState(false)
  const [progress, setProgress] = useState(0)
  const [transitionId, setTransitionId] = useState(0)
  const transitionStartedAt = useRef(0)
  const progressTimer = useRef(null)
  const isLoadingRef = useRef(isLoading)

  useEffect(() => {
    isLoadingRef.current = isLoading
  }, [isLoading])

  useEffect(() => {
    if (!isTransitioning) return undefined

    let timer
    function completeWhenReady() {
      const elapsed = Date.now() - transitionStartedAt.current
      if (elapsed < minimumTransitionMs || (isLoadingRef.current && elapsed < maximumProgressMs)) {
        timer = window.setTimeout(completeWhenReady, completionPollMs)
        return
      }

      setProgress(100)
      timer = window.setTimeout(() => {
        setIsTransitioning(false)
        setProgress(0)
      }, 180)
    }

    timer = window.setTimeout(completeWhenReady, completionPollMs)
    return () => window.clearTimeout(timer)
  }, [isTransitioning, transitionId])

  useEffect(() => () => window.clearTimeout(progressTimer.current), [])

  const startTransition = useCallback(() => {
    window.clearTimeout(progressTimer.current)
    transitionStartedAt.current = Date.now()
    setProgress(18)
    setIsTransitioning(true)
    setTransitionId((currentId) => currentId + 1)
    progressTimer.current = window.setTimeout(() => setProgress(82), 220)
  }, [])

  return { isTransitioning, progress, startTransition }
}
