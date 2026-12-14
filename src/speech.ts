const synth: SpeechSynthesis | undefined =
  'speechSynthesis' in window ? window.speechSynthesis : undefined

/**
 * Navegadores móveis só liberam a voz depois de um toque do usuário.
 * Chame isto dentro do handler de clique da landing.
 */
export function unlockSpeech(): void {
  if (!synth) return
  const u = new SpeechSynthesisUtterance(' ')
  u.volume = 0
  synth.speak(u)
}

function pickVoice(): SpeechSynthesisVoice | undefined {
  const voices = synth?.getVoices() ?? []
  return (
    voices.find((v) => v.lang === 'pt-BR') ??
    voices.find((v) => v.lang.toLowerCase().startsWith('pt'))
  )
}

export function speak(text: string): void {
  if (!synth) return
  synth.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = 'pt-BR'
  const voice = pickVoice()
  if (voice) u.voice = voice
  u.rate = 0.95
  synth.speak(u)
}

export function stopSpeech(): void {
  synth?.cancel()
}
