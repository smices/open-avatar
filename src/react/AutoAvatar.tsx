import type { ImgHTMLAttributes } from "react";
import { useMemo } from "react";
import { AutoAvatar as resolveAutoAvatarSource } from "../core/autoAvatar";
import type { AvatarOptions } from "../core/types";

const DEFAULT_AVATAR_SIZE = 96;
const MAX_AVATAR_SIZE = 1024;

function normalizeAvatarSize(size: number | undefined): number {
  if (size === undefined || !Number.isFinite(size) || size <= 0) {
    return DEFAULT_AVATAR_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_AVATAR_SIZE);
}

export interface AutoAvatarProps
  extends AvatarOptions,
    Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  userIdOrName: string;
  avatar?: string | null;
  size?: number;
}

export function AutoAvatar({
  userIdOrName,
  avatar,
  shape,
  size,
  title,
  alt,
  ...imageProps
}: AutoAvatarProps) {
  const normalizedSize = normalizeAvatarSize(size);
  const source = useMemo(
    () =>
      resolveAutoAvatarSource(userIdOrName, avatar, {
        shape,
        size: normalizedSize,
        title: title ?? (alt || userIdOrName)
      }),
    [alt, avatar, normalizedSize, shape, title, userIdOrName]
  );
  const label = alt ?? title ?? userIdOrName;

  return (
    <img
      {...imageProps}
      src={source.src}
      width={normalizedSize}
      height={normalizedSize}
      alt={label}
    />
  );
}
