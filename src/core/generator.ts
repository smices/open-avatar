import { createRandomHash, hashToSeed, indexFromSeed, normalizeHash } from "./hash";
import {
  avatarParts,
  cloneAvatarPart,
  freezeAvatarParts,
  getPartCombinationCount
} from "./parts";
import { renderAvatarSvg, svgToDataUrl } from "./svg";
import type {
  AvatarOptions,
  AvatarPart,
  AvatarPartCategory,
  AvatarParts,
  AvatarResult,
  AvatarShape
} from "./types";

const SHAPE_COUNT = 3;
export const MAX_RANDOM_AVATAR_BATCH = 1000;
const SNAPSHOT_CATEGORIES: AvatarPartCategory[] = [
  "background",
  "hair",
  "skin",
  "expression",
  "beard",
  "clothing",
  "eyewear"
];

const FORCED_PART_PATTERN = /^([A-Za-z]+):([A-Za-z0-9-]+)$/;
const DEFAULT_EXCLUDED_PART_IDS: Partial<Record<AvatarPartCategory, ReadonlySet<string>>> = {
  background: new Set(["transparent"]),
  beard: new Set(["none"]),
  eyewear: new Set(["none"])
};
const FEMININE_HAIR_TOPS = new Set([
  "bob",
  "bun",
  "curly",
  "curvy",
  "frida",
  "froBand",
  "longButNotTooLong",
  "miaWallace",
  "straight01",
  "straight02",
  "straightAndStrand"
]);

function resolveShape(shape?: unknown): AvatarShape {
  return shape === "circle" || shape === "rounded-square" || shape === "square"
    ? shape
    : "rounded-square";
}

function getDiceBearValue(svg: string, optionName: string): string | undefined {
  return new RegExp(`data-dicebear-option="${optionName}" data-dicebear-value="([^"]+)"`).exec(
    svg
  )?.[1];
}

function parseForcedPartIds(hash: string): Partial<Record<AvatarPartCategory, string>> {
  const forcedParts: Partial<Record<AvatarPartCategory, string>> = {};

  for (const segment of hash.split("~").slice(1)) {
    const match = FORCED_PART_PATTERN.exec(segment);

    if (!match) {
      continue;
    }

    const category = match[1] as AvatarPartCategory;
    const partId = match[2];

    if (category in avatarParts) {
      forcedParts[category] = partId;
    }
  }

  return forcedParts;
}

function selectPart(
  category: AvatarPartCategory,
  seed: number,
  salt: number,
  forcedParts: Partial<Record<AvatarPartCategory, string>>
) {
  const catalogParts = avatarParts[category];
  const forcedPart = forcedParts[category]
    ? catalogParts.find((part) => part.id === forcedParts[category])
    : undefined;
  const excludedPartIds = DEFAULT_EXCLUDED_PART_IDS[category];
  const parts = forcedPart
    ? catalogParts
    : excludedPartIds
      ? catalogParts.filter((part) => !excludedPartIds.has(part.id))
      : catalogParts;

  return cloneAvatarPart(forcedPart ?? parts[indexFromSeed(seed, parts.length, salt)]);
}

function selectBeardPart(
  seed: number,
  forcedParts: Partial<Record<AvatarPartCategory, string>>,
  hair: AvatarPart
) {
  const forcedPart = forcedParts.beard
    ? avatarParts.beard.find((part) => part.id === forcedParts.beard)
    : undefined;

  if (forcedPart) {
    return cloneAvatarPart(forcedPart);
  }

  const hairTop = getDiceBearValue(hair.svg, "top");
  if (hairTop && FEMININE_HAIR_TOPS.has(hairTop)) {
    return cloneAvatarPart(avatarParts.beard.find((part) => part.id === "none") ?? avatarParts.beard[0]);
  }

  return selectPart("beard", seed, 5, forcedParts);
}

function selectAvatarParts(normalizedHash: string): AvatarParts {
  const seed = hashToSeed(normalizedHash);
  const forcedParts = parseForcedPartIds(normalizedHash);
  const hair = selectPart("hair", seed, 2, forcedParts);

  return freezeAvatarParts({
    background: selectPart("background", seed, 1, forcedParts),
    hair,
    skin: selectPart("skin", seed, 3, forcedParts),
    expression: selectPart("expression", seed, 4, forcedParts),
    beard: selectBeardPart(seed, forcedParts, hair),
    clothing: selectPart("clothing", seed, 6, forcedParts),
    eyewear: selectPart("eyewear", seed, 7, forcedParts)
  });
}

function createSnapshotHash(baseHash: string, parts: AvatarParts): string {
  const rootHash = baseHash.split("~")[0];
  const snapshotSuffix = SNAPSHOT_CATEGORIES.map(
    (category) => `~${category}:${parts[category].id}`
  ).join("");

  return `${rootHash}${snapshotSuffix}`;
}

export function getAvatarParts(hash: string): AvatarParts {
  return selectAvatarParts(normalizeHash(hash));
}

export function generateAvatarSvg(hash: string, options: AvatarOptions = {}): string {
  const normalizedHash = normalizeHash(hash);

  return renderAvatarSvg(
    selectAvatarParts(normalizedHash),
    resolveShape(options.shape),
    normalizedHash,
    options.title,
    options.size
  );
}

export function generateAvatarUrl(hash: string, options: AvatarOptions = {}): string {
  return svgToDataUrl(generateAvatarSvg(hash, options));
}

export function generateAvatar(hash: string, options: AvatarOptions = {}): AvatarResult {
  const normalizedHash = normalizeHash(hash);
  const shape = resolveShape(options.shape);
  const parts = selectAvatarParts(normalizedHash);
  const snapshotHash = createSnapshotHash(normalizedHash, parts);
  const svg = renderAvatarSvg(parts, shape, snapshotHash, options.title, options.size);

  return Object.freeze({
    hash: snapshotHash,
    svg,
    url: svgToDataUrl(svg),
    shape,
    parts
  });
}

export function generateRandomAvatar(options: AvatarOptions = {}): AvatarResult {
  return generateAvatar(createRandomHash(), options);
}

export function generateRandomAvatars(
  count: number,
  options: AvatarOptions = {}
): ReadonlyArray<AvatarResult> {
  if (!Number.isFinite(count) || count <= 0) {
    return Object.freeze([]);
  }

  const avatars: AvatarResult[] = [];
  const hashes = new Set<string>();
  const targetCount = Math.min(Math.floor(count), MAX_RANDOM_AVATAR_BATCH);
  const maxAttempts = targetCount * 5 + 10;
  let attempts = 0;

  while (avatars.length < targetCount && attempts < maxAttempts) {
    attempts += 1;
    const avatar = generateRandomAvatar(options);

    if (!hashes.has(avatar.hash)) {
      hashes.add(avatar.hash);
      avatars.push(avatar);
    }
  }

  for (let index = 0; avatars.length < targetCount; index += 1) {
    const fallbackHash = `op-fallback-${index.toString(36)}:0`;

    if (!hashes.has(fallbackHash)) {
      hashes.add(fallbackHash);
      avatars.push(generateAvatar(fallbackHash, options));
    }
  }

  return Object.freeze(avatars);
}

export function getTotalCombinations(): number {
  return getPartCombinationCount() * SHAPE_COUNT;
}
