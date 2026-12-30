export interface PauseController {
  readonly paused: boolean
  toggle(): void
  subscribe(listener: (paused: boolean) => void): () => void
}

export function createPauseController(): PauseController {
  let paused = false
  const listeners = new Set<(paused: boolean) => void>()

  return {
    get paused() {
      return paused
    },
    toggle() {
      paused = !paused
      listeners.forEach((listener) => listener(paused))
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
  }
}

/**
 * Conta `seconds` segundos chamando `onTick(restante, total)` a cada frame.
 * Resolve `true` se terminou, `false` se `signal` foi abortado.
 */
export function countdown(
  seconds: number,
  onTick: (remaining: number, total: number) => void,
  signal: AbortSignal,
  pauseController: PauseController = createPauseController(),
): Promise<boolean> {
  return new Promise((resolve) => {
    let start = performance.now()
    const total = seconds
    let raf = 0
    let pausedAt = pauseController.paused ? start : null
    let settled = false

    const finish = (ok: boolean) => {
      settled = true
      cancelAnimationFrame(raf)
      signal.removeEventListener('abort', onAbort)
      unsubscribe()
      resolve(ok)
    }
    const onAbort = () => finish(false)
    const schedule = () => {
      if (!settled && !pauseController.paused) raf = requestAnimationFrame(frame)
    }
    const unsubscribe = pauseController.subscribe((paused) => {
      if (paused) {
        pausedAt = performance.now()
        cancelAnimationFrame(raf)
      } else if (pausedAt !== null) {
        start += performance.now() - pausedAt
        pausedAt = null
        schedule()
      }
    })
    signal.addEventListener('abort', onAbort)
    if (signal.aborted) return finish(false)

    const frame = (now: number) => {
      const remaining = Math.max(0, total - (now - start) / 1000)
      onTick(remaining, total)
      if (remaining <= 0) finish(true)
      else schedule()
    }
    schedule()
  })
}
