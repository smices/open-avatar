import { createAvatar } from "@dicebear/core";
import * as avataaars from "@dicebear/avataaars";
import type { Options as DiceBearAvataaarsOptions } from "@dicebear/avataaars";
import type { StyleOptions } from "@dicebear/core";
import { hashToSeed } from "./hash";
import type { AvatarParts, AvatarShape } from "./types";

const DATA_URL_PREFIX = "data:image/svg+xml;charset=UTF-8,";
const DEFAULT_SIZE = 256;
const MAX_SIZE = 1024;

type AccessoriesOption = NonNullable<DiceBearAvataaarsOptions["accessories"]>[number];
type ClothingOption = NonNullable<DiceBearAvataaarsOptions["clothing"]>[number];
type EyebrowsOption = NonNullable<DiceBearAvataaarsOptions["eyebrows"]>[number];
type EyesOption = NonNullable<DiceBearAvataaarsOptions["eyes"]>[number];
type FacialHairOption = NonNullable<DiceBearAvataaarsOptions["facialHair"]>[number];
type MouthOption = NonNullable<DiceBearAvataaarsOptions["mouth"]>[number];
type TopOption = NonNullable<DiceBearAvataaarsOptions["top"]>[number];

function escapeText(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function resolveSize(size: number | undefined): number {
  if (typeof size !== "number" || !Number.isFinite(size) || size <= 0) {
    return DEFAULT_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_SIZE);
}

function resolveRadius(shape: AvatarShape): number {
  if (shape === "circle") {
    return 50;
  }

  if (shape === "square") {
    return 0;
  }

  return 18;
}

function getDiceBearValue(svg: string, optionName: string): string | undefined {
  return new RegExp(`data-dicebear-option="${optionName}" data-dicebear-value="([^"]+)"`).exec(
    svg
  )?.[1];
}

function getTypedDiceBearValue<Value extends string>(
  svg: string,
  optionName: string
): Value | undefined {
  return getDiceBearValue(svg, optionName) as Value | undefined;
}

function getBackgroundColor(parts: AvatarParts): string | undefined {
  const value = /data-openavatar-background-color="([^"]+)"/.exec(parts.background.svg)?.[1];

  return value && value !== "transparent" ? value : undefined;
}

function getBackgroundStyle(parts: AvatarParts): string | undefined {
  return /data-openavatar-background-style="([^"]+)"/.exec(parts.background.svg)?.[1];
}

function getBackgroundAccents(parts: AvatarParts): string[] {
  const value = /data-openavatar-background-accents="([^"]+)"/.exec(parts.background.svg)?.[1];

  return value ? value.split(",").filter(Boolean) : [];
}

function randomUnit(seed: number, salt: number): number {
  let value = seed + Math.imul(salt + 1, 0x9e3779b1);
  value ^= value >>> 16;
  value = Math.imul(value, 0x85ebca6b);
  value ^= value >>> 13;
  value = Math.imul(value, 0xc2b2ae35);
  value ^= value >>> 16;

  return (value >>> 0) / 0x100000000;
}

function randomRange(seed: number, salt: number, min: number, max: number): number {
  return Math.round(min + randomUnit(seed, salt) * (max - min));
}

function createBackgroundGroup(seed: number, content: string): string {
  return `<g data-openavatar-background-seed="${seed}">${content}</g>`;
}

