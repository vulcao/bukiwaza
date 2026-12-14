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
  /** Etapas de abertura (ex.: apresentação, cumprimento, saque). */
  opening?: Step[]
  items: Step[]
  /** Etapas de encerramento (ex.: guardar a arma, cumprimento final). */
  closing?: Step[]
  /** Formato antigo, aceito por compatibilidade: vira a abertura. */
  presentation?: { text: string; seconds: number; description?: string }
}

export interface Config {
  version: string
  credits: string
  weapons: Record<string, Weapon>
}
