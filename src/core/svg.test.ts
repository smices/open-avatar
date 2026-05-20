import { describe, expect, test } from "vitest";
import { generateAvatar, generateAvatarSvg, generateAvatarUrl } from "./generator";

const svgNamespace = "http://www.w3.org/2000/svg";

function parseSvg(svg: string): XMLDocument {
  return new DOMParser().parseFromString(svg, "image/svg+xml");
}

function getRootSvg(document: XMLDocument): SVGSVGElement {
  const root = document.documentElement;

  expect(root.namespaceURI).toBe(svgNamespace);
  expect(root.tagName).toBe("svg");

  return root as unknown as SVGSVGElement;
}

describe("avatar svg output", () => {
  test("renders DiceBear Avataaars metadata and title", () => {
    const document = parseSvg(
      generateAvatarSvg("openavatar-svg-title~hair:bob", {
        shape: "circle",
        title: "Circle Avatar"
      })
    );
    const root = getRootSvg(document);

    expect(root.getAttribute("viewBox")).toBe("0 0 280 280");
    expect(root.getAttribute("role")).toBe("img");
    expect(document.querySelector("title")?.textContent).toBe("Circle Avatar");
    expect(document.querySelector("metadata")?.textContent).toContain("Avataaars");
    expect(document.querySelector("metadata")?.textContent).toContain("Pablo Stanley");
  });

  test("uses DiceBear radius masks for circle rounded-square and square", () => {
    const circle = parseSvg(generateAvatarSvg("openavatar-circle", { shape: "circle" }));
    const rounded = parseSvg(generateAvatarSvg("openavatar-rounded", { shape: "rounded-square" }));
    const square = parseSvg(generateAvatarSvg("openavatar-square", { shape: "square" }));

    expect(circle.querySelector("mask rect")?.getAttribute("rx")).toBe("140");
    expect(rounded.querySelector("mask rect")?.getAttribute("rx")).toBe("50.4");
    expect(square.querySelector("mask rect")?.getAttribute("rx")).toBe("0");
  });

  test("applies normalized size without changing the Avataaars viewBox", () => {
    const sizedRoot = getRootSvg(
      parseSvg(generateAvatarSvg("openavatar-size", { shape: "circle", size: 96.8 }))
    );
    const invalidRoot = getRootSvg(
      parseSvg(generateAvatarSvg("openavatar-invalid-size", { size: Number.NaN }))
    );
    const oversizedRoot = getRootSvg(
      parseSvg(generateAvatarSvg("openavatar-oversized-size", { size: 4096 }))
    );

    expect(sizedRoot.getAttribute("width")).toBe("96");
    expect(sizedRoot.getAttribute("height")).toBe("96");
    expect(sizedRoot.getAttribute("viewBox")).toBe("0 0 280 280");
    expect(invalidRoot.getAttribute("width")).toBe("256");
    expect(oversizedRoot.getAttribute("width")).toBe("1024");
  });

  test("renders exact Avataaars top geometry for forced hair options", () => {
    const bobSvg = generateAvatarSvg("openavatar-bob~hair:bob-black");
    const wavedSvg = generateAvatarSvg("openavatar-wave~hair:shortWaved-black");
    const bunSvg = generateAvatarSvg("openavatar-bun~hair:bun-black");

    expect(bobSvg).toContain("M40 145c-.62-30.84");
    expect(wavedSvg).toContain("M183.68 38.95");
    expect(bunSvg).toContain("M151.12 28.28");
  });

  test("renders exact DiceBear eye mouth eyebrow eyewear and beard options", () => {
    const svg = generateAvatarSvg(
      "openavatar-feature-parts~expression:hearts-angryNatural-screamOpen~eyewear:sunglasses~beard:beardMajestic"
    );

    expect(svg).toContain("M35.96 10c-2.55 0-5.08 1.98-6.46 3.82");
    expect(svg).toContain("M34 38.86C35.14 24.88");
    expect(svg).toContain("M44.1 17.12");
    expect(svg).toContain("M65.18 77.74c2.18-1.64");
    expect(svg).toContain("M111.71 51.49c4.67.16");
  });

  test("applies DiceBear colors for hair skin facial hair and background", () => {
    const svg = generateAvatarSvg(
      "openavatar-colors~background:solid-blue~hair:bob-copper~skin:sunlit~beard:moustacheMagnum"
    );

    expect(svg).toContain("#dbeafe");
    expect(svg).toContain("#c93305");
    expect(svg).toContain("#f8d25c");
  });

  test("keeps transparent background when background is transparent", () => {
    const svg = generateAvatarSvg("openavatar-transparent~background:transparent");
    const document = parseSvg(svg);
    const fullRects = Array.from(document.querySelectorAll("svg > rect"));

    expect(fullRects).toHaveLength(0);
  });

  test("renders custom colorful background styles", () => {
    const trianglify = generateAvatarSvg("openavatar-trianglify~background:trianglify-coral");
    const meteor = generateAvatarSvg("openavatar-meteor~background:meteor-blue");

    expect(trianglify).toContain("#ffe0d4");
    expect(trianglify).toContain("M0 0h70L0 70Z");
    expect(trianglify).toContain("#ff6b4a");
    expect(meteor).toContain("#dbeafe");
    expect(meteor).toContain("M-30 74 84-40");
    expect(meteor).toContain("#2563eb");
  });

  test("varies custom background geometry by hash while keeping the same hash stable", () => {
    const first = generateAvatarSvg("openavatar-bg-a~background:trianglify-coral");
    const second = generateAvatarSvg("openavatar-bg-b~background:trianglify-coral");
    const repeated = generateAvatarSvg("openavatar-bg-a~background:trianglify-coral");

    expect(first).toBe(repeated);
    expect(first).not.toBe(second);
    expect(first).toContain("data-openavatar-background-seed=");
    expect(second).toContain("data-openavatar-background-seed=");
  });

  test("encodes the SVG as an image data URL", () => {
    const result = generateAvatar("openavatar-url", { shape: "circle" });
    const url = generateAvatarUrl("openavatar-url", { shape: "circle" });
    const prefix = "data:image/svg+xml;charset=UTF-8,";

    expect(url.startsWith(prefix)).toBe(true);
    expect(url).toBe(result.url);
    expect(decodeURIComponent(url.replace(prefix, ""))).toBe(result.svg);
  });

  test("falls back to rounded-square for malicious runtime shapes", () => {
    const injectedShape = 'circle"><script>alert(1)</script><g data-bad="';
    const svg = generateAvatarSvg("openavatar-malicious-shape", {
      shape: injectedShape as any
    });
    const document = parseSvg(svg);

    expect(svg).not.toContain("<script>");
    expect(svg).not.toContain("data-bad");
    expect(document.querySelector("mask rect")?.getAttribute("rx")).toBe("50.4");
  });
});
