import { mount } from "@vue/test-utils";
import { describe, expect, test, vi } from "vitest";
import type { AvatarResult } from "../core/types";
import { Avatar } from "./Avatar";
import { AutoAvatar } from "./AutoAvatar";
import { AvatarGrid } from "./AvatarGrid";

function decodeSvgUrl(url: string): string {
  return decodeURIComponent(url.replace("data:image/svg+xml;charset=UTF-8,", ""));
}

describe("Vue Avatar", () => {
  test("renders an SVG image URL for the provided hash", () => {
    const wrapper = mount(Avatar, {
      props: {
        hash: "snav-vue-001",
        shape: "circle",
        size: 80,
        title: "Vue Avatar"
      }
    });

    const image = wrapper.get("img");
    const src = image.attributes("src") ?? "";

    expect(image.attributes("width")).toBe("80");
    expect(image.attributes("height")).toBe("80");
    expect(image.attributes("alt")).toBe("Vue Avatar");
    expect(src).toContain("data:image/svg+xml");
    expect(src).toContain("data:image/svg+xml;charset=UTF-8,");
  });

  test("normalizes image and SVG size from invalid and decimal values", async () => {
    const wrapper = mount(Avatar, {
      props: {
        hash: "snav-vue-001",
        size: 12.8
      }
    });

    const decimalImage = wrapper.get("img");
    const decimalSvg = decodeSvgUrl(decimalImage.attributes("src") ?? "");

    expect(decimalImage.attributes("width")).toBe("12");
    expect(decimalImage.attributes("height")).toBe("12");
    expect(decimalSvg).toContain('width="12"');
    expect(decimalSvg).toContain('height="12"');

    await wrapper.setProps({ size: Number.NaN });

    const invalidImage = wrapper.get("img");
    const invalidSvg = decodeSvgUrl(invalidImage.attributes("src") ?? "");

    expect(invalidImage.attributes("width")).toBe("96");
    expect(invalidImage.attributes("height")).toBe("96");
    expect(invalidSvg).toContain('width="96"');
    expect(invalidSvg).toContain('height="96"');
  });

  test("normalizes image size to the supported minimum and maximum", async () => {
    const wrapper = mount(Avatar, {
      props: {
        hash: "snav-vue-001",
        size: 0.5
      }
    });

    const minimumImage = wrapper.get("img");

    expect(minimumImage.attributes("width")).toBe("1");
    expect(minimumImage.attributes("height")).toBe("1");

    await wrapper.setProps({ size: 5000 });

    const cappedImage = wrapper.get("img");

    expect(cappedImage.attributes("width")).toBe("1024");
    expect(cappedImage.attributes("height")).toBe("1024");
  });

  test("uses title for the SVG title while preserving explicit empty alt text", () => {
    const wrapper = mount(Avatar, {
      props: {
        hash: "snav-vue-001",
        title: "SVG Label",
        alt: ""
      }
    });

    const image = wrapper.get("img");
    const svg = decodeSvgUrl(image.attributes("src") ?? "");

    expect(image.attributes("alt")).toBe("");
    expect(image.attributes("title")).toBeUndefined();
    expect(svg).toContain("<title>SVG Label</title>");
  });
});

describe("Vue AutoAvatar", () => {
  test("renders a remote avatar URL when the supplied avatar string is a URL", () => {
    const wrapper = mount(AutoAvatar, {
      props: {
        userIdOrName: "user-123",
        avatar: "https://example.com/avatar.png"
      }
    });

    const image = wrapper.get("img");

    expect(image.attributes("src")).toBe("https://example.com/avatar.png");
    expect(image.attributes("alt")).toBe("user-123");
  });

  test("falls back to a stable generated avatar from the user id or name", async () => {
    const wrapper = mount(AutoAvatar, {
      props: {
        userIdOrName: "user-123"
      }
    });

    const firstSrc = wrapper.get("img").attributes("src");

    await wrapper.setProps({ avatar: "" });

    const secondSrc = wrapper.get("img").attributes("src");

    expect(firstSrc).toBe(secondSrc);
    expect(firstSrc).toContain("data:image/svg+xml;charset=UTF-8,");
  });
});

describe("Vue AvatarGrid", () => {
  test("normalizes invalid, fractional, and oversized counts without looping", async () => {
    const wrapper = mount(AvatarGrid, {
      props: {
        count: Number.NaN
      }
    });

    expect(wrapper.findAll("img")).toHaveLength(0);
    expect(wrapper.get("button").text()).toBe("Random 0");

    await wrapper.setProps({ count: 2.8 });

    expect(wrapper.findAll("img")).toHaveLength(2);
    expect(wrapper.get("button").text()).toBe("Random 2");

    await wrapper.setProps({ count: 1001 });

    expect(wrapper.findAll("img")).toHaveLength(1000);
    expect(wrapper.get("button").text()).toBe("Random 1000");
  });

  test("refreshes batch and callback data when shape changes", async () => {
    const onBatchChange = vi.fn();
    const wrapper = mount(AvatarGrid, {
      props: {
        count: 2,
        shape: "circle",
        onBatchChange
      }
    });

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(
      (onBatchChange.mock.calls[0]?.[0] as AvatarResult[]).every(
        (avatar) => avatar.shape === "circle"
      )
    ).toBe(true);
    onBatchChange.mockClear();

    await wrapper.setProps({ shape: "rounded-square" });

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(onBatchChange.mock.calls[0]?.[0]).toHaveLength(2);
    expect(
      (onBatchChange.mock.calls[0]?.[0] as AvatarResult[]).every(
        (avatar) => avatar.shape === "rounded-square"
      )
    ).toBe(true);
  });

  test("does not refresh the core batch for size-only changes", async () => {
    const onBatchChange = vi.fn();
    const wrapper = mount(AvatarGrid, {
      props: {
        count: 2,
        size: 64,
        onBatchChange
      }
    });

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    onBatchChange.mockClear();

    await wrapper.setProps({ size: 128 });

    expect(onBatchChange).toHaveBeenCalledTimes(0);
    expect(wrapper.findAll("img").every((image) => image.attributes("width") === "128")).toBe(true);
  });

  test("renders grid thumbnails as decorative images", () => {
    const wrapper = mount(AvatarGrid, {
      props: {
        count: 2
      }
    });

    const images = wrapper.findAll("img");

    expect(images).toHaveLength(2);
    expect(images.every((image) => image.attributes("alt") === "")).toBe(true);
  });

  test("generates a new normalized batch from the random button", async () => {
    const onBatchChange = vi.fn();
    const wrapper = mount(AvatarGrid, {
      props: {
        count: 2.8,
        onBatchChange
      }
    });

    onBatchChange.mockClear();
    await wrapper.get("button").trigger("click");

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(onBatchChange.mock.calls[0]?.[0]).toHaveLength(2);
  });
});
