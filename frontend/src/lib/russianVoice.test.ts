import { describe, expect, it } from 'vitest';
import { chooseRussianVoice } from './russianVoice';
const voice = (lang: string, localService: boolean, name: string) => ({ lang, localService, name, default: false, voiceURI: name } as SpeechSynthesisVoice);
describe('Russian local voice selection', () => {
  const local = voice('ru-RU', true, 'Irina');
  const remote = voice('ru-RU', false, 'Cloud');
  it('only uses installed Russian voices', () => expect(chooseRussianVoice([remote, voice('en-US', true, 'English'), local])).toBe(local));
  it('never falls back to a cloud voice', () => expect(chooseRussianVoice([remote], 'Cloud')).toBeUndefined());
});
