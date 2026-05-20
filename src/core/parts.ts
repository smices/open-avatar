import { schema } from "@dicebear/avataaars";
import type { AvatarPart, AvatarPartCatalog, AvatarPartMap, AvatarParts } from "./types";

function freezePart(part: AvatarPart): Readonly<AvatarPart> {
  return Object.freeze({ ...part });
}

function clonePart(part: Readonly<AvatarPart>): AvatarPart {
  return Object.freeze({ ...part }) as AvatarPart;
}

function freezePartList(parts: ReadonlyArray<AvatarPart>): ReadonlyArray<Readonly<AvatarPart>> {
  return Object.freeze(parts.map(freezePart));
}

type DiceBearSchemaProperty = {
  default?: string[];
  items?: {
    enum?: string[];
  };
};

type LocalizedLabel = Readonly<Record<"en" | "zh", string>>;
type ColorDefinition = Readonly<{ id: string; label: LocalizedLabel; value: string }>;
type BackgroundColorName = "blue" | "red" | "green" | "purple" | "amber" | "coral";

const DICEBEAR_SCHEMA_PROPERTIES = schema.properties as Record<string, DiceBearSchemaProperty>;
const BACKGROUND_COLORS: Record<BackgroundColorName, ColorDefinition> = {
  blue: { id: "blue", label: { en: "Blue", zh: "蓝色" }, value: "dbeafe" },
  red: { id: "red", label: { en: "Red", zh: "红色" }, value: "fee2e2" },
  green: { id: "green", label: { en: "Green", zh: "绿色" }, value: "dcfce7" },
  purple: { id: "purple", label: { en: "Purple", zh: "紫色" }, value: "ede9fe" },
  amber: { id: "amber", label: { en: "Amber", zh: "琥珀色" }, value: "fef3c7" },
  coral: { id: "coral", label: { en: "Coral", zh: "珊瑚色" }, value: "ffe0d4" }
};
const BACKGROUND_ACCENTS: Record<BackgroundColorName, readonly string[]> = {
  blue: ["2563eb", "38bdf8", "0f766e", "facc15"],
  red: ["dc2626", "fb7185", "f97316", "7c3aed"],
  green: ["16a34a", "22c55e", "0ea5e9", "f59e0b"],
  purple: ["7c3aed", "a855f7", "ec4899", "22d3ee"],
  amber: ["d97706", "facc15", "fb923c", "14b8a6"],
  coral: ["ff6b4a", "f97316", "06b6d4", "e11d48"]
};
const BACKGROUND_STYLES = [
  { id: "solid", label: { en: "Solid", zh: "纯色" } },
  { id: "trianglify", label: { en: "Trianglify", zh: "三角拼接" } },
  { id: "meteor", label: { en: "Meteor", zh: "流星" } },
  { id: "wave", label: { en: "Wave", zh: "波浪" } }
] as const;
const BACKGROUND_PALETTE: ReadonlyArray<
  Readonly<{
    id: string;
    label: LocalizedLabel;
    style: "transparent" | (typeof BACKGROUND_STYLES)[number]["id"];
    value: string;
    accents?: readonly string[];
  }>
