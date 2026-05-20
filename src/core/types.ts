export type AvatarShape = "rounded-square" | "circle" | "square";

export type AvatarPartCategory =
  | "background"
  | "hair"
  | "skin"
  | "expression"
  | "beard"
  | "clothing"
  | "eyewear";

export interface AvatarPart {
  readonly id: string;
  readonly label: string;
  readonly labels?: Readonly<Record<"en" | "zh", string>>;
  readonly svg: string;
}

export type AvatarPartMap = Readonly<Record<AvatarPartCategory, ReadonlyArray<AvatarPart>>>;
export type AvatarParts = Readonly<Record<AvatarPartCategory, AvatarPart>>;
export type ReadonlyAvatarPart = Readonly<AvatarPart>;
export type AvatarPartCatalog = Readonly<Record<AvatarPartCategory, ReadonlyArray<ReadonlyAvatarPart>>>;

export interface AvatarOptions {
  shape?: AvatarShape;
  size?: number;
  title?: string;
}

export interface AvatarResult {
  readonly hash: string;
  readonly svg: string;
  readonly url: string;
  readonly shape: AvatarShape;
  readonly parts: AvatarParts;
}
