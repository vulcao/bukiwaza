import type { Config } from '../types'
import { unlockSpeech } from '../speech'
import { footer } from './footer'

export function renderLanding(root: HTMLElement, config: Config): void {
  const buttons = Object.entries(config.weapons)
    .map(
      ([id, w]) => `
      <a href="#/pratica/${id}" data-weapon
         class="block w-full rounded-2xl border border-brand/40 bg-surface px-6 py-6 text-center
                font-display text-2xl tracking-wide text-navy active:scale-[0.98] active:bg-brand/15
                hover:border-brand focus-visible:outline-2 focus-visible:outline-brand transition">
        ${w.button}
      </a>`,
    )
    .join('')

  root.innerHTML = `
    <main class="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6">
      <section class="flex flex-1 flex-col items-center justify-center gap-10 py-10">
        <img src="${import.meta.env.BASE_URL}logo.webp" alt="Aikido Belém Shikanai" class="size-60" />
        <div class="flex w-full flex-col gap-4">${buttons}</div>
      </section>
      ${footer(config)}
    </main>`

  // O toque libera a síntese de voz em celulares.
  root.querySelectorAll('[data-weapon]').forEach((a) => a.addEventListener('click', unlockSpeech))
}