> = [
  { id: "transparent", label: { en: "Transparent", zh: "透明" }, style: "transparent", value: "transparent" },
  ...BACKGROUND_STYLES.flatMap((style) =>
    (Object.keys(BACKGROUND_COLORS) as BackgroundColorName[]).map((colorName) => {
      const color = BACKGROUND_COLORS[colorName];

      return {
        id: `${style.id}-${color.id}`,
        label: {
          en: `${style.label.en} / ${color.label.en}`,
          zh: `${style.label.zh} / ${color.label.zh}`
        },
        style: style.id,
        value: color.value,
        accents: BACKGROUND_ACCENTS[colorName]
      };
    })
  )
];
const HAIR_COLORS: Record<string, ColorDefinition> = {
  a55728: { id: "auburn", label: { en: "Auburn", zh: "赤褐发" }, value: "a55728" },
  "2c1b18": { id: "black", label: { en: "Black", zh: "黑发" }, value: "2c1b18" },
  b58143: { id: "chestnut", label: { en: "Chestnut", zh: "栗棕发" }, value: "b58143" },
  d6b370: { id: "sand", label: { en: "Sand", zh: "沙金发" }, value: "d6b370" },
  "724133": { id: "brown", label: { en: "Brown", zh: "棕发" }, value: "724133" },
  "4a312c": { id: "dark-brown", label: { en: "Dark brown", zh: "深棕发" }, value: "4a312c" },
  f59797: { id: "pink", label: { en: "Pink", zh: "粉发" }, value: "f59797" },
  ecdcbf: { id: "blonde", label: { en: "Blonde", zh: "金发" }, value: "ecdcbf" },
  c93305: { id: "copper", label: { en: "Copper", zh: "铜红发" }, value: "c93305" },
  e8e1e1: { id: "silver", label: { en: "Silver", zh: "银发" }, value: "e8e1e1" }
};
const SKIN_COLORS: Record<string, ColorDefinition> = {
  "614335": { id: "espresso", label: { en: "Espresso", zh: "深棕肤" }, value: "614335" },
  d08b5b: { id: "bronze", label: { en: "Bronze", zh: "古铜肤" }, value: "d08b5b" },
  ae5d29: { id: "tan", label: { en: "Tan", zh: "小麦肤" }, value: "ae5d29" },
  edb98a: { id: "warm", label: { en: "Warm beige", zh: "暖米肤" }, value: "edb98a" },
  ffdbb4: { id: "peach", label: { en: "Peach", zh: "蜜桃肤" }, value: "ffdbb4" },
  fd9841: { id: "golden", label: { en: "Golden", zh: "金棕肤" }, value: "fd9841" },
  f8d25c: { id: "sunlit", label: { en: "Sunlit", zh: "阳光肤" }, value: "f8d25c" }
};
const DICEBEAR_LABELS: Record<string, LocalizedLabel> = {
  bob: { en: "Bob", zh: "波波头" },
  bun: { en: "Bun", zh: "丸子头" },
  curly: { en: "Curly", zh: "卷发" },
  curvy: { en: "Curvy", zh: "弧形长发" },
  dreads: { en: "Dreads", zh: "脏辫" },
  frida: { en: "Frida", zh: "花饰长发" },
  fro: { en: "Afro", zh: "爆炸卷" },
  froBand: { en: "Afro band", zh: "发带爆炸卷" },
  longButNotTooLong: { en: "Medium long", zh: "中长发" },
  miaWallace: { en: "Blunt bob", zh: "齐刘海短发" },
  shavedSides: { en: "Shaved sides", zh: "侧削短发" },
  straight02: { en: "Straight long", zh: "直长发" },
  straight01: { en: "Straight side part", zh: "侧分直发" },
  straightAndStrand: { en: "Straight strand", zh: "垂缕直发" },
  dreads01: { en: "Short dreads", zh: "短脏辫" },
  dreads02: { en: "Long dreads", zh: "长脏辫" },
  frizzle: { en: "Frizzle", zh: "蓬松卷发" },
  shaggy: { en: "Shaggy", zh: "蓬乱短发" },
  shaggyMullet: { en: "Shaggy mullet", zh: "狼尾短发" },
  shortCurly: { en: "Short curly", zh: "短卷发" },
  shortFlat: { en: "Short flat", zh: "平顶短发" },
  shortRound: { en: "Short round", zh: "圆短发" },
  shortWaved: { en: "Short waved", zh: "短波浪发" },
  sides: { en: "Side cut", zh: "侧分短发" },
  theCaesar: { en: "Caesar", zh: "凯撒短发" },
  theCaesarAndSidePart: { en: "Caesar side part", zh: "侧分凯撒发" },
  bigHair: { en: "Big hair", zh: "蓬松大卷" },
  default: { en: "Default", zh: "默认" },
  closed: { en: "Closed", zh: "闭眼" },
  cry: { en: "Cry", zh: "哭泣" },
  eyeRoll: { en: "Eye roll", zh: "翻白眼" },
  happy: { en: "Happy", zh: "开心" },
  hearts: { en: "Hearts", zh: "爱心眼" },
  side: { en: "Side glance", zh: "侧目" },
  squint: { en: "Squint", zh: "眯眼" },
  surprised: { en: "Surprised", zh: "惊讶" },
  winkWacky: { en: "Wacky wink", zh: "俏皮眨眼" },
  wink: { en: "Wink", zh: "眨眼" },
  xDizzy: { en: "Dizzy", zh: "眩晕" },
  angryNatural: { en: "Natural angry", zh: "自然生气眉" },
  defaultNatural: { en: "Natural default", zh: "自然默认眉" },
  flatNatural: { en: "Natural flat", zh: "自然平眉" },
  frownNatural: { en: "Natural frown", zh: "自然皱眉" },
  raisedExcited: { en: "Raised excited", zh: "兴奋挑眉" },
  raisedExcitedNatural: { en: "Natural raised", zh: "自然挑眉" },
  sadConcernedNatural: { en: "Natural sad", zh: "自然忧伤眉" },
  unibrowNatural: { en: "Natural unibrow", zh: "自然连眉" },
  upDownNatural: { en: "Natural up down", zh: "自然高低眉" },
  angry: { en: "Angry", zh: "生气眉" },
  sadConcerned: { en: "Sad concerned", zh: "忧伤眉" },
  upDown: { en: "Up down", zh: "高低眉" },
  concerned: { en: "Concerned", zh: "担心嘴" },
  disbelief: { en: "Disbelief", zh: "怀疑嘴" },
  eating: { en: "Eating", zh: "进食嘴" },
  grimace: { en: "Grimace", zh: "咧嘴" },
  screamOpen: { en: "Open scream", zh: "惊呼嘴" },
  serious: { en: "Serious", zh: "严肃嘴" },
  smile: { en: "Smile", zh: "微笑" },
  sad: { en: "Sad", zh: "难过" },
  tongue: { en: "Tongue", zh: "吐舌" },
  twinkle: { en: "Twinkle", zh: "俏皮笑" },
  vomit: { en: "Vomit", zh: "难受嘴" },
  beardLight: { en: "Light beard", zh: "浅胡子" },
  beardMajestic: { en: "Full beard", zh: "浓胡子" },
  beardMedium: { en: "Medium beard", zh: "中胡子" },
  moustacheFancy: { en: "Fancy moustache", zh: "卷翘胡" },
  moustacheMagnum: { en: "Magnum moustache", zh: "浓八字胡" },
  none: { en: "None", zh: "无" },
  blazerAndShirt: { en: "Blazer and shirt", zh: "西装衬衫" },
  blazerAndSweater: { en: "Blazer and sweater", zh: "西装毛衣" },
  collarAndSweater: { en: "Collar sweater", zh: "翻领毛衣" },
  graphicShirt: { en: "Graphic shirt", zh: "图案上衣" },
  hoodie: { en: "Hoodie", zh: "连帽衫" },
  overall: { en: "Overall", zh: "背带装" },
  shirtCrewNeck: { en: "Crew neck", zh: "圆领衫" },
  shirtScoopNeck: { en: "Scoop neck", zh: "大圆领" },
  shirtVNeck: { en: "V-neck", zh: "V领衫" },
  kurt: { en: "Kurt glasses", zh: "柯特眼镜" },
  prescription01: { en: "Prescription 1", zh: "光学眼镜一" },
  prescription02: { en: "Prescription 2", zh: "光学眼镜二" },
  round: { en: "Round glasses", zh: "圆框眼镜" },
  sunglasses: { en: "Sunglasses", zh: "墨镜" },
  wayfarers: { en: "Wayfarers", zh: "方框眼镜" },
  eyepatch: { en: "Eyepatch", zh: "眼罩" }
};
const INVALID_HAIR_TOPS = new Set([
  "hat",
  "hijab",
  "turban",
  "winterHat1",
  "winterHat02",
  "winterHat03",
  "winterHat04"
]);

