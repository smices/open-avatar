import { Copy, Link, RefreshCw } from "lucide-react";
import { FormEvent, useEffect, useMemo, useRef, useState } from "react";
import {
  generateAvatar,
  generateRandomAvatars,
  getAvatarPartCatalog,
  getTotalCombinations,
  type AvatarPartCategory,
  type AvatarResult,
  type AvatarShape
} from "../index";
import { Avatar } from "../react";

const AVATAR_COUNT = 9;
const PART_CATEGORIES: AvatarPartCategory[] = [
  "background",
  "skin",
  "hair",
  "expression",
  "beard",
  "clothing",
  "eyewear"
];
const FILTER_CATEGORIES: AvatarPartCategory[] = [
  "background",
  "skin",
  "hair",
  "expression",
  "beard",
  "clothing",
  "eyewear"
];
const SHAPES: AvatarShape[] = ["rounded-square", "circle", "square"];
type Locale = "zh" | "en";
type AvatarFilters = Partial<Record<AvatarPartCategory, string>>;

const UI_TEXT: Record<
  Locale,
  {
    readonly any: string;
    readonly accessory: string;
    readonly billing: string;
    readonly clear: string;
    readonly copiedHash: string;
    readonly copiedShort: string;
    readonly copiedSvgUrl: string;
    readonly copyFailed: string;
    readonly darkSurface: string;
    readonly denseStack: string;
    readonly enterHash: string;
    readonly hash: string;
    readonly lightSurface: string;
    readonly loadHash: string;
    readonly menu: string;
    readonly navigation: string;
    readonly random: string;
    readonly stackedTeam: string;
    readonly teams: string;
    readonly conditions: string;
    readonly integration: {
      readonly title: string;
      readonly subtitle: string;
      readonly seed: string;
      readonly seedDescription: string;
      readonly seedLabel: string;
      readonly seedRandom: string;
      readonly seedCopy: string;
      readonly seedHash: string;
      readonly react: string;
      readonly vue: string;
      readonly core: string;
      readonly reactDescription: string;
      readonly vueDescription: string;
      readonly coreDescription: string;
    };
    readonly combinations: (value: string) => string;
    readonly categories: Record<AvatarPartCategory, string>;
    readonly shapes: Record<AvatarShape, string>;
  }
