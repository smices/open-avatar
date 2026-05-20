const RANDOM_HASH_PREFIX = "op";

export function normalizeHash(hash: string): string {
  const trimmed = hash.trim();

  if (trimmed.length === 0) {
    throw new Error("Avatar hash must not be blank.");
  }

  return trimmed;
}

export function hashToSeed(hash: string): number {
  let value = 2166136261;

  for (let index = 0; index < hash.length; index += 1) {
    value ^= hash.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }

  return value >>> 0;
}

export function indexFromSeed(seed: number, length: number, salt: number): number {
  if (length <= 0) {
    throw new Error("Cannot select from an empty avatar part list.");
  }

  let mixed = seed + Math.imul(salt + 1, 0x9e3779b1);
  mixed ^= mixed >>> 16;
  mixed = Math.imul(mixed, 0x85ebca6b);
  mixed ^= mixed >>> 13;
  mixed = Math.imul(mixed, 0xc2b2ae35);
  mixed ^= mixed >>> 16;

  return (mixed >>> 0) % length;
}

function randomUint32(): number {
  const crypto = globalThis.crypto;

  if (crypto?.getRandomValues) {
    return crypto.getRandomValues(new Uint32Array(1))[0] ?? 0;
  }

  return Math.floor(Math.random() * 0x100000000) >>> 0;
}

export function createRandomHash(): string {
  return `${RANDOM_HASH_PREFIX}-${randomUint32().toString(36)}-${randomUint32().toString(36)}:${randomUint32().toString(36)}`;
}