function createTrianglifyBackground(base: string, accents: string[], seed: number): string {
  const colors = [base, ...accents];

  return createBackgroundGroup(seed, [
    `<rect fill="#${base}" width="280" height="280" x="0" y="0" />`,
    `<path d="M0 0h70L0 70Z" fill="#${colors[1] ?? base}" opacity=".82"/>`,
    `<path d="M${randomRange(seed, 1, 54, 92)} 0h${randomRange(seed, 2, 72, 118)}L${randomRange(seed, 3, 24, 72)} ${randomRange(seed, 4, 96, 138)}Z" fill="#${colors[2] ?? base}" opacity=".7"/>`,
    `<path d="M${randomRange(seed, 5, 142, 184)} 0h${randomRange(seed, 6, 88, 132)}v${randomRange(seed, 7, 68, 112)}L${randomRange(seed, 8, 96, 138)} ${randomRange(seed, 9, 52, 92)}Z" fill="#${colors[3] ?? base}" opacity=".62"/>`,
    `<path d="M0 ${randomRange(seed, 10, 60, 90)}l${randomRange(seed, 11, 30, 64)} ${randomRange(seed, 12, 36, 68)}L0 ${randomRange(seed, 13, 154, 198)}Z" fill="#${colors[4] ?? base}" opacity=".68"/>`,
    `<path d="M${randomRange(seed, 14, 28, 62)} ${randomRange(seed, 15, 102, 134)} ${randomRange(seed, 16, 96, 134)} ${randomRange(seed, 17, 58, 88)}l${randomRange(seed, 18, 48, 82)} ${randomRange(seed, 19, 68, 100)}-${randomRange(seed, 20, 72, 108)} ${randomRange(seed, 21, 32, 56)}Z" fill="#${colors[1] ?? base}" opacity=".58"/>`,
    `<path d="M${randomRange(seed, 22, 162, 204)} ${randomRange(seed, 23, 136, 174)} 280 ${randomRange(seed, 24, 76, 112)}v${randomRange(seed, 25, 84, 120)}l-${randomRange(seed, 26, 52, 82)} ${randomRange(seed, 27, 34, 58)}Z" fill="#${colors[2] ?? base}" opacity=".74"/>`,
    `<path d="M0 ${randomRange(seed, 28, 166, 194)}l${randomRange(seed, 29, 72, 104)} ${randomRange(seed, 30, 18, 34)}-${randomRange(seed, 31, 30, 54)} 80H0Z" fill="#${colors[3] ?? base}" opacity=".6"/>`,
    `<path d="M${randomRange(seed, 32, 72, 104)} ${randomRange(seed, 33, 188, 214)}l${randomRange(seed, 34, 76, 108)}-${randomRange(seed, 35, 34, 58)} ${randomRange(seed, 36, 24, 42)} ${randomRange(seed, 37, 68, 96)}-${randomRange(seed, 38, 52, 82)} ${randomRange(seed, 39, 34, 58)}H${randomRange(seed, 40, 34, 60)}Z" fill="#${colors[4] ?? base}" opacity=".7"/>`,
    `<path d="M${randomRange(seed, 41, 194, 226)} ${randomRange(seed, 42, 224, 250)}l${randomRange(seed, 43, 54, 86)}-${randomRange(seed, 44, 34, 60)}v90H${randomRange(seed, 45, 126, 164)}Z" fill="#${colors[1] ?? base}" opacity=".64"/>`
  ].join(""));
}

function createMeteorBackground(base: string, accents: string[], seed: number): string {
  const colors = [base, ...accents];

  return createBackgroundGroup(seed, [
    `<rect fill="#${base}" width="280" height="280" x="0" y="0" />`,
    `<path d="M-30 74 84-40" stroke="#${colors[1] ?? base}" stroke-width="18" stroke-linecap="round" opacity=".7"/>`,
    `<path d="M${randomRange(seed, 1, 8, 48)} ${randomRange(seed, 2, 176, 226)} ${randomRange(seed, 3, 194, 240)} ${randomRange(seed, 4, -10, 34)}" stroke="#${colors[2] ?? base}" stroke-width="${randomRange(seed, 5, 8, 14)}" stroke-linecap="round" opacity=".64"/>`,
    `<path d="M${randomRange(seed, 6, 118, 164)} 298 ${randomRange(seed, 7, 286, 326)} ${randomRange(seed, 8, 104, 152)}" stroke="#${colors[3] ?? base}" stroke-width="${randomRange(seed, 9, 12, 20)}" stroke-linecap="round" opacity=".56"/>`,
    `<circle cx="${randomRange(seed, 10, 64, 108)}" cy="${randomRange(seed, 11, 62, 104)}" r="${randomRange(seed, 12, 10, 18)}" fill="#${colors[1] ?? base}" opacity=".82"/>`,
    `<circle cx="${randomRange(seed, 13, 194, 236)}" cy="${randomRange(seed, 14, 52, 96)}" r="${randomRange(seed, 15, 7, 13)}" fill="#${colors[4] ?? base}" opacity=".76"/>`,
    `<circle cx="${randomRange(seed, 16, 128, 176)}" cy="${randomRange(seed, 17, 188, 228)}" r="${randomRange(seed, 18, 9, 16)}" fill="#${colors[2] ?? base}" opacity=".68"/>`
  ].join(""));
}

function createWaveBackground(base: string, accents: string[], seed: number): string {
  const colors = [base, ...accents];
  const top = randomRange(seed, 1, 76, 116);
  const middle = randomRange(seed, 2, 138, 172);
  const bottom = randomRange(seed, 3, 204, 232);

  return createBackgroundGroup(seed, [
    `<rect fill="#${base}" width="280" height="280" x="0" y="0" />`,
    `<path d="M0 ${top}c${randomRange(seed, 4, 34, 54)}-${randomRange(seed, 5, 26, 42)} ${randomRange(seed, 6, 72, 94)}-${randomRange(seed, 7, 26, 42)} ${randomRange(seed, 8, 112, 136)} 0s${randomRange(seed, 9, 72, 94)} ${randomRange(seed, 10, 26, 42)} 156 0v184H0Z" fill="#${colors[1] ?? base}" opacity=".62"/>`,
    `<path d="M0 ${middle}c${randomRange(seed, 11, 38, 58)}-${randomRange(seed, 12, 20, 34)} ${randomRange(seed, 13, 78, 102)}-${randomRange(seed, 14, 20, 34)} ${randomRange(seed, 15, 124, 146)} 0s${randomRange(seed, 16, 78, 100)} ${randomRange(seed, 17, 20, 34)} 148 0v124H0Z" fill="#${colors[2] ?? base}" opacity=".72"/>`,
    `<path d="M0 ${bottom}c${randomRange(seed, 18, 42, 62)}-${randomRange(seed, 19, 14, 26)} ${randomRange(seed, 20, 86, 108)}-${randomRange(seed, 21, 14, 26)} 140 0s${randomRange(seed, 22, 76, 96)} ${randomRange(seed, 23, 14, 26)} 140 0v60H0Z" fill="#${colors[3] ?? base}" opacity=".7"/>`
  ].join(""));
}

