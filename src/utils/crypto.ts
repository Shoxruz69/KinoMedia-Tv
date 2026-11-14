/**
 * Pure JavaScript SHA-256 implementation.
 * Zero native module dependencies - works seamlessly in Expo Go, bare React Native, Web, and Node.
 */

function rightRotate(value: number, amount: number): number {
  return (value >>> amount) | (value << (32 - amount));
}

export function sha256(ascii: string): string {
  const mathPow = Math.pow;
  const maxWord = mathPow(2, 32);
  let i = 0;
  let j = 0;
  let result = '';

  const words: number[] = [];
  const asciiBitLength = ascii.length * 8;

  let hash: number[] = [];
  const k: number[] = [];
  let primeCounter = 0;

  const isComposite: Record<number, number> = {};
  for (let candidate = 2; primeCounter < 64; candidate++) {
    if (!isComposite[candidate]) {
      for (i = 0; i < 313; i += candidate) {
        isComposite[i] = candidate;
      }
      hash[primeCounter] = (mathPow(candidate, 0.5) * maxWord) | 0;
      k[primeCounter++] = (mathPow(candidate, 1 / 3) * maxWord) | 0;
    }
  }

  hash = hash.slice(0, 8);

  ascii += '\x80';
  while ((ascii.length % 64) - 56) ascii += '\x00';
  for (i = 0; i < ascii.length; i++) {
    j = ascii.charCodeAt(i);
    words[i >> 2] = (words[i >> 2] || 0) | (j << (((3 - i) % 4) * 8));
  }
  words[words.length] = (asciiBitLength / maxWord) | 0;
  words[words.length] = asciiBitLength | 0;

  for (j = 0; j < words.length; ) {
    const w = words.slice(j, (j += 16));
    const oldHash = hash.slice(0);
    hash = hash.slice(0, 8);

    for (i = 0; i < 64; i++) {
      const s0 =
        rightRotate(w[i - 15] || 0, 7) ^
        rightRotate(w[i - 15] || 0, 18) ^
        ((w[i - 15] || 0) >>> 3);
      const s1 =
        rightRotate(w[i - 2] || 0, 17) ^
        rightRotate(w[i - 2] || 0, 19) ^
        ((w[i - 2] || 0) >>> 10);
      w[i] =
        i < 16
          ? w[i] || 0
          : (((w[i - 16] || 0) + s0 + (w[i - 7] || 0) + s1) | 0);

      const s1_ch =
        rightRotate(hash[4] || 0, 6) ^
        rightRotate(hash[4] || 0, 11) ^
        rightRotate(hash[4] || 25, 25);
      const ch =
        ((hash[4] || 0) & (hash[5] || 0)) ^
        (~(hash[4] || 0) & (hash[6] || 0));
      const temp1 =
        (((hash[7] || 0) + s1_ch + ch + (k[i] || 0) + (w[i] || 0)) | 0);

      const s0_maj =
        rightRotate(hash[0] || 0, 2) ^
        rightRotate(hash[0] || 0, 13) ^
        rightRotate(hash[0] || 0, 22);
      const maj =
        ((hash[0] || 0) & (hash[1] || 0)) ^
        ((hash[0] || 0) & (hash[2] || 0)) ^
        ((hash[1] || 0) & (hash[2] || 0));
      const temp2 = ((s0_maj + maj) | 0);

      hash = [((temp1 + temp2) | 0), ...hash];
      hash[4] = (((hash[4] || 0) + temp1) | 0);
    }

    for (i = 0; i < 8; i++) {
      hash[i] = (((hash[i] || 0) + (oldHash[i] || 0)) | 0);
    }
  }

  for (i = 0; i < 8; i++) {
    for (j = 3; j + 1; j--) {
      const b = ((hash[i] || 0) >> (j * 8)) & 255;
      result += (b < 16 ? '0' : '') + b.toString(16);
    }
  }
  return result;
}

export async function digestStringSha256(text: string): Promise<string> {
  return sha256(text);
}
