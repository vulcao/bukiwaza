import type { Config } from './types'

export async function loadConfig(): Promise<Config> {
  const res = await fetch(`${import.meta.env.BASE_URL}config/exercises.json`, {
    cache: 'no-cache',
  })
  if (!res.ok) throw new Error(`Falha ao carregar configuração (${res.status})`)
  const data = (await res.json()) as Config
  for (const [id, w] of Object.entries(data.weapons)) {
    if (!w.items?.length) throw new Error(`"${id}" não tem itens`)
    for (const s of [w.presentation, ...w.items]) {
      if (!(s.seconds > 0)) throw new Error(`Tempo inválido em "${id}"`)
    }
  }
  return data
}
