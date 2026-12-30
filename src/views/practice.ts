import type { Config, Weapon } from '../types'
import { speak, stopSpeech } from '../speech'
import { countdown, createPauseController } from '../timer'
import { footer } from './footer'

const R = 45
const CIRC = 2 * Math.PI * R

interface Slot {
  label: string
  seconds: number
  description?: string
  kind: 'opening' | 'item' | 'closing'
  /** Posição 1..N entre as formas (apenas para kind "item"). */
  index: number
}

function buildSlots(w: Weapon): Slot[] {
  const rite = (steps: Weapon['items'] | undefined, kind: 'opening' | 'closing'): Slot[] =>
    (steps ?? []).map((s) => ({
      label: s.name,
      seconds: s.seconds,
      description: s.description,
      kind,
      index: 0,
    }))
  return [
    ...rite(w.opening, 'opening'),
    ...w.items.map((s, i) => ({
      label: s.name,
      seconds: s.seconds,
      description: s.description,
      kind: 'item' as const,
      index: i + 1,
    })),
    ...rite(w.closing, 'closing'),
  ]
}

const COUNTER_LABEL = { opening: 'Abertura', closing: 'Encerramento' } as const

async function requestWakeLock(): Promise<WakeLockSentinel | null> {
  try {
    return (await navigator.wakeLock?.request('screen')) ?? null
  } catch {
    return null
  }
}

