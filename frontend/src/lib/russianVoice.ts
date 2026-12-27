/** Russian speech via installed local OS voices. Never silently send text to a cloud voice. */
export const RUSSIAN_VOICE_HELP = 'Русский локальный голос не найден. В Windows откройте Настройки → Время и язык → Язык и регион, добавьте русский язык и компонент «Речь», затем перезапустите Ultron или откройте его в Edge.';

export function chooseRussianVoice(voices: SpeechSynthesisVoice[], name = ''): SpeechSynthesisVoice | undefined {
  const local = voices.filter(v => v.localService && /^ru(?:-|$)/i.test(v.lang));
  return local.find(v => name && v.name === name) ?? local.find(v => v.default) ?? local[0];
}

export async function speakRussianLocal(text: string, options: {
  rate?: number; voiceName?: string; signal?: AbortSignal; isCurrent?: () => boolean;
} = {}): Promise<void> {
  const current = () => !options.signal?.aborted && (options.isCurrent?.() ?? true);
  if (!current()) return;
  if (typeof speechSynthesis === 'undefined' || typeof SpeechSynthesisUtterance === 'undefined') throw new Error(RUSSIAN_VOICE_HELP);
  const synth = speechSynthesis;
  // Chromium enumerates installed voices asynchronously.
  if (!synth.getVoices().length) await new Promise<void>(resolve => {
    const finish = () => { clearTimeout(timer); synth.removeEventListener('voiceschanged', finish); resolve(); };
    const timer = setTimeout(finish, 1500);
    synth.addEventListener('voiceschanged', finish);
  });
  if (!current()) return;
  const voice = chooseRussianVoice(synth.getVoices(), options.voiceName);
  if (!voice) throw new Error(RUSSIAN_VOICE_HELP);
  await new Promise<void>((resolve, reject) => {
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = voice.lang;
    utterance.voice = voice;
    utterance.rate = options.rate ?? 1;
    const finish = (error?: Error) => {
      options.signal?.removeEventListener('abort', abort);
      utterance.onend = null;
      utterance.onerror = null;
      if (error && current()) reject(error); else resolve();
    };
    const abort = () => { finish(); synth.cancel(); };
    utterance.onend = () => finish();
    utterance.onerror = e => finish(new Error('Не удалось озвучить ответ: ' + e.error + '. ' + RUSSIAN_VOICE_HELP));
    options.signal?.addEventListener('abort', abort, { once: true });
    synth.speak(utterance);
  });
}
