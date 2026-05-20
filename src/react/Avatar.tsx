import type { ImgHTMLAttributes } from "react";
import { generateAvatarUrl } from "../core/generator";
import type { AvatarOptions } from "../core/types";

const DEFAULT_AVATAR_SIZE = 96;
const MAX_AVATAR_SIZE = 1024;

function normalizeAvatarSize(size: number | undefined): number {
  if (size === undefined || !Number.isFinite(size) || size <= 0) {
    return DEFAULT_AVATAR_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_AVATAR_SIZE);
}

export interface AvatarProps
  extends AvatarOptions,
    Omit<ImgHTMLAttributes<HTMLImageElement>, "src" | "width" | "height"> {
  hash: string;
  size?: number;
}

export function Avatar({
  hash,
  shape,
  size,
  title,
  alt,
  ...imageProps
}: AvatarProps) {
  const normalizedSize = normalizeAvatarSize(size);
  const svgTitle = title ?? (alt || hash);
  const label = alt ?? title ?? hash;

  return (
    <img
      {...imageProps}
      src={generateAvatarUrl(hash, { shape, size: normalizedSize, title: svgTitle })}
      width={normalizedSize}
      height={normalizedSize}
      alt={label}
    />
  );
}
