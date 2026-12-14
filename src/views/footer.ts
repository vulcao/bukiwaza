import type { Config } from '../types'

export function footer(config: Config): string {
  return `<footer class="py-4 text-center text-xs text-muted">
    ${config.credits} · v${config.version}
  </footer>`
}