function createCustomBackground(parts: AvatarParts, hash: string): string {
  const style = getBackgroundStyle(parts);
  const color = getBackgroundColor(parts);
  const accents = getBackgroundAccents(parts);
  const rootHash = hash.split("~")[0] || hash;
  const seed = hashToSeed(`${rootHash}:background`);

  if (!color || !style || style === "solid") {
    return "";
  }

  if (style === "trianglify") {
    return createTrianglifyBackground(color, accents, seed);
  }

  if (style === "meteor") {
    return createMeteorBackground(color, accents, seed);
  }

  if (style === "wave") {
    return createWaveBackground(color, accents, seed);
  }

  return "";
}

function addCustomBackground(svg: string, parts: AvatarParts, hash: string): string {
  const background = createCustomBackground(parts, hash);

  return background ? svg.replace(/(<g mask="url\(#viewboxMask\)">)/, `$1${background}`) : svg;
}

function addOptionalTitle(svg: string, title?: string): string {
  const titleMarkup = title ? `<title>${escapeText(title)}</title>` : "";

  return svg.replace("<svg ", `<svg role="img" `).replace(/(<svg[^>]*>)/, `$1${titleMarkup}`);
}

function buildDiceBearOptions(
  parts: AvatarParts,
  shape: AvatarShape,
  hash: string,
  size: number
): StyleOptions<DiceBearAvataaarsOptions> {
  const rootHash = hash.split("~")[0] || hash;
  const hairColor = getTypedDiceBearValue(parts.hair.svg, "hairColor");
  const backgroundColor = getBackgroundColor(parts);
  const backgroundStyle = getBackgroundStyle(parts);
  const facialHair = getTypedDiceBearValue<FacialHairOption | "none">(
    parts.beard.svg,
    "facialHair"
  );
  const accessories = getTypedDiceBearValue<AccessoriesOption | "none">(
    parts.eyewear.svg,
    "accessories"
  );
  const options: StyleOptions<DiceBearAvataaarsOptions> = {
    seed: rootHash,
    size,
    radius: resolveRadius(shape),
    top: [getTypedDiceBearValue<TopOption>(parts.hair.svg, "top") ?? "shortWaved"],
    hairColor: [hairColor ?? "2c1b18"],
    skinColor: [getTypedDiceBearValue(parts.skin.svg, "skinColor") ?? "edb98a"],
    eyes: [getTypedDiceBearValue<EyesOption>(parts.expression.svg, "eyes") ?? "default"],
    eyebrows: [getTypedDiceBearValue<EyebrowsOption>(parts.expression.svg, "eyebrows") ?? "default"],
    mouth: [getTypedDiceBearValue<MouthOption>(parts.expression.svg, "mouth") ?? "default"],
    nose: ["default"],
    base: ["default"],
    clothing: [getTypedDiceBearValue<ClothingOption>(parts.clothing.svg, "clothing") ?? "shirtCrewNeck"]
  };

  if (backgroundColor && backgroundStyle === "solid") {
    options.backgroundColor = [backgroundColor];
    options.backgroundType = ["solid"];
  }

  if (facialHair && facialHair !== "none") {
    options.facialHair = [facialHair];
    options.facialHairProbability = 100;
    options.facialHairColor = [hairColor ?? "2c1b18"];
  } else {
    options.facialHairProbability = 0;
  }

  if (accessories && accessories !== "none") {
    options.accessories = [accessories];
    options.accessoriesProbability = 100;
  } else {
    options.accessoriesProbability = 0;
  }

  return options;
}

export function renderAvatarSvg(
  parts: AvatarParts,
  shape: AvatarShape,
  hash: string,
  title?: string,
  size: number = DEFAULT_SIZE
): string {
  const resolvedSize = resolveSize(size);
  const svg = createAvatar(
    avataaars,
    buildDiceBearOptions(parts, shape, hash, resolvedSize)
  ).toString();

  return addOptionalTitle(addCustomBackground(svg, parts, hash), title);
}

export function svgToDataUrl(svg: string): string {
  return `${DATA_URL_PREFIX}${encodeURIComponent(svg)}`;
}