function getDiceBearValues(optionName: string): string[] {
  const property = DICEBEAR_SCHEMA_PROPERTIES[optionName];

  return [...(property?.items?.enum ?? property?.default ?? [])];
}

function humanizeDiceBearValue(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/(\d+)/g, " $1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (first) => first.toUpperCase());
}

function dicebearOptionPart(optionName: string, value: string): AvatarPart {
  const labels = DICEBEAR_LABELS[value];

  return {
    id: value,
    label: labels?.en ?? humanizeDiceBearValue(value),
    labels,
    svg: `<g data-dicebear-option="${optionName}" data-dicebear-value="${value}"/>`
  };
}

function dicebearCompositePart(
  id: string,
  label: string,
  options: ReadonlyArray<Readonly<{ name: string; value: string }>>,
  labels?: LocalizedLabel
): AvatarPart {
  return {
    id,
    label,
    labels,
    svg: options
      .map(
        (option) =>
          `<g data-dicebear-option="${option.name}" data-dicebear-value="${option.value}"/>`
      )
      .join("")
  };
}

function dicebearNonePart(optionName: string, label: string): AvatarPart {
  return {
    id: "none",
    label,
    labels: DICEBEAR_LABELS.none,
    svg: `<g data-dicebear-option="${optionName}" data-dicebear-value="none"/>`
  };
}