> = {
  zh: {
    any: "任意",
    accessory: "配饰",
    billing: "账单",
    clear: "清除",
    copiedHash: "已复制 Hash",
    copiedShort: "已复制",
    copiedSvgUrl: "已复制 SVG URL",
    copyFailed: "复制失败",
    darkSurface: "暗色场景",
    denseStack: "密集堆叠",
    enterHash: "输入 hash",
    hash: "哈希",
    lightSurface: "亮色场景",
    loadHash: "加载 Hash",
    menu: "菜单",
    navigation: "导航",
    random: `随机 ${AVATAR_COUNT} 个`,
    stackedTeam: "叠放团队",
    teams: "团队",
    conditions: "条件",
    integration: {
      title: "集成方法",
      subtitle: "作为组件库使用时，可以直接引入 React/Vue 组件，或使用核心 API 生成 SVG Data URL。",
      seed: "字符串试随机",
      seedDescription: "输入业务字符串，连续随机到满意后，复制当前 hash 固定为用户头像。",
      seedLabel: "业务字符串",
      seedRandom: "随机变体",
      seedCopy: "复制最终 Hash",
      seedHash: "当前 Hash",
      react: "React 组件",
      vue: "Vue 组件",
      core: "SVG URL / 核心 API",
      reactDescription: "适合 React、Next.js、Remix 等项目。",
      vueDescription: "适合 Vue 3、Nuxt、Vite Vue 项目。",
      coreDescription: "适合任意前端框架、服务端模板或直接写入 img src。"
    },
    combinations: (value) => `${value} 种组合`,
    categories: {
      background: "背景",
      skin: "肤色",
      hair: "发型",
      expression: "表情",
      beard: "胡子",
      clothing: "服装",
      eyewear: "眼镜"
    },
    shapes: {
      "rounded-square": "圆角",
      circle: "圆形",
      square: "方形"
    }
  },
  en: {
    any: "Any",
    accessory: "Accessory",
    billing: "Billing",
    clear: "Clear",
    copiedHash: "Copied hash",
    copiedShort: "Copied",
    copiedSvgUrl: "Copied SVG URL",
    copyFailed: "Copy failed",
    darkSurface: "Dark surface",
    denseStack: "Dense stack",
    enterHash: "Enter a hash",
    hash: "Hash",
    lightSurface: "Light surface",
    loadHash: "Load Hash",
    menu: "Menu",
    navigation: "Navigation",
    random: `Random ${AVATAR_COUNT}`,
    stackedTeam: "Stacked team",
    teams: "Teams",
    conditions: "Conditions",
    integration: {
      title: "Integration guides",
      subtitle: "Use OpenAvatar as React/Vue components, or generate stable SVG data URLs with the core API.",
      seed: "Seed random workflow",
      seedDescription: "Enter a business string, randomize until it looks right, then save the current hash as the fixed avatar.",
      seedLabel: "Business string",
      seedRandom: "Random variant",
      seedCopy: "Copy final hash",
      seedHash: "Current hash",
      react: "React component",
      vue: "Vue component",
      core: "SVG URL / Core API",
      reactDescription: "For React, Next.js, Remix, and similar apps.",
      vueDescription: "For Vue 3, Nuxt, and Vite Vue apps.",
      coreDescription: "For any frontend framework, server-rendered template, or img src."
    },
    combinations: (value) => `${value} combinations`,
    categories: {
      background: "background",
      skin: "skin",
      hair: "hair",
      expression: "expression",
      beard: "beard",
      clothing: "clothing",
      eyewear: "eyewear"
    },
    shapes: {
      "rounded-square": "Rounded",
      circle: "Circle",
      square: "Square"
    }
  }
};

const INTEGRATION_SNIPPETS = {
  react: `import { Avatar } from "open-avatar/react";

export function UserAvatar() {
  return (
    <Avatar
      hash="op-user-42:demo~background:trianglify-blue"
      shape="circle"
      size={96}
      alt="User avatar"
    />
  );
}`,
  vue: `<script setup lang="ts">
import { Avatar } from "open-avatar/vue";
</script>

<template>
  <Avatar
    hash="op-user-42:demo~background:trianglify-blue"
    shape="circle"
    :size="96"
    alt="User avatar"
  />
</template>`,
  core: `import { generateAvatarUrl, generateAvatarSvg } from "open-avatar";

const url = generateAvatarUrl("op-user-42:demo", {
  shape: "rounded-square",
  size: 128
});

const svg = generateAvatarSvg("op-user-42:demo~skin:sunlit");`
} as const;


function randomVariantId(): string {
  const crypto = globalThis.crypto;

  if (crypto?.getRandomValues) {
    return crypto.getRandomValues(new Uint32Array(1))[0]?.toString(36) ?? "0";
  }

  return Math.floor(Math.random() * 0x100000000).toString(36);
}

function shortHash(value: string): string {
  const normalized = value.trim() || "user-42";
  let first = 2166136261;
  let second = 2166136261 ^ 0x9e3779b9;

  for (let index = 0; index < normalized.length; index += 1) {
    const code = normalized.charCodeAt(index);

    first ^= code;
    first = Math.imul(first, 16777619);
    second ^= code + index;
    second = Math.imul(second, 16777619);
  }

  return `${(first >>> 0).toString(36)}${(second >>> 0).toString(36)}`.slice(0, 12);
}

function createSeedWorkflowHash(seed: string): string {
  return `op-${shortHash(seed)}:${randomVariantId()}`;
}

function createSeedWorkflowSnapshotHash(seed: string): string {
  return generateAvatar(createSeedWorkflowHash(seed)).hash;
}

