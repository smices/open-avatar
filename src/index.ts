export type {
  AvatarOptions,
  AvatarPartCatalog,
  AvatarPart,
  AvatarPartCategory,
  AvatarPartMap,
  AvatarParts,
  ReadonlyAvatarPart,
  AvatarResult,
  AvatarShape
} from "./core/types";
export {
  MAX_RANDOM_AVATAR_BATCH,
  generateAvatar,
  generateAvatarSvg,
  generateAvatarUrl,
  generateRandomAvatar,
  generateRandomAvatars,
  getAvatarParts,
  getTotalCombinations
} from "./core/generator";
export { getAvatarPartCatalog } from "./core/parts";
