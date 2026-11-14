import { sha256, digestStringSha256 } from '../utils/crypto';

describe('sha256 pure JS utility', () => {
  it('hashes 1234 to the expected SHA-256 digest', () => {
    const expected = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';
    expect(sha256('1234')).toBe(expected);
  });

  it('async digestStringSha256 resolves correctly', async () => {
    const expected = '03ac674216f3e15c761ee1a5e255f067953623c8b388b4459e13f978d7c846f4';
    await expect(digestStringSha256('1234')).resolves.toBe(expected);
  });
});
