import { generateAvatarUrl } from "./generator";
import type { AvatarOptions } from "./types";

export type AutoAvatarSource =
  | {
      readonly type: "openavatar";
      readonly hash: string;
      readonly src: string;
    }
  | {
      readonly type: "image";
      readonly src: string;
    };

const IMAGE_URL_PATTERN = /^(?:https?:\/\/|\/\/|data:image\/|blob:)/i;

export function isAutoAvatarImageUrl(value: string): boolean {
  return IMAGE_URL_PATTERN.test(value.trim());
}

export function resolveAutoAvatarHash(
  userIdOrName: string,
  userAvatar?: string | null
): string {
  const avatar = userAvatar?.trim();

  if (avatar && !isAutoAvatarImageUrl(avatar)) {
    return avatar;
  }

  return userIdOrName.trim();
}

export function AutoAvatar(
  userIdOrName: string,
  userAvatar?: string | null,
  options: AvatarOptions = {}
): AutoAvatarSource {
  const avatar = userAvatar?.trim();

  if (avatar && isAutoAvatarImageUrl(avatar)) {
    return Object.freeze({
      type: "image",
      src: avatar
    });
  }

  const hash = resolveAutoAvatarHash(userIdOrName, userAvatar);

  return Object.freeze({
    type: "openavatar",
    hash,
    src: generateAvatarUrl(hash, options)
  });
}
