import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import type { AvatarResult } from "../core/types";
import { Avatar } from "./Avatar";
import { AutoAvatar } from "./AutoAvatar";
import { AvatarGrid } from "./AvatarGrid";

afterEach(() => {
  vi.restoreAllMocks();
});

function decodeSvgUrl(url: string): string {
  return decodeURIComponent(url.replace("data:image/svg+xml;charset=UTF-8,", ""));
}

describe("React Avatar", () => {
  test("renders an SVG image URL for the provided hash", () => {
    render(<Avatar hash="snav-react-001" shape="circle" size={80} title="React Avatar" />);

    const image = screen.getByRole("img", { name: "React Avatar" });

    expect(image.getAttribute("width")).toBe("80");
    expect(image.getAttribute("height")).toBe("80");
    expect(image.getAttribute("src")).toContain("data:image/svg+xml");
  });

  test("changes the generated URL when the shape changes for the same hash", () => {
    const { rerender } = render(<Avatar hash="snav-react-001" shape="circle" />);

    const circleSrc = screen.getByRole("img", { name: "snav-react-001" }).getAttribute("src");

    rerender(<Avatar hash="snav-react-001" shape="rounded-square" />);

    const roundedSquareSrc = screen.getByRole("img", { name: "snav-react-001" }).getAttribute("src");

    expect(roundedSquareSrc).not.toBe(circleSrc);
  });

  test("normalizes image and SVG size from invalid and decimal values", () => {
    const { rerender } = render(<Avatar hash="snav-react-001" size={12.8} />);

    const decimalImage = screen.getByRole("img", { name: "snav-react-001" });
    const decimalSvg = decodeSvgUrl(decimalImage.getAttribute("src") ?? "");

    expect(decimalImage.getAttribute("width")).toBe("12");
    expect(decimalImage.getAttribute("height")).toBe("12");
    expect(decimalSvg).toContain('width="12"');
    expect(decimalSvg).toContain('height="12"');

    rerender(<Avatar hash="snav-react-001" size={Number.NaN} />);

    const invalidImage = screen.getByRole("img", { name: "snav-react-001" });
    const invalidSvg = decodeSvgUrl(invalidImage.getAttribute("src") ?? "");

    expect(invalidImage.getAttribute("width")).toBe("96");
    expect(invalidImage.getAttribute("height")).toBe("96");
    expect(invalidSvg).toContain('width="96"');
    expect(invalidSvg).toContain('height="96"');
  });

  test("uses title for the SVG title while preserving explicit alt text", () => {
    render(<Avatar hash="snav-react-001" title="SVG Label" alt="Image Label" />);

    const image = screen.getByRole("img", { name: "Image Label" });
    const svg = decodeSvgUrl(image.getAttribute("src") ?? "");

    expect(image.getAttribute("alt")).toBe("Image Label");
    expect(image.getAttribute("title")).toBeNull();
    expect(svg).toContain("<title>SVG Label</title>");
  });
});

describe("React AutoAvatar", () => {
  test("renders a remote avatar URL when the supplied avatar string is a URL", () => {
    render(<AutoAvatar userIdOrName="user-123" avatar="https://example.com/avatar.png" />);

    const image = screen.getByRole("img", { name: "user-123" });

    expect(image.getAttribute("src")).toBe("https://example.com/avatar.png");
  });

  test("falls back to a stable generated avatar from the user id or name", () => {
    const { rerender } = render(<AutoAvatar userIdOrName="user-123" />);

    const firstSrc = screen.getByRole("img", { name: "user-123" }).getAttribute("src");

    rerender(<AutoAvatar userIdOrName="user-123" avatar="" />);

    const secondSrc = screen.getByRole("img", { name: "user-123" }).getAttribute("src");

    expect(firstSrc).toBe(secondSrc);
    expect(firstSrc).toContain("data:image/svg+xml;charset=UTF-8,");
  });
});

