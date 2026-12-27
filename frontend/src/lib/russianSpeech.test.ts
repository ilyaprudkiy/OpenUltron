import { describe, expect, it } from 'vitest';
import { isPastEcho, STOP_WORDS } from './echo';
import { sttLanguage } from './utterance';
describe('Russian speech loop', () => {
  it('uses the multilingual Whisper Russian language code', () => expect(sttLanguage('ru-RU', true)).toBe('ru'));
  it('recognizes a stop request', () => expect(STOP_WORDS.test('Ультрон, подожди!')).toBe(true));
  it('does not reprocess Russian echo', () => expect(isPastEcho('сегодня будет прекрасная погода утром', ['сегодня будет прекрасная погода утром'])).toBe(true));
});
