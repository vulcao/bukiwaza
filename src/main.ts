import './style.css'
import { loadConfig } from './config'
import { renderLanding } from './views/landing'
import { mountPractice } from './views/practice'

const root = document.getElementById('app')!
let teardown: (() => void) | null = null

function showError(message: string) {
  root.innerHTML = `<main class="mx-auto flex min-h-dvh max-w-md items-center justify-center p-6 text-center">
    <p>${message}</p></main>`
}

async function start() {
  let config
  try {
    config = await loadConfig()
  } catch (e) {
    showError(e instanceof Error ? e.message : 'Erro ao carregar a configuração.')
    return
  }

  const route = () => {
    teardown?.()
    teardown = null

    const match = location.hash.match(/^#\/pratica\/([\w-]+)$/)
    const weapon = match ? config.weapons[match[1]] : undefined

    if (weapon) {
      teardown = mountPractice(root, config, weapon, () => {
        location.hash = '#/'
      })
    } else {
      renderLanding(root, config)
    }
    window.scrollTo(0, 0)
  }

  window.addEventListener('hashchange', route)
  route()
}

void start()