describe("React AvatarGrid", () => {
  test("reports the rendered initial batch once", () => {
    let randomValue = 0;
    const getRandomValues = vi
      .spyOn(globalThis.crypto, "getRandomValues")
      .mockImplementation(<T extends ArrayBufferView | null>(array: T): T => {
        if (array instanceof Uint32Array) {
          array[0] = (randomValue += 1);
        }

        return array;
      });
    const onBatchChange = vi.fn();
    const { container } = render(<AvatarGrid count={2} onBatchChange={onBatchChange} />);

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(getRandomValues).toHaveBeenCalledTimes(6);

    const reportedAvatars = onBatchChange.mock.calls[0]?.[0] as AvatarResult[];
    const renderedSvgs = Array.from(container.querySelectorAll("img")).map((image) =>
      decodeSvgUrl(image.getAttribute("src") ?? "")
    );

    expect(reportedAvatars).toHaveLength(2);
    expect(renderedSvgs).toHaveLength(2);
    expect(renderedSvgs.every((svg, index) => svg.includes(reportedAvatars[index].hash))).toBe(
      true
    );
  });

  test("normalizes invalid, fractional, and oversized counts without looping", () => {
    const { container, rerender } = render(<AvatarGrid count={Number.NaN} />);

    expect(container.querySelectorAll("img")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Random 0" })).toBeTruthy();

    rerender(<AvatarGrid count={2.8} />);

    expect(container.querySelectorAll("img")).toHaveLength(2);
    expect(screen.getByRole("button", { name: "Random 2" })).toBeTruthy();

    rerender(<AvatarGrid count={1001} />);

    expect(container.querySelectorAll("img")).toHaveLength(1000);
    expect(screen.getByRole("button", { name: "Random 1000" })).toBeTruthy();
  });

  test("refreshes batch and callback data when shape changes", () => {
    const onBatchChange = vi.fn();
    const { rerender } = render(
      <AvatarGrid count={2} shape="circle" onBatchChange={onBatchChange} />
    );

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(
      (onBatchChange.mock.calls[0]?.[0] as AvatarResult[]).every(
        (avatar) => avatar.shape === "circle"
      )
    ).toBe(true);
    onBatchChange.mockClear();

    rerender(<AvatarGrid count={2} shape="rounded-square" onBatchChange={onBatchChange} />);

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(onBatchChange.mock.calls[0]?.[0]).toHaveLength(2);
    expect(
      (onBatchChange.mock.calls[0]?.[0] as AvatarResult[]).every(
        (avatar) => avatar.shape === "rounded-square"
      )
    ).toBe(true);
  });

  test("does not refresh the core batch for size-only changes", () => {
    const onBatchChange = vi.fn();
    const { rerender } = render(<AvatarGrid count={2} size={64} onBatchChange={onBatchChange} />);

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    onBatchChange.mockClear();

    rerender(<AvatarGrid count={2} size={128} onBatchChange={onBatchChange} />);

    expect(onBatchChange).toHaveBeenCalledTimes(0);
    expect(Array.from(document.querySelectorAll("img")).every((image) => image.width === 128)).toBe(
      true
    );
  });

  test("renders grid thumbnails as decorative images", () => {
    const { container } = render(<AvatarGrid count={2} />);

    const images = Array.from(container.querySelectorAll("img"));

    expect(images).toHaveLength(2);
    expect(images.every((image) => image.getAttribute("alt") === "")).toBe(true);
    expect(within(document.body).queryByRole("img")).toBeNull();
  });

  test("generates a new normalized batch from the random button", () => {
    const onBatchChange = vi.fn();
    render(<AvatarGrid count={2.8} onBatchChange={onBatchChange} />);

    onBatchChange.mockClear();
    fireEvent.click(screen.getByRole("button", { name: "Random 2" }));

    expect(onBatchChange).toHaveBeenCalledTimes(1);
    expect(onBatchChange.mock.calls[0]?.[0]).toHaveLength(2);
  });
});
