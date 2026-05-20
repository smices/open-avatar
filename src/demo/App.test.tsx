import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, describe, expect, test, vi } from "vitest";
import { App } from "./App";

function getCopyHashButtons() {
  return screen.getAllByRole("button", { name: /^Copy hash / });
}

function getHashes() {
  return getCopyHashButtons().map((button) => button.getAttribute("aria-label") ?? "");
}

function getDisplayedShapes() {
  return screen.getAllByText("形态").map((label) => {
    const row = label.closest("div");

    return row ? within(row).getByText(/圆角|圆形|方形/).textContent : "";
  });
}

describe("Demo App", () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  test("initial render shows 9 avatar cards in Chinese i18n mode", () => {
    render(<App />);

    expect(screen.getByRole("heading", { name: "OpenAvatar" })).toBeTruthy();
    expect(getCopyHashButtons()).toHaveLength(9);
    expect(screen.getByRole("group", { name: "Avatar shape" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "方形" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Usage scenarios" })).toBeTruthy();
    expect(screen.getByText("导航")).toBeTruthy();
    expect(screen.getByText("菜单")).toBeTruthy();
    expect(screen.getByText("叠放团队")).toBeTruthy();
    expect(screen.getByText("密集堆叠")).toBeTruthy();
    expect(screen.getByText("亮色场景")).toBeTruthy();
    expect(screen.getByText("暗色场景")).toBeTruthy();
    expect(screen.queryByText("Navigation")).toBeNull();
    const generatedAvatars = within(screen.getByRole("region", { name: "Generated avatars" }));
    const mainPreviewImages = generatedAvatars.getAllByRole("img");

    expect(mainPreviewImages).toHaveLength(9);
    expect(mainPreviewImages.every((image) => image.getAttribute("width") === "192")).toBe(true);
    expect(mainPreviewImages.every((image) => image.getAttribute("height") === "192")).toBe(true);
    expect(generatedAvatars.getAllByText("表情")).toHaveLength(9);
    expect(generatedAvatars.queryByText("眉毛")).toBeNull();
    expect(generatedAvatars.queryByText("眼睛")).toBeNull();
    expect(generatedAvatars.queryByText("嘴巴")).toBeNull();
    expect(generatedAvatars.getAllByText("服装")).toHaveLength(9);
    expect(generatedAvatars.getAllByText("背景")).toHaveLength(9);
    expect(generatedAvatars.queryByText("背景色")).toBeNull();
    expect(generatedAvatars.getAllByText("肤色")).toHaveLength(9);
    expect(generatedAvatars.queryByText("发色")).toBeNull();
    expect(generatedAvatars.getAllByText("胡子")).toHaveLength(9);
    expect(generatedAvatars.getAllByText("眼镜")).toHaveLength(9);
    expect(generatedAvatars.queryByText("脸型")).toBeNull();
    expect(generatedAvatars.queryByText("鼻子")).toBeNull();
    expect(generatedAvatars.queryByText("帽子颜色")).toBeNull();
    expect(generatedAvatars.queryByText("服装图案")).toBeNull();
    expect(screen.getByRole("region", { name: "Avatar conditions" })).toBeTruthy();
    expect(screen.getByLabelText("Background filter")).toBeTruthy();
    expect(screen.queryByLabelText("Background color filter")).toBeNull();
    expect(screen.getByLabelText("Skin filter")).toBeTruthy();
    expect(screen.queryByLabelText("Hair color filter")).toBeNull();
    expect(screen.queryByLabelText("Marking filter")).toBeNull();
    expect(screen.getByText("114,633,792,000 种组合")).toBeTruthy();
    expect(screen.getByText("条件")).toBeTruthy();
    expect(screen.getByText("随机 9 个")).toBeTruthy();
    expect(screen.getByRole("button", { name: "English" })).toBeTruthy();
    expect(screen.getByRole("region", { name: "Integration guides" })).toBeTruthy();
    expect(screen.getByText("集成方法")).toBeTruthy();
    expect(screen.getByText("字符串试随机")).toBeTruthy();
    expect(screen.getByText("React 组件")).toBeTruthy();
    expect(screen.getByText("Vue 组件")).toBeTruthy();
  });

  test("switches the demo copy to English without changing API ids", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: "English" }));

    expect(screen.getByText("Navigation")).toBeTruthy();
    expect(screen.getByText("Conditions")).toBeTruthy();
    expect(screen.getByText("Dense stack")).toBeTruthy();
    expect(screen.getByText("Random 9")).toBeTruthy();
    expect(screen.getByRole("option", { name: "Trianglify / Blue" })).toBeTruthy();
    expect(screen.queryByText("导航")).toBeNull();
    expect(screen.getByLabelText("Background filter")).toBeTruthy();
    expect(screen.queryByLabelText("Background color filter")).toBeNull();
    expect(screen.getByLabelText("Skin filter")).toBeTruthy();
    expect(screen.queryByLabelText("Hair color filter")).toBeNull();
    expect(screen.getByText("Integration guides")).toBeTruthy();
    expect(screen.getByText("Seed random workflow")).toBeTruthy();
    expect(screen.getByText("React component")).toBeTruthy();
    expect(screen.getByText("Vue component")).toBeTruthy();
  });

  test("seed random workflow lets users randomize from a string and copy the final hash", async () => {
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
    render(<App />);

    fireEvent.change(screen.getByLabelText("Seed string"), {
      target: { value: "tenant-user-42" }
    });
    fireEvent.click(screen.getByRole("button", { name: "随机变体" }));

    const seedRegion = within(screen.getByRole("region", { name: "Seed random workflow" }));
    const generatedHash = seedRegion.getByTitle("Seed workflow hash").textContent ?? "";

    expect(generatedHash).toMatch(/^op-[a-z0-9]{6,16}:[a-z0-9]+~/);
    expect(generatedHash).not.toContain("tenant-user-42");
    expect(generatedHash).toContain("~background:");
    expect(generatedHash).toContain("~hair:");
    expect(generatedHash).toContain("~skin:");
    expect(generatedHash).toContain("~expression:");
    expect(generatedHash).toContain("~beard:");
    expect(generatedHash).toContain("~clothing:");
    expect(generatedHash).toContain("~eyewear:");
    expect(seedRegion.getByRole("img", { name: "Seed workflow avatar" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "复制最终 Hash" }));

    await waitFor(() =>
      expect(navigator.clipboard.writeText).toHaveBeenCalledWith(generatedHash)
    );
  });

  test("integration guides are collapsed by default and expand to show framework snippets", () => {
    render(<App />);

    const reactGuide = screen.getByText("React 组件").closest("details");
    const vueGuide = screen.getByText("Vue 组件").closest("details");

    expect(reactGuide?.hasAttribute("open")).toBe(false);
    expect(vueGuide?.hasAttribute("open")).toBe(false);

    fireEvent.click(screen.getByText("React 组件"));
    fireEvent.click(screen.getByText("Vue 组件"));

    expect(reactGuide?.hasAttribute("open")).toBe(true);
    expect(vueGuide?.hasAttribute("open")).toBe(true);
    expect(screen.getByText(/import \{ Avatar \} from "open-avatar\/react";/)).toBeTruthy();
    expect(screen.getByText(/import \{ Avatar \} from "open-avatar\/vue";/)).toBeTruthy();
    expect(screen.getByText(/generateAvatarUrl\("op-user-42:demo"/)).toBeTruthy();
  });

  test("condition filters regenerate deterministic hashes with the selected skin tone", () => {
    render(<App />);

    fireEvent.change(screen.getByLabelText("Skin filter"), {
      target: { value: "sunlit" }
    });

    const generatedAvatars = within(screen.getByRole("region", { name: "Generated avatars" }));

    expect(generatedAvatars.getAllByText("阳光肤")).toHaveLength(9);
    expect(generatedAvatars.queryByText("#F8D25C")).toBeNull();
    expect(getHashes().every((label) => label.includes("~skin:sunlit"))).toBe(true);
  });

  test("shape toggle keeps hashes but changes displayed shape text", () => {
    render(<App />);

    const initialHashes = getHashes();
    expect(getDisplayedShapes().every((shape) => shape === "圆角")).toBe(true);

    fireEvent.click(screen.getByRole("button", { name: "圆形" }));

    expect(getHashes()).toEqual(initialHashes);
    expect(getDisplayedShapes().every((shape) => shape === "圆形")).toBe(true);
  });

  test("blank hash load does not add or replace avatars", () => {
    render(<App />);

    const initialHashes = getHashes();
    fireEvent.change(screen.getByLabelText("Avatar hash"), { target: { value: "   " } });
    fireEvent.click(screen.getByRole("button", { name: "加载 Hash" }));

    expect(getCopyHashButtons()).toHaveLength(9);
    expect(getHashes()).toEqual(initialHashes);
  });

  test("loading a hash moves its avatar to the first visible preview card", () => {
    const scrollIntoView = vi.fn();
    Element.prototype.scrollIntoView = scrollIntoView;
    render(<App />);

    fireEvent.change(screen.getByLabelText("Avatar hash"), {
      target: { value: "loaded-visible-hash~background:trianglify-coral" }
    });
    fireEvent.click(screen.getByRole("button", { name: "加载 Hash" }));

    const generatedAvatars = within(screen.getByRole("region", { name: "Generated avatars" }));
    const firstImage = generatedAvatars.getAllByRole("img")[0];
    const firstCard = firstImage.closest("article");

    expect(firstImage.getAttribute("alt")).toContain(
      "OpenAvatar loaded-visible-hash~background:trianglify-coral"
    );
    expect(firstCard?.className).toContain("loaded-avatar-card");
    expect(scrollIntoView).toHaveBeenCalled();
  });

  test("clipboard failure is announced when clipboard API is unavailable", async () => {
    vi.stubGlobal("navigator", {});
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("复制失败")
    );
  });

  test("clipboard failure is announced when clipboard write rejects", async () => {
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn().mockRejectedValue(new Error("denied"))
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);

    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("复制失败")
    );
  });

  test("shape changes clear copy status", async () => {
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("已复制 Hash")
    );

    fireEvent.click(screen.getByRole("button", { name: "圆形" }));

    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("pending copy does not restore stale status after a shape change", async () => {
    let resolveCopy: (() => void) | undefined;
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn(
          () =>
            new Promise<void>((resolve) => {
              resolveCopy = resolve;
            })
        )
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);
    fireEvent.click(screen.getByRole("button", { name: "圆形" }));

    await act(async () => {
      resolveCopy?.();
    });

    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("pending copy does not restore stale status after randomizing", async () => {
    let resolveCopy: (() => void) | undefined;
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn(
          () =>
            new Promise<void>((resolve) => {
              resolveCopy = resolve;
            })
        )
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);
    fireEvent.click(screen.getByRole("button", { name: "随机 9 个" }));

    await act(async () => {
      resolveCopy?.();
    });

    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("pending copy does not restore stale status after loading a hash", async () => {
    let resolveCopy: (() => void) | undefined;
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn(
          () =>
            new Promise<void>((resolve) => {
              resolveCopy = resolve;
            })
        )
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);
    fireEvent.change(screen.getByLabelText("Avatar hash"), { target: { value: "review-hash" } });
    fireEvent.click(screen.getByRole("button", { name: "加载 Hash" }));

    await act(async () => {
      resolveCopy?.();
    });

    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("randomizing clears visible copy status", async () => {
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("已复制 Hash")
    );

    fireEvent.click(screen.getByRole("button", { name: "随机 9 个" }));

    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("loading a nonblank hash clears visible copy status", async () => {
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
    render(<App />);

    fireEvent.click(getCopyHashButtons()[0]);
    await waitFor(() =>
      expect(screen.getByRole("status").textContent).toBe("已复制 Hash")
    );

    fireEvent.change(screen.getByLabelText("Avatar hash"), { target: { value: "loaded-hash" } });
    fireEvent.click(screen.getByRole("button", { name: "加载 Hash" }));

    expect(screen.getByRole("status").textContent).toBe("");
  });

  test("successful copy status clears after timeout without clearing a newer failure", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi
          .fn()
          .mockResolvedValueOnce(undefined)
          .mockRejectedValueOnce(new Error("denied"))
      }
    });
    render(<App />);

    await act(async () => {
      fireEvent.click(getCopyHashButtons()[0]);
    });
    expect(screen.getByRole("status").textContent).toBe("已复制 Hash");

    await act(async () => {
      fireEvent.click(getCopyHashButtons()[1]);
    });
    expect(screen.getByRole("status").textContent).toBe("复制失败");

    act(() => {
      vi.advanceTimersByTime(1400);
    });

    expect(screen.getByRole("status").textContent).toBe("复制失败");
  });

  test("successful copy status clears after timeout", async () => {
    vi.useFakeTimers();
    vi.stubGlobal("navigator", {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined)
      }
    });
    render(<App />);

    await act(async () => {
      fireEvent.click(getCopyHashButtons()[0]);
    });
    expect(screen.getByRole("status").textContent).toBe("已复制 Hash");

    act(() => {
      vi.advanceTimersByTime(1400);
    });

    expect(screen.getByRole("status").textContent).toBe("");
  });
});