function createFilterSuffix(filters: AvatarFilters): string {
  return FILTER_CATEGORIES.map((category) =>
    filters[category] ? `~${category}:${filters[category]}` : ""
  ).join("");
}

function createRandomSet(shape: AvatarShape, filters: AvatarFilters = {}): AvatarResult[] {
  const filterSuffix = createFilterSuffix(filters);
  const baseAvatars = [...generateRandomAvatars(AVATAR_COUNT, { shape })];

  if (!filterSuffix) {
    return baseAvatars;
  }

  return baseAvatars.map((avatar) => generateAvatar(`${avatar.hash}${filterSuffix}`, { shape }));
}

function regenerateForShape(avatars: AvatarResult[], shape: AvatarShape): AvatarResult[] {
  return avatars.map((avatar) => generateAvatar(avatar.hash, { shape }));
}

function getPartDisplayLabel(
  part: { id: string; label: string; labels?: Readonly<Record<Locale, string>> },
  locale: Locale
): string {
  return part.labels?.[locale] ?? part.label;
}

async function copyText(value: string): Promise<boolean> {
  if (!navigator.clipboard?.writeText) {
    return false;
  }

  try {
    await navigator.clipboard.writeText(value);
    return true;
  } catch {
    return false;
  }
}

export function App() {
  const [locale, setLocale] = useState<Locale>("zh");
  const [shape, setShape] = useState<AvatarShape>("rounded-square");
  const [avatars, setAvatars] = useState<AvatarResult[]>(() => createRandomSet("rounded-square"));
  const [filters, setFilters] = useState<AvatarFilters>({});
  const [hashInput, setHashInput] = useState("");
  const [seedInput, setSeedInput] = useState("user-42");
  const [seedAvatarHash, setSeedAvatarHash] = useState(() =>
    createSeedWorkflowSnapshotHash("user-42")
  );
  const [loadedAvatarHash, setLoadedAvatarHash] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState("");
  const avatarGridRef = useRef<HTMLElement | null>(null);
  const copyVersionRef = useRef(0);
  const copyRequestRef = useRef(0);
  const totalCombinations = useMemo(() => getTotalCombinations().toLocaleString(), []);
  const partCatalog = useMemo(() => getAvatarPartCatalog(), []);
  const scenarioAvatars = avatars.slice(0, 6);
  const text = UI_TEXT[locale];

  useEffect(() => {
    if (loadedAvatarHash) {
      avatarGridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [loadedAvatarHash]);

  function clearCopyStatus() {
    copyVersionRef.current += 1;
    copyRequestRef.current += 1;
    setCopiedKey(null);
    setCopyStatus("");
  }

  function updateShape(nextShape: AvatarShape) {
    if (nextShape === shape) {
      return;
    }

    clearCopyStatus();
    setLoadedAvatarHash(null);
    setShape(nextShape);
    setAvatars((current) =>
      createFilterSuffix(filters)
        ? current.map((avatar) => generateAvatar(avatar.hash, { shape: nextShape }))
        : regenerateForShape(current, nextShape)
    );
  }

  function randomizeAvatars() {
    clearCopyStatus();
    setLoadedAvatarHash(null);
    setAvatars(createRandomSet(shape, filters));
  }

  function updateFilter(category: AvatarPartCategory, partId: string) {
    const nextFilters = {
      ...filters,
      [category]: partId || undefined
    };

    if (!partId) {
      delete nextFilters[category];
    }

    clearCopyStatus();
    setLoadedAvatarHash(null);
    setFilters(nextFilters);
    setAvatars(createRandomSet(shape, nextFilters));
  }

  function clearFilters() {
    clearCopyStatus();
    setLoadedAvatarHash(null);
    setFilters({});
    setAvatars(createRandomSet(shape));
  }

  function updateLocale(nextLocale: Locale) {
    clearCopyStatus();
    setLocale(nextLocale);
  }

  function loadHash(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const trimmedHash = hashInput.trim();
    if (!trimmedHash) {
      return;
    }

    const avatar = generateAvatar(trimmedHash, { shape });
    clearCopyStatus();
    setLoadedAvatarHash(avatar.hash);
    setAvatars((current) => [
      avatar,
      ...current.filter((item) => item.hash !== avatar.hash).slice(0, AVATAR_COUNT - 1)
    ]);
    setHashInput("");
  }

  function randomizeSeedAvatar() {
    clearCopyStatus();
    setSeedAvatarHash(createSeedWorkflowSnapshotHash(seedInput));
  }

  async function handleCopy(value: string, key: string, successMessage: string) {
    const copyVersion = copyVersionRef.current;
    const copyRequest = copyRequestRef.current + 1;
    copyRequestRef.current = copyRequest;
    const copied = await copyText(value);

    if (copyVersion !== copyVersionRef.current || copyRequest !== copyRequestRef.current) {
      return;
    }

    setCopiedKey(copied ? key : null);
    setCopyStatus(copied ? successMessage : text.copyFailed);

    if (copied) {
      window.setTimeout(() => {
        if (copyVersion !== copyVersionRef.current || copyRequest !== copyRequestRef.current) {
          return;
        }

        setCopiedKey((current) => (current === key ? null : current));
        setCopyStatus((current) => (current === successMessage ? "" : current));
      }, 1400);
    }
  }

  return (
    <main className="demo-shell">
      <header className="toolbar" aria-label="OpenAvatar controls">
        <div className="brand-block">
          <h1>OpenAvatar</h1>
          <span>{text.combinations(totalCombinations)}</span>
        </div>

        <div className="toolbar-controls">
          <div className="segmented" role="group" aria-label="Avatar shape">
            {SHAPES.map((shapeOption) => (
              <button
                aria-pressed={shape === shapeOption}
                className={shape === shapeOption ? "active" : ""}
                key={shapeOption}
                onClick={() => updateShape(shapeOption)}
                type="button"
              >
                {text.shapes[shapeOption]}
              </button>
            ))}
          </div>

          <button className="action-button" onClick={randomizeAvatars} type="button">
            <RefreshCw aria-hidden="true" size={16} />
            {text.random}
          </button>
          <button
            className="text-button language-button"
            onClick={() => updateLocale(locale === "zh" ? "en" : "zh")}
            type="button"
          >
            {locale === "zh" ? "English" : "中文"}
          </button>
        </div>

        <form className="hash-loader" onSubmit={loadHash}>
          <input
            aria-label="Avatar hash"
            onChange={(event) => setHashInput(event.target.value)}
            placeholder={text.enterHash}
            type="text"
            value={hashInput}
          />
          <button className="action-button secondary" type="submit">
            {text.loadHash}
          </button>
        </form>
      </header>

      <section className="condition-panel" aria-label="Avatar conditions">
        <div className="condition-header">
          <span>{text.conditions}</span>
          <button className="text-button" onClick={clearFilters} type="button">
            {text.clear}
          </button>
        </div>
        <div className="condition-grid">
          {FILTER_CATEGORIES.map((category) => (
            <label className="condition-field" key={category}>
              <span>{text.categories[category]}</span>
              <select
                aria-label={`${category[0].toUpperCase()}${category.slice(1)} filter`}
                onChange={(event) => updateFilter(category, event.target.value)}
                value={filters[category] ?? ""}
              >
                <option value="">{text.any}</option>
                {partCatalog[category].map((part) => (
                  <option key={part.id} value={part.id}>
                    {getPartDisplayLabel(part, locale)}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
      </section>

      <section className="scenario-board" aria-label="Usage scenarios">
        <div className="scenario-nav">
          <div className="scenario-mark">OA</div>
          <nav aria-label="Preview navigation">
            <span>{text.navigation}</span>
            <span>{text.teams}</span>
            <span>{text.billing}</span>
          </nav>
          <Avatar
            className="nav-avatar"
            hash={scenarioAvatars[0]?.hash ?? "openavatar-navigation"}
            shape="circle"
            size={42}
            title="Navigation avatar"
          />
        </div>

        <div className="scenario-grid">
          <aside className="scenario-panel menu-panel" aria-label="Menu preview">
            <div className="scenario-title">{text.menu}</div>
            {scenarioAvatars.slice(0, 4).map((avatar, index) => (
              <div className="menu-user" key={`menu-${avatar.hash}`}>
                <Avatar
                  className="menu-avatar"
                  hash={avatar.hash}
                  shape={index % 2 === 0 ? "rounded-square" : "circle"}
                  size={38}
                  title={`Menu avatar ${avatar.hash}`}
                />
                <span>{getPartDisplayLabel(avatar.parts.clothing, locale)}</span>
              </div>
            ))}
          </aside>

          <div className="scenario-panel stack-panel" aria-label="Stacked team preview">
            <div className="scenario-title">{text.stackedTeam}</div>
            <div className="avatar-stack">
              {scenarioAvatars.slice(0, 6).map((avatar, index) => (
                <Avatar
                  className="stack-avatar"
                  hash={avatar.hash}
                  key={`stack-${avatar.hash}`}
                  shape={index === 5 ? "square" : "circle"}
                  size={54}
                  title={`Stacked avatar ${avatar.hash}`}
                />
              ))}
            </div>
            <div className="scenario-subtitle">{text.denseStack}</div>
            <div className="dense-avatar-stack">
              {avatars.slice(0, AVATAR_COUNT).map((avatar, index) => (
                <Avatar
                  className="dense-stack-avatar"
                  hash={avatar.hash}
                  key={`dense-stack-${avatar.hash}`}
                  shape={index % 3 === 0 ? "circle" : index % 3 === 1 ? "rounded-square" : "square"}
                  size={44}
                  title={`Dense stacked avatar ${avatar.hash}`}
                />
              ))}
            </div>
          </div>

          <div className="scenario-panel light-panel" aria-label="Light surface preview">
            <div className="scenario-title">{text.lightSurface}</div>
            <div className="surface-row">
              <Avatar
                hash={scenarioAvatars[0]?.hash ?? "openavatar-light-circle"}
                shape="circle"
                size={72}
                title="Circle light avatar"
              />
              <Avatar
                hash={scenarioAvatars[1]?.hash ?? "openavatar-light-rounded"}
                shape="rounded-square"
                size={72}
                title="Rounded surface avatar"
              />
              <Avatar
                hash={scenarioAvatars[2]?.hash ?? "openavatar-light-square"}
                shape="square"
                size={72}
                title="Square surface avatar"
              />
            </div>
          </div>

          <div className="scenario-panel dark-panel" aria-label="Dark surface preview">
            <div className="scenario-title">{text.darkSurface}</div>
            <div className="surface-row">
              <Avatar
                hash={scenarioAvatars[3]?.hash ?? "openavatar-dark-circle"}
                shape="circle"
                size={72}
                title="Circle dark avatar"
              />
              <Avatar
                hash={scenarioAvatars[4]?.hash ?? "openavatar-dark-rounded"}
                shape="rounded-square"
                size={72}
                title="Rounded dark avatar"
              />
              <Avatar
                hash={scenarioAvatars[5]?.hash ?? "openavatar-dark-square"}
                shape="square"
                size={72}
                title="Square dark avatar"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="avatar-grid" aria-label="Generated avatars" ref={avatarGridRef}>
        {avatars.map((avatar, index) => (
          <article
            className={`avatar-card${avatar.hash === loadedAvatarHash ? " loaded-avatar-card" : ""}`}
            key={`${avatar.hash}-${index}`}
          >
            <div className="avatar-preview">
              <Avatar
                className="avatar-image"
                hash={avatar.hash}
                shape={avatar.shape}
                size={192}
                title={`OpenAvatar ${avatar.hash}`}
              />
            </div>

            <div className="avatar-details">
              <div className="hash-row">
                <span className="hash-label">{text.hash}</span>
                <code title={avatar.hash}>{avatar.hash}</code>
              </div>

              <dl className="part-list">
                <div>
                  <dt>{locale === "zh" ? "形态" : "Shape"}</dt>
                  <dd>{text.shapes[avatar.shape]}</dd>
                </div>
                {PART_CATEGORIES.map((category) => (
                  <div key={category}>
                    <dt>{text.categories[category]}</dt>
                    <dd title={avatar.parts[category].id}>
                      {getPartDisplayLabel(avatar.parts[category], locale)}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="card-actions">
              <button
                aria-label={`Copy hash ${avatar.hash}`}
                onClick={() =>
                  handleCopy(avatar.hash, `${avatar.hash}:hash`, text.copiedHash)
                }
                title="Copy hash"
                type="button"
              >
                <Copy aria-hidden="true" size={15} />
                <span>{copiedKey === `${avatar.hash}:hash` ? text.copiedShort : "Hash"}</span>
              </button>
              <button
                aria-label={`Copy SVG URL for ${avatar.hash}`}
                onClick={() =>
                  handleCopy(avatar.url, `${avatar.hash}:url`, text.copiedSvgUrl)
                }
                title="Copy SVG URL"
                type="button"
              >
                <Link aria-hidden="true" size={15} />
                <span>{copiedKey === `${avatar.hash}:url` ? text.copiedShort : "SVG URL"}</span>
              </button>
            </div>
          </article>
        ))}
      </section>

      <section className="integration-panel" aria-label="Integration guides">
        <div className="integration-header">
          <h2>{text.integration.title}</h2>
          <p>{text.integration.subtitle}</p>
        </div>

        <section className="seed-workflow" aria-label="Seed random workflow">
          <div className="seed-workflow-preview">
            <Avatar
              hash={seedAvatarHash}
              shape={shape}
              size={112}
              alt="Seed workflow avatar"
              title="Seed workflow avatar"
            />
          </div>
          <div className="seed-workflow-body">
            <div className="seed-workflow-heading">
              <h3>{text.integration.seed}</h3>
              <p>{text.integration.seedDescription}</p>
            </div>
            <label className="seed-workflow-field">
              <span>{text.integration.seedLabel}</span>
              <input
                aria-label="Seed string"
                onChange={(event) => setSeedInput(event.target.value)}
                type="text"
                value={seedInput}
              />
            </label>
            <div className="seed-workflow-hash">
              <span>{text.integration.seedHash}</span>
              <code title="Seed workflow hash">{seedAvatarHash}</code>
            </div>
            <div className="seed-workflow-actions">
              <button className="action-button" onClick={randomizeSeedAvatar} type="button">
                <RefreshCw aria-hidden="true" size={16} />
                {text.integration.seedRandom}
              </button>
              <button
                className="action-button secondary"
                onClick={() =>
                  handleCopy(seedAvatarHash, "seed-workflow:hash", text.copiedHash)
                }
                type="button"
              >
                <Copy aria-hidden="true" size={15} />
                {text.integration.seedCopy}
              </button>
            </div>
          </div>
        </section>

        <div className="integration-list">
          <details className="integration-item">
            <summary>
              <span>{text.integration.react}</span>
              <small>{text.integration.reactDescription}</small>
            </summary>
            <pre>
              <code>{INTEGRATION_SNIPPETS.react}</code>
            </pre>
          </details>

          <details className="integration-item">
            <summary>
              <span>{text.integration.vue}</span>
              <small>{text.integration.vueDescription}</small>
            </summary>
            <pre>
              <code>{INTEGRATION_SNIPPETS.vue}</code>
            </pre>
          </details>

          <details className="integration-item">
            <summary>
              <span>{text.integration.core}</span>
              <small>{text.integration.coreDescription}</small>
            </summary>
            <pre>
              <code>{INTEGRATION_SNIPPETS.core}</code>
            </pre>
          </details>
        </div>
      </section>

      <div className="copy-status" role="status" aria-live="polite" aria-atomic="true">
        {copyStatus}
      </div>
    </main>
  );
}