function dicebearColorPart(optionName: string, value: string): AvatarPart {
  return {
    id: value,
    label: value === "transparent" ? "Transparent" : `#${value.toUpperCase()}`,
    svg: `<g data-dicebear-option="${optionName}" data-dicebear-value="${value}"/>`
  };
}

function dicebearBackgroundPart({
  id,
  label,
  style,
  value,
  accents
}: (typeof BACKGROUND_PALETTE)[number]): AvatarPart {
  return {
    id,
    label: label.en,
    labels: label,
    svg: `<g data-openavatar-background-style="${style}" data-openavatar-background-color="${value}"${
      accents ? ` data-openavatar-background-accents="${accents.join(",")}"` : ""
    }/>`
  };
}

function dicebearOptions(optionName: string): AvatarPart[] {
  const values =
    optionName === "top"
      ? getDiceBearValues(optionName).filter((value) => !INVALID_HAIR_TOPS.has(value))
      : getDiceBearValues(optionName);

  return values.map((value) => dicebearOptionPart(optionName, value));
}

function dicebearColors(
  optionName: string,
  colorDefinitions?: Record<string, ColorDefinition>
): AvatarPart[] {
  return getDiceBearValues(optionName).map((value) => {
    const color = colorDefinitions?.[value];

    return color
      ? {
          id: color.id,
          label: color.label.en,
          labels: color.label,
          svg: `<g data-dicebear-option="${optionName}" data-dicebear-value="${color.value}"/>`
        }
      : dicebearColorPart(optionName, value);
  });
}

function dicebearHairOptions(): AvatarPart[] {
  return dicebearOptions("top").flatMap((hair) =>
    getDiceBearValues("hairColor").map((hairColor) => {
      const color = HAIR_COLORS[hairColor];

      return dicebearCompositePart(
        `${hair.id}-${color.id}`,
        `${hair.labels?.en ?? hair.label} / ${color.label.en}`,
        [
          { name: "top", value: hair.id },
          { name: "hairColor", value: color.value }
        ],
        {
          en: `${hair.labels?.en ?? hair.label} / ${color.label.en}`,
          zh: `${hair.labels?.zh ?? hair.label} / ${color.label.zh}`
        }
      );
    })
  );
}

