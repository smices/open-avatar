import { describe, expect, test } from "vitest";
import {
  MAX_RANDOM_AVATAR_BATCH,
  generateAvatar,
  generateAvatarSvg,
  generateAvatarUrl,
  generateRandomAvatars,
  getAvatarPartCatalog,
  getAvatarParts,
  getTotalCombinations
} from "../index";

describe("avatar generator", () => {
  test("returns the same DiceBear Avataaars avatar for the same hash", () => {
    const first = generateAvatar("openavatar-stable-001", { shape: "circle" });
    const second = generateAvatar("openavatar-stable-001", { shape: "circle" });

    expect(first.hash).toMatch(/^openavatar-stable-001~/);
    expect(second.parts).toEqual(first.parts);
    expect(second.svg).toBe(first.svg);
    expect(first.svg).toContain("<dc:title>Avataaars</dc:title>");
    expect(first.svg).toContain("<dc:creator>Pablo Stanley</dc:creator>");
  });

  test("uses DiceBear Avataaars schema as the public catalog", () => {
    const catalog = getAvatarPartCatalog();

    expect(catalog.background.map((part) => part.id)).toEqual([
      "transparent",
      "solid-blue",
      "solid-red",
      "solid-green",
      "solid-purple",
      "solid-amber",
      "solid-coral",
      "trianglify-blue",
      "trianglify-red",
      "trianglify-green",
      "trianglify-purple",
      "trianglify-amber",
      "trianglify-coral",
      "meteor-blue",
      "meteor-red",
      "meteor-green",
      "meteor-purple",
      "meteor-amber",
      "meteor-coral",
      "wave-blue",
      "wave-red",
      "wave-green",
      "wave-purple",
      "wave-amber",
      "wave-coral"
    ]);
    expect(catalog.hair).toHaveLength(270);
    expect(catalog.hair.map((part) => part.id)).toContain("longButNotTooLong-black");
    expect(catalog.hair.map((part) => part.id)).toContain("theCaesarAndSidePart-black");
    expect(catalog.hair.map((part) => part.id)).not.toContain("hat");
    expect(catalog.hair.map((part) => part.id)).not.toContain("hijab");
    expect(catalog.hair.map((part) => part.id)).not.toContain("winterHat1");
    expect(catalog.expression).toHaveLength(1872);
    expect(catalog.beard).toHaveLength(6);
    expect(catalog.eyewear).toHaveLength(8);
    expect(catalog.clothing).toHaveLength(9);
    expect("face" in catalog).toBe(false);
    expect("nose" in catalog).toBe(false);
    expect("headwear" in catalog).toBe(false);
    expect("accessory" in catalog).toBe(false);
    expect("backgroundColor" in catalog).toBe(false);
    expect("hairColor" in catalog).toBe(false);
    expect("eyes" in catalog).toBe(false);
    expect("eyebrow" in catalog).toBe(false);
    expect("mouth" in catalog).toBe(false);
    expect(catalog.hair.every((part) => part.svg.includes('data-dicebear-option="top"'))).toBe(
      true
    );
  });

  test("renders DiceBear output instead of the previous local SVG layer stack", () => {
    const svg = generateAvatarSvg("openavatar-dicebear-source~hair:bob-black~expression:happy-default-smile", {
      shape: "circle",
      title: "DiceBear Source"
    });

    expect(svg).toContain("viewBox=\"0 0 280 280\"");
    expect(svg).toContain("<title>DiceBear Source</title>");
    expect(svg).toContain("M40 145c-.62-30.84");
    expect(svg).not.toContain('data-layer="avatar-content"');
  });

  test("uses explicit DiceBear part ids encoded in the hash as fixed conditions", () => {
    const parts = getAvatarParts(
      "openavatar-forced~background:solid-coral~hair:theCaesarAndSidePart-black~skin:warm~expression:surprised-raisedExcited-screamOpen~beard:moustacheMagnum~eyewear:sunglasses~clothing:hoodie"
    );

    expect(parts.background.id).toBe("solid-coral");
    expect(parts.hair.id).toBe("theCaesarAndSidePart-black");
    expect(parts.skin.id).toBe("warm");
    expect(parts.expression.id).toBe("surprised-raisedExcited-screamOpen");
    expect(parts.beard.id).toBe("moustacheMagnum");
    expect(parts.eyewear.id).toBe("sunglasses");
    expect(parts.clothing.id).toBe("hoodie");
  });

  test("returns a full snapshot hash that preserves every selected part", () => {
    const avatar = generateAvatar("op-snapshot-source:demo");
    const restored = generateAvatar(avatar.hash);

    expect(avatar.hash).toMatch(/^op-snapshot-source:demo~/);
    expect(avatar.hash).toContain(`~background:${avatar.parts.background.id}`);
    expect(avatar.hash).toContain(`~hair:${avatar.parts.hair.id}`);
    expect(avatar.hash).toContain(`~skin:${avatar.parts.skin.id}`);
    expect(avatar.hash).toContain(`~expression:${avatar.parts.expression.id}`);
    expect(avatar.hash).toContain(`~beard:${avatar.parts.beard.id}`);
    expect(avatar.hash).toContain(`~clothing:${avatar.parts.clothing.id}`);
    expect(avatar.hash).toContain(`~eyewear:${avatar.parts.eyewear.id}`);
    expect(restored.parts).toEqual(avatar.parts);
  });

  test("defaults feminine hair options to no beard unless the hash explicitly forces a beard", () => {
    const defaultParts = getAvatarParts("openavatar-feminine-default~hair:bob-black");
    const forcedParts = getAvatarParts(
      "openavatar-feminine-forced~hair:bob-black~beard:beardMajestic"
    );

    expect(defaultParts.beard.id).toBe("none");
    expect(forcedParts.beard.id).toBe("beardMajestic");
  });

  test("ignores removed categories and nonexistent part ids instead of mapping them", () => {
    const parts = getAvatarParts(
      "openavatar-invalid-options~hair:hair-wave~skin:skin-warm-ivory~eyewear:accessory-sunglasses~beard:beard-mustache~style:hoodie"
    );

    expect(parts.hair.id).not.toBe("shortWaved");
    expect(parts.skin.id).not.toBe("ffdbb4");
    expect(parts.eyewear.id).not.toBe("sunglasses");
    expect(parts.beard.id).not.toBe("moustacheMagnum");
    expect("style" in parts).toBe(false);
    expect("backgroundColor" in parts).toBe(false);
    expect("hairColor" in parts).toBe(false);
    expect("eyes" in parts).toBe(false);
    expect("eyebrow" in parts).toBe(false);
    expect("mouth" in parts).toBe(false);
  });

  test("counts every DiceBear schema combination and the three shape variants", () => {
    expect(getTotalCombinations()).toBe(114633792000);
  });

  test("encodes the SVG as an image data URL", () => {
    const result = generateAvatar("openavatar-url-001", { shape: "circle" });
    const url = generateAvatarUrl("openavatar-url-001", { shape: "circle" });
    const prefix = "data:image/svg+xml;charset=UTF-8,";

    expect(url.startsWith(prefix)).toBe(true);
    expect(decodeURIComponent(url.replace(prefix, ""))).toBe(result.svg);
  });

  test("avatar results and parts are frozen", () => {
    const avatar = generateAvatar("openavatar-frozen-001");

    expect(Object.isFrozen(avatar)).toBe(true);
    expect(Object.isFrozen(avatar.parts)).toBe(true);
    expect(Object.values(avatar.parts).every((part) => Object.isFrozen(part))).toBe(true);
  });

  test("generates a bounded unique random batch", () => {
    const avatars = generateRandomAvatars(MAX_RANDOM_AVATAR_BATCH + 5);
    const hashes = new Set(avatars.map((avatar) => avatar.hash));

    expect(avatars).toHaveLength(MAX_RANDOM_AVATAR_BATCH);
    expect(hashes.size).toBe(avatars.length);
    expect(avatars.every((avatar) => /^op-[a-z0-9]+-[a-z0-9]+:[a-z0-9]+~/.test(avatar.hash))).toBe(
      true
    );
  });

  test("accepts circle rounded-square and square shape masks", () => {
    const circle = generateAvatar("openavatar-circle", { shape: "circle" });
    const rounded = generateAvatar("openavatar-rounded", { shape: "rounded-square" });
    const square = generateAvatar("openavatar-square", { shape: "square" });

    expect(circle.svg).toContain('rx="140"');
    expect(rounded.svg).toContain('rx="50.4"');
    expect(square.svg).toContain('rx="0"');
  });
});
