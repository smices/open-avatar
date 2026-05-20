import { useCallback, useEffect, useRef, useState } from "react";
import type { HTMLAttributes } from "react";
import { MAX_RANDOM_AVATAR_BATCH, generateRandomAvatars } from "../core/generator";
import type { AvatarOptions, AvatarResult } from "../core/types";
import { Avatar } from "./Avatar";

const DEFAULT_GRID_SIZE = 96;
const MAX_GRID_SIZE = 1024;

function createAvatarBatch(count: number, options: AvatarOptions): AvatarResult[] {
  return Array.from(generateRandomAvatars(count, options));
}

function normalizeGridCount(count: number): number {
  if (!Number.isFinite(count) || count <= 0) {
    return 0;
  }

  return Math.min(Math.floor(count), MAX_RANDOM_AVATAR_BATCH);
}

function normalizeGridSize(size: number): number {
  if (!Number.isFinite(size) || size <= 0) {
    return DEFAULT_GRID_SIZE;
  }

  return Math.min(Math.max(Math.floor(size), 1), MAX_GRID_SIZE);
}

export interface AvatarGridProps extends Omit<HTMLAttributes<HTMLDivElement>, "children"> {
  count?: number;
  size?: number;
  shape?: AvatarOptions["shape"];
  onBatchChange?: (avatars: AvatarResult[]) => void;
}

export function AvatarGrid({
  count = 10,
  size = 96,
  shape,
  className,
  onBatchChange,
  ...gridProps
}: AvatarGridProps) {
  const normalizedCount = normalizeGridCount(count);
  const normalizedSize = normalizeGridSize(size);
  const onBatchChangeRef = useRef(onBatchChange);
  const [avatars, setAvatars] = useState<AvatarResult[]>(() =>
    createAvatarBatch(normalizedCount, { shape })
  );
  const initialAvatarsRef = useRef(avatars);
  const previousBatchInputsRef = useRef({ count: normalizedCount, shape });

  useEffect(() => {
    onBatchChangeRef.current = onBatchChange;
  }, [onBatchChange]);

  const randomize = useCallback(() => {
    const nextAvatars = createAvatarBatch(normalizedCount, { shape });

    setAvatars(nextAvatars);
    onBatchChangeRef.current?.(nextAvatars);
  }, [normalizedCount, shape]);

  useEffect(() => {
    onBatchChangeRef.current?.(initialAvatarsRef.current);
  }, []);

  useEffect(() => {
    const previousBatchInputs = previousBatchInputsRef.current;

    if (previousBatchInputs.count === normalizedCount && previousBatchInputs.shape === shape) {
      return;
    }

    previousBatchInputsRef.current = { count: normalizedCount, shape };

    const nextAvatars = createAvatarBatch(normalizedCount, { shape });

    setAvatars(nextAvatars);
    onBatchChangeRef.current?.(nextAvatars);
  }, [normalizedCount, shape]);

  return (
    <div {...gridProps} className={className}>
      <button type="button" onClick={randomize}>
        Random {normalizedCount}
      </button>
      <div
        style={{
          display: "grid",
          gap: 8,
          gridTemplateColumns: `repeat(auto-fill, minmax(${normalizedSize}px, 1fr))`
        }}
      >
        {avatars.map((avatar) => (
          <Avatar
            key={avatar.hash}
            hash={avatar.hash}
            shape={shape ?? avatar.shape}
            size={normalizedSize}
            alt=""
          />
        ))}
      </div>
    </div>
  );
}