function dicebearExpressionOptions(): AvatarPart[] {
  return getDiceBearValues("eyes").flatMap((eyes) =>
    getDiceBearValues("eyebrows").flatMap((eyebrows) =>
      getDiceBearValues("mouth").map((mouth) =>
        dicebearCompositePart(
          `${eyes}-${eyebrows}-${mouth}`,
          `${humanizeDiceBearValue(eyes)} / ${humanizeDiceBearValue(eyebrows)} / ${humanizeDiceBearValue(mouth)}`,
          [
            { name: "eyes", value: eyes },
            { name: "eyebrows", value: eyebrows },
            { name: "mouth", value: mouth }
          ],
          {
            en: `${DICEBEAR_LABELS[eyes]?.en ?? humanizeDiceBearValue(eyes)} / ${
              DICEBEAR_LABELS[eyebrows]?.en ?? humanizeDiceBearValue(eyebrows)
            } / ${DICEBEAR_LABELS[mouth]?.en ?? humanizeDiceBearValue(mouth)}`,
            zh: `${DICEBEAR_LABELS[eyes]?.zh ?? humanizeDiceBearValue(eyes)} / ${
              DICEBEAR_LABELS[eyebrows]?.zh ?? humanizeDiceBearValue(eyebrows)
            } / ${DICEBEAR_LABELS[mouth]?.zh ?? humanizeDiceBearValue(mouth)}`
          }
        )
      )
    )
  );
}

const dicebearAvatarParts: AvatarPartMap = Object.freeze({
  background: BACKGROUND_PALETTE.map(dicebearBackgroundPart),
  hair: dicebearHairOptions(),
  skin: dicebearColors("skinColor", SKIN_COLORS),
  expression: dicebearExpressionOptions(),
  beard: [dicebearNonePart("facialHair", "No facial hair"), ...dicebearOptions("facialHair")],
  clothing: dicebearOptions("clothing"),
  eyewear: [dicebearNonePart("accessories", "No eyewear"), ...dicebearOptions("accessories")]
});

export const avatarParts: AvatarPartCatalog = Object.freeze({
  background: freezePartList(dicebearAvatarParts.background),
  hair: freezePartList(dicebearAvatarParts.hair),
  skin: freezePartList(dicebearAvatarParts.skin),
  expression: freezePartList(dicebearAvatarParts.expression),
  beard: freezePartList(dicebearAvatarParts.beard),
  clothing: freezePartList(dicebearAvatarParts.clothing),
  eyewear: freezePartList(dicebearAvatarParts.eyewear)
});

export function cloneAvatarPart(part: Readonly<AvatarPart>): AvatarPart {
  return clonePart(part);
}

export function freezeAvatarParts(parts: AvatarParts): AvatarParts {
  return Object.freeze(parts) as AvatarParts;
}

export function getAvatarPartCatalog(): AvatarPartCatalog {
  return Object.freeze({
    background: freezePartList(dicebearAvatarParts.background),
    hair: freezePartList(dicebearAvatarParts.hair),
    skin: freezePartList(dicebearAvatarParts.skin),
    expression: freezePartList(dicebearAvatarParts.expression),
    beard: freezePartList(dicebearAvatarParts.beard),
    clothing: freezePartList(dicebearAvatarParts.clothing),
    eyewear: freezePartList(dicebearAvatarParts.eyewear)
  });
}

export function getPartCombinationCount(): number {
  return (
    avatarParts.background.length *
    avatarParts.hair.length *
    avatarParts.skin.length *
    avatarParts.expression.length *
    avatarParts.beard.length *
    avatarParts.clothing.length *
    avatarParts.eyewear.length
  );
}
