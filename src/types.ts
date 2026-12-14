export interface Step {
  name: string
  /** Tempo, em segundos, que o usuário tem para executar o movimento. */
  seconds: number
  /** Texto opcional exibido sob o nome (não é falado). */
  description?: string
}

export interface Weapon {
  title: string
  button: string
  presentation: { text: string; seconds: number; description?: string }
  items: Step[]
}

export interface Config {
  version: string
  credits: string
  weapons: Record<string, Weapon>
}