/** Monta a tela de prática e devolve a função de limpeza. */
export function mountPractice(
  root: HTMLElement,
  config: Config,
  weapon: Weapon,
  onExit: () => void,
): () => void {
  const slots = buildSlots(weapon)
  const total = weapon.items.length

  root.innerHTML = `
    <main class="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6">
      <header class="pt-8 text-center">
        <h1 class="font-display text-2xl text-navy">${weapon.title}</h1>
        <p id="counter" class="mt-1 text-muted" aria-live="polite">&nbsp;</p>
      </header>

      <section class="flex flex-1 flex-col items-center justify-center gap-8 py-6">
        <div class="flex min-h-[7.5rem] flex-col items-center gap-2 text-center">
          <h2 id="name" class="font-display text-4xl leading-tight text-navy" aria-live="assertive"></h2>
          <p id="desc" class="text-base text-muted"></p>
        </div>
        <div class="relative aspect-square w-full max-w-[18rem]">
          <svg viewBox="0 0 100 100" class="size-full -rotate-90" aria-hidden="true">
            <circle cx="50" cy="50" r="${R}" fill="none" style="stroke:var(--color-brand)" stroke-opacity="0.15" stroke-width="5" />
            <circle id="ring" class="ring-progress" cx="50" cy="50" r="${R}" fill="none"
              style="stroke:var(--color-ring)" stroke-width="5" stroke-linecap="round"
              stroke-dasharray="${CIRC}" stroke-dashoffset="0" />
          </svg>
          <span id="secs" class="absolute inset-0 flex items-center justify-center font-display text-6xl tabular-nums text-navy"></span>
        </div>
      </section>

      <div class="mb-4 grid w-full grid-cols-4 gap-2">
        <button id="prev" type="button" aria-label="Etapa anterior"
          class="col-span-1 w-full rounded-2xl border border-brand/40 bg-surface px-2 py-4 text-center
                 font-display text-2xl tracking-wide text-navy active:scale-[0.98] active:bg-brand/15
                 hover:border-brand focus-visible:outline-2 focus-visible:outline-brand
                 disabled:cursor-not-allowed disabled:opacity-40 transition">
          &lt;&lt;
        </button>
        <button id="pause" type="button" aria-pressed="false"
          class="col-span-2 w-full rounded-2xl border border-brand/40 bg-surface px-2 py-4 text-center
                 font-display text-2xl tracking-wide text-navy active:scale-[0.98] active:bg-brand/15
                 hover:border-brand focus-visible:outline-2 focus-visible:outline-brand transition">
          Pausar
        </button>
        <button id="prox" type="button" aria-label="Próxima etapa"
          class="col-span-1 w-full rounded-2xl border border-brand/40 bg-surface px-2 py-4 text-center
                 font-display text-2xl tracking-wide text-navy active:scale-[0.98] active:bg-brand/15
                 hover:border-brand focus-visible:outline-2 focus-visible:outline-brand
                 disabled:cursor-not-allowed disabled:opacity-40 transition">
          &gt;&gt;
        </button>
      </div>
      <button id="finish" type="button"
        class="mx-auto mb-4 w-full max-w-xs rounded-2xl border border-alert bg-alert/10 px-6 py-4
               font-display text-lg font-medium text-alert active:bg-alert/25 focus-visible:outline-2 focus-visible:outline-brand">
        Finalizar
      </button>
      ${footer(config)}
    </main>`

  const $ = <T extends HTMLElement>(id: string) => root.querySelector<T>(`#${id}`)!
  const counter = $('counter')
  const name = $('name')
  const desc = $('desc')
  const ring = root.querySelector<SVGCircleElement>('#ring')!
  const secs = $('secs')
  const prev = $<HTMLButtonElement>('prev')
  const pause = $('pause')
  const prox = $<HTMLButtonElement>('prox')
  const finish = $('finish')
  const pauseController = createPauseController()

  pause.addEventListener('click', () => {
    pauseController.toggle()
    pause.textContent = pauseController.paused ? 'Continuar' : 'Pausar'
    pause.setAttribute('aria-pressed', String(pauseController.paused))
  })

  const ac = new AbortController()
  let activeCountdown: AbortController | null = null
  let currentIndex = 0
  let lock: WakeLockSentinel | null = null
  void requestWakeLock().then((l) => {
    if (ac.signal.aborted) void l?.release()
    else lock = l
  })

  const updateNavigation = () => {
    prev.disabled = currentIndex === 0
    prox.disabled = currentIndex >= slots.length - 1
  }

  const navigate = (direction: -1 | 1) => {
    const destination = currentIndex + direction
    if (destination < 0 || destination >= slots.length || ac.signal.aborted) return

    activeCountdown?.abort()
    activeCountdown = null
    currentIndex = destination
    updateNavigation()
    void runSlot()
  }

  prev.addEventListener('click', () => navigate(-1))
  prox.addEventListener('click', () => navigate(1))

  const cleanup = () => {
    ac.abort()
    activeCountdown?.abort()
    activeCountdown = null
    stopSpeech()
    void lock?.release()
  }

  finish.addEventListener('click', () => {
    cleanup()
    onExit()
  })

  function showCompletion() {
    pause.hidden = true
    counter.textContent = `${total} de ${total} concluídas`
    name.textContent = 'Série concluída'
    desc.textContent = ''
    secs.textContent = '✓'
    ring.style.strokeDashoffset = '0'
    ring.style.stroke = 'var(--color-ring)'
    speak('Série concluída')
    finish.textContent = 'Voltar ao início'
  }

  async function runSlot() {
    if (ac.signal.aborted) return
    const slot = slots[currentIndex]
    if (!slot) {
      showCompletion()
      return
    }

    pause.hidden = false
    finish.textContent = 'Finalizar'
    counter.textContent =
      slot.kind === 'item' ? `Forma ${slot.index} de ${total}` : COUNTER_LABEL[slot.kind]
    name.textContent = slot.label
    desc.textContent = slot.description ?? ''
    secs.textContent = String(slot.seconds)
    ring.style.strokeDashoffset = '0'
    ring.style.stroke = 'var(--color-ring)'
    speak(slot.label)

    const index = currentIndex
    const slotController = new AbortController()
    activeCountdown = slotController
    const done = await countdown(
      slot.seconds,
      (remaining, tot) => {
        ring.style.strokeDashoffset = String(CIRC * (1 - remaining / tot))
        ring.style.stroke = remaining / tot < 0.25 ? 'var(--color-alert)' : 'var(--color-ring)'
        secs.textContent = String(Math.ceil(remaining))
      },
      slotController.signal,
      pauseController,
    )

    if (activeCountdown === slotController) activeCountdown = null
    if (!done || ac.signal.aborted || currentIndex !== index) return
    if (index < slots.length - 1) {
      currentIndex = index + 1
      updateNavigation()
      void runSlot()
      return
    }
    showCompletion()
  }

  updateNavigation()
  void runSlot()
  return cleanup
}
