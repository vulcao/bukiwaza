/**
 * Conta `seconds` segundos chamando `onTick(restante, total)` a cada frame.
 * Resolve `true` se terminou, `false` se `signal` foi abortado.
 */
export function countdown(
  seconds: number,
  onTick: (remaining: number, total: number) => void,
  signal: AbortSignal,
): Promise<boolean> {
  return new Promise((resolve) => {
    const start = performance.now()
    const total = seconds
    let raf = 0

    const finish = (ok: boolean) => {
      cancelAnimationFrame(raf)
      signal.removeEventListener('abort', onAbort)
      resolve(ok)
    }
    const onAbort = () => finish(false)
    signal.addEventListener('abort', onAbort)
    if (signal.aborted) return finish(false)

    const frame = (now: number) => {
      const remaining = Math.max(0, total - (now - start) / 1000)
      onTick(remaining, total)
      if (remaining <= 0) finish(true)
      else raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)
  })
}
